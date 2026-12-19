"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth";
import { placeOrder, type PlaceOrderResult } from "@/lib/orders";

export async function placeOrderAction(input: unknown): Promise<PlaceOrderResult> {
  const viewer = await getViewer();
  const result = await placeOrder(
    input,
    viewer ? { id: viewer.id, email: viewer.email } : null,
  );
  if (result.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/account");
  }
  return result;
}
