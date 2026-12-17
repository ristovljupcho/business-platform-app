import { AccountSection } from "@/components/shop/account";
import { requireShopSession } from "@/lib/auth/server";

export default async function BillingAddressesPage() {
  await requireShopSession();

  return <AccountSection section="addresses" />;
}
