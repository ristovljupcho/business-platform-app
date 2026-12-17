import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "./providers";
import "./globals.css";
import { ShopShell } from "@/components/shop/shell";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/auth/config";
import { ClerkShopSession } from "@/lib/auth/session";

const josefinSans = localFont({
  src: "./fonts/JosefinSans.ttf",
  weight: "100 700",
  display: "swap",
  variable: "--font-josefin-sans",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: {
    default: "Fieldwork — Handmade jewellery",
    template: "%s | Fieldwork",
  },
  description:
    "Handmade bracelets and jewellery in earthy tones. Explore the collection and pay on delivery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = (
    <Providers>
      <ShopShell>{children}</ShopShell>
    </Providers>
  );

  return (
    <html
      lang="en"
      className={`${josefinSans.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-full">
        {clerkEnabled ? (
          <ClerkProvider
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
            appearance={{
              variables: {
                fontFamily: "var(--font-sans)",
                borderRadius: "var(--radius)",
                colorBackground: "var(--card)",
                colorForeground: "var(--card-foreground)",
                colorMutedForeground: "var(--muted-foreground)",
                colorPrimary: "var(--primary)",
                colorPrimaryForeground: "var(--primary-foreground)",
                colorInput: "var(--background)",
                colorInputForeground: "var(--foreground)",
                colorBorder: "var(--border)",
                colorRing: "var(--ring)",
              },
              elements: {
                rootBox: "w-full max-w-sm",
                cardBox: "w-full",
                formButtonPrimary: "motion-reduce:transition-none",
              },
            }}
          >
            <ClerkShopSession>{content}</ClerkShopSession>
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}
