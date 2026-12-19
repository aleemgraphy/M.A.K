import "server-only";
import { prisma } from "./prisma";

export type StoreSettingsData = {
  id: string;
  supportEmail: string;
  supportPhone: string;
  ownerAlertEmail: string | null;
  freeDeliveryThreshold: number | null;
  mtnInstructions: string;
  airtelInstructions: string;
  updatedAt: Date;
};

export const FALLBACK_SETTINGS: StoreSettingsData = {
  id: "default",
  supportEmail: "hello@makbeauty.example",
  supportPhone: "+256 700 000 000",
  ownerAlertEmail: "owner@makbeauty.example",
  freeDeliveryThreshold: 150000,
  mtnInstructions:
    "Send the order total to M.A.K Beauty via MTN Mobile Money on 0700 000 000.\nUse your order number as the reference, then submit the transaction ID from your MoMo SMS.",
  airtelInstructions:
    "Send the order total to M.A.K Beauty via Airtel Money on 0700 000 000.\nUse your order number as the reference, then submit the transaction ID from your Airtel Money SMS.",
  updatedAt: new Date(0),
};

export async function getStoreSettings(): Promise<StoreSettingsData> {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  return settings ?? FALLBACK_SETTINGS;
}

export async function getActiveDeliveryZones() {
  return prisma.deliveryZone.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getAllDeliveryZones() {
  return prisma.deliveryZone.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}
