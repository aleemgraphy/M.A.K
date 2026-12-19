"use server";

import { revalidatePath } from "next/cache";
import { getOrderByStatusToken, submitPaymentProof } from "@/lib/orders";

export type PaymentActionState = {
  ok: boolean;
  error?: string;
  message?: string;
};

export async function submitPaymentAction(
  token: string,
  _previousState: PaymentActionState | null,
  formData: FormData,
): Promise<PaymentActionState> {
  const receiptEntry = formData.get("receipt");
  const file =
    receiptEntry instanceof File && receiptEntry.size > 0 ? receiptEntry : null;

  const result = await submitPaymentProof({
    token,
    method: formData.get("method"),
    reference: formData.get("reference"),
    receipt: file,
  });

  if (!result.ok) return { ok: false, error: result.error };

  const order = await getOrderByStatusToken(token);
  revalidatePath(`/order/${token}`);
  if (order) {
    revalidatePath(`/admin/orders/${order.id}`);
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return {
    ok: true,
    message: "Payment details received. M.A.K will verify your payment shortly.",
  };
}
