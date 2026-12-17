import type { ReactNode } from "react";
import { AccountLayout } from "@/components/shop/account";

export default function Layout({ children }: { children: ReactNode }) {
  return <AccountLayout>{children}</AccountLayout>;
}
