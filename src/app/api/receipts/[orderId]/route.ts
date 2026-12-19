import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readReceipt } from "@/lib/storage";

export const dynamic = "force-dynamic";

function safeDownloadName(value: string | null) {
  return (value ?? "receipt")
    .replaceAll(/[\r\n"]/g, "")
    .replaceAll(/[^A-Za-z0-9._ -]/g, "_")
    .slice(0, 120);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) {
    return new NextResponse("Admin access required.", { status: 403 });
  }

  const { orderId } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      paymentReceiptKey: true,
      paymentReceiptName: true,
      paymentReceiptType: true,
    },
  });

  if (!order?.paymentReceiptKey) {
    return new NextResponse("Receipt not found.", { status: 404 });
  }

  try {
    const receipt = await readReceipt(order.paymentReceiptKey);
    if (!receipt) return new NextResponse("Receipt not found.", { status: 404 });
    return new NextResponse(receipt.body as BodyInit, {
      headers: {
        "Content-Type": order.paymentReceiptType ?? receipt.contentType,
        "Content-Disposition": `inline; filename="${safeDownloadName(order.paymentReceiptName)}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Receipt read failed", error);
    return new NextResponse("Receipt unavailable.", { status: 500 });
  }
}
