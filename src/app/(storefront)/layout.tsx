import { CartProvider } from "@/components/cart-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getViewer } from "@/lib/auth";
import { isDemoMode } from "@/lib/config";
import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [viewer, settings] = await Promise.all([getViewer(), getStoreSettings()]);

  return (
    <CartProvider>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader
          viewer={viewer ? { name: viewer.name, isAdmin: viewer.isAdmin } : null}
          freeDeliveryThreshold={settings.freeDeliveryThreshold}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} isDemo={isDemoMode()} />
      </div>
    </CartProvider>
  );
}
