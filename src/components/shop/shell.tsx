"use client";
import { useI18n } from "@/lib/i18n/provider";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Bag } from "./bag";
import { useCart } from "./cart-provider";
import { LanguageSelector } from "./language-selector";
import { ProfileMenu } from "./profile-menu";
import { AdminNavigation } from "@/components/admin/navigation";
import { useShopSession } from "@/lib/auth/session";
import { LoadingScreen } from "./loading-screen";

export function ShopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { ready } = useShopSession();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!ready) return <LoadingScreen label={t("Loading details")} />;
    return (
      <div className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
        >
          {t("Skip to content")}
        </a>
        <header className="border-b bg-background">
          <div className="site-container flex min-h-16 items-center justify-between gap-4">
            <p className="text-xl font-medium tracking-tight">Fieldwork</p>
            <div className="flex items-center gap-1 sm:gap-2">
              <LanguageSelector />
              <ProfileMenu />
            </div>
          </div>
        </header>
        <div className="flex flex-1 flex-col lg:flex-row">
          <AdminNavigation />
          <main id="main-content" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
      </div>
    );
  }

  return (
    <StorefrontShell showPaymentNote={pathname !== "/checkout"}>
      {children}
    </StorefrontShell>
  );
}

function StorefrontShell({
  children,
  showPaymentNote,
}: {
  children: React.ReactNode;
  showPaymentNote: boolean;
}) {
  const { t, number } = useI18n();
  const { items } = useCart();
  const count = items.reduce((total, item) => total + item.quantity, 0);

  const [cartOpen, setCartOpen] = useState(false);
  const links = [
    { href: "/#collection", label: "Shop" },
    { href: "/#our-way", label: "Our story" },
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        {t("Skip to content")}
      </a>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md">
        <div className="site-container flex min-h-20 items-center justify-between gap-2 sm:gap-4">
          <Link
            href="/"
            aria-label={t("Fieldwork home")}
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Fieldwork
          </Link>
          <nav
            aria-label={t("Main navigation")}
            className="hidden items-center gap-8 font-medium md:flex"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link site-nav-link py-1"
              >
                {t(link.label)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageSelector />
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  className="md:hidden"
                  variant="ghost"
                  size="icon"
                  aria-label={t("Open navigation")}
                >
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent aria-describedby={undefined}>
                <SheetHeader>
                  <SheetTitle>{t("Navigation")}</SheetTitle>
                </SheetHeader>
                <nav
                  aria-label={t("Mobile navigation")}
                  className="flex flex-col gap-1 px-4"
                >
                  {links.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className="nav-link w-fit py-2 text-base"
                      >
                        {t(link.label)}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <ProfileMenu />
            <Sheet open={cartOpen} onOpenChange={setCartOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  aria-label={t("Your bag")}
                >
                  <ShoppingBag data-icon="inline-start" aria-hidden="true" />
                  <span className="hidden sm:inline">{t("Bag")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                aria-describedby={undefined}
                className="cart-sheet min-h-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
                onClick={(event) => {
                  if (
                    event.target instanceof Element &&
                    event.target.closest("a[href]")
                  ) {
                    setCartOpen(false);
                  }
                }}
              >
                <SheetHeader className="shrink-0 border-b">
                  <SheetTitle>
                    {t("Your bag")}{" "}
                    <span className="tabular-nums">({number(count)})</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                  <Bag compact />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main id="main-content" className="min-w-0 flex-1">
        {children}
      </main>
      <footer className="mt-12 border-t bg-secondary/50 text-foreground">
        <div className="site-container flex flex-wrap items-baseline justify-between gap-4 py-7">
          <Link
            href="/"
            aria-label={t("Fieldwork home")}
            className="text-xl font-semibold tracking-tight"
          >
            Fieldwork
          </Link>
          {showPaymentNote && (
            <p className="text-sm text-muted-foreground">
              {t("Pay on delivery")}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
