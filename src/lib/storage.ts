import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { hasObjectStorage, isDemoMode } from "./config";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_RECEIPT_BYTES = 8 * 1024 * 1024;

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const RECEIPT_TYPES: Record<string, string> = {
  ...IMAGE_TYPES,
  "application/pdf": "pdf",
};

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

export type UploadValidation =
  | { ok: true; extension: string; contentType: string }
  | { ok: false; error: string };

export function validateImageFile(file: File | null): UploadValidation {
  if (!file || file.size === 0) return { ok: false, error: "Choose an image to upload." };
  const extension = IMAGE_TYPES[file.type];
  if (!extension) return { ok: false, error: "Use a JPG, PNG or WebP image." };
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Images must be 8 MB or smaller." };
  }
  return { ok: true, extension, contentType: file.type };
}

export function validateReceiptFile(file: File | null): UploadValidation {
  if (!file || file.size === 0) return { ok: false, error: "Choose a receipt file." };
  const extension = RECEIPT_TYPES[file.type];
  if (!extension) {
    return { ok: false, error: "Use a JPG, PNG, WebP or PDF receipt." };
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return { ok: false, error: "Receipts must be 8 MB or smaller." };
  }
  return { ok: true, extension, contentType: file.type };
}

function requireStorageOrDemo(action: string) {
  if (!hasObjectStorage() && !isDemoMode()) {
    throw new Error(
      `${action} needs Neon Object Storage. Pull the branch environment variables before uploads can be accepted.`,
    );
  }
}

let neonS3: S3Client | null = null;

function getNeonS3() {
  if (!neonS3) {
    neonS3 = new S3Client({ forcePathStyle: true });
  }
  return neonS3;
}

function publicAssetUrl(key: string) {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/+$/, "");
  if (!endpoint) return null;
  return `${endpoint}/public-assets/${key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")}`;
}

async function putObject(bucket: string, key: string, file: File) {
  await getNeonS3().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: new Uint8Array(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: bucket === "public-assets"
        ? "public, max-age=31536000, immutable"
        : "private, no-store",
    }),
  );
}

async function getObject(bucket: string, key: string) {
  const result = await getNeonS3().send(
    new GetObjectCommand({ Bucket: bucket, Key: key }),
  );
  if (!result.Body) return null;
  return {
    body: await result.Body.transformToByteArray(),
    contentType: result.ContentType ?? "application/octet-stream",
  };
}

async function deleteObject(bucket: string, key: string) {
  await getNeonS3().send(
    new DeleteObjectCommand({ Bucket: bucket, Key: key }),
  );
}

export async function storeProductImage(file: File): Promise<{ url: string }> {
  const validation = validateImageFile(file);
  if (!validation.ok) throw new Error(validation.error);
  requireStorageOrDemo("Product image upload");

  const fileName = `${randomUUID()}.${validation.extension}`;

  if (hasObjectStorage()) {
    const key = `products/${fileName}`;
    await putObject("public-assets", key, file);
    const url = publicAssetUrl(key);
    if (!url) throw new Error("Neon Object Storage endpoint is not configured.");
    return { url };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/products/${fileName}` };
}

export async function storeReceipt(
  file: File,
  orderId: string,
): Promise<{ key: string; contentType: string; size: number }> {
  const validation = validateReceiptFile(file);
  if (!validation.ok) throw new Error(validation.error);
  requireStorageOrDemo("Receipt upload");

  if (!/^[a-zA-Z0-9]+$/.test(orderId)) {
    throw new Error("Invalid order reference.");
  }

  const fileName = `${randomUUID()}.${validation.extension}`;

  if (hasObjectStorage()) {
    const pathname = `receipts/${orderId}/${fileName}`;
    await putObject("uploads", pathname, file);
    return { key: pathname, contentType: validation.contentType, size: file.size };
  }

  const receiptDir = path.join(process.cwd(), ".data", "receipts", orderId);
  await mkdir(receiptDir, { recursive: true });
  await writeFile(path.join(receiptDir, fileName), Buffer.from(await file.arrayBuffer()));
  return {
    key: `local:${orderId}/${fileName}`,
    contentType: validation.contentType,
    size: file.size,
  };
}

export type ReceiptFile = {
  body: ReadableStream<Uint8Array> | Uint8Array;
  contentType: string;
};

export async function readReceipt(key: string): Promise<ReceiptFile | null> {
  if (key.startsWith("local:")) {
    const relative = key.slice("local:".length);
    const parts = relative.split("/");
    if (
      parts.length !== 2 ||
      !/^[a-zA-Z0-9]+$/.test(parts[0]) ||
      !/^[a-zA-Z0-9-]+\.(jpg|png|webp|pdf)$/i.test(parts[1])
    ) {
      return null;
    }
    try {
      const filePath = path.join(process.cwd(), ".data", "receipts", parts[0], parts[1]);
      const body = await readFile(filePath);
      const extension = parts[1].split(".").pop()?.toLowerCase() ?? "";
      return { body, contentType: MIME_BY_EXTENSION[extension] ?? "application/octet-stream" };
    } catch {
      return null;
    }
  }

  if (!hasObjectStorage()) return null;

  try {
    const file = await getObject("uploads", key);
    return file;
  } catch {
    return null;
  }
}

export async function deleteReceipt(key: string) {
  try {
    if (key.startsWith("local:")) {
      const relative = key.slice("local:".length);
      const parts = relative.split("/");
      if (parts.length === 2 && /^[a-zA-Z0-9]+$/.test(parts[0]) && /^[a-zA-Z0-9-]+\.(jpg|png|webp|pdf)$/i.test(parts[1])) {
        await unlink(path.join(process.cwd(), ".data", "receipts", parts[0], parts[1]));
      }
      return;
    }
    if (hasObjectStorage()) {
      await deleteObject("uploads", key);
    }
  } catch {
    // Cleanup of an old receipt is best-effort and must not fail an order update.
  }
}
