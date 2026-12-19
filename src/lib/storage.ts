import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import { hasBlobStorage, isDemoMode } from "./config";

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
  if (!hasBlobStorage() && !isDemoMode()) {
    throw new Error(
      `${action} needs Vercel Blob. Configure BLOB_READ_WRITE_TOKEN before uploads can be accepted.`,
    );
  }
}

export async function storeProductImage(file: File): Promise<{ url: string }> {
  const validation = validateImageFile(file);
  if (!validation.ok) throw new Error(validation.error);
  requireStorageOrDemo("Product image upload");

  const fileName = `${randomUUID()}.${validation.extension}`;

  if (hasBlobStorage()) {
    const blob = await put(`products/${fileName}`, file, {
      access: "public",
      contentType: validation.contentType,
      addRandomSuffix: false,
    });
    return { url: blob.url };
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

  if (hasBlobStorage()) {
    const pathname = `receipts/${orderId}/${fileName}`;
    const blob = await put(pathname, file, {
      access: "private",
      contentType: validation.contentType,
      addRandomSuffix: false,
    });
    return { key: blob.pathname, contentType: validation.contentType, size: file.size };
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

  if (!hasBlobStorage()) return null;

  const blob = await get(key, { access: "private", useCache: false });
  if (!blob || blob.statusCode !== 200 || !blob.stream) return null;
  return { body: blob.stream, contentType: blob.blob.contentType };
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
    if (hasBlobStorage()) await del(key);
  } catch {
    // Cleanup of an old receipt is best-effort and must not fail an order update.
  }
}
