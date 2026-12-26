import type { Metadata, Viewport } from "next";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "@fontsource/noto-nastaliq-urdu/600.css";
import "@fontsource/noto-nastaliq-urdu/700.css";
import { LanguageProvider } from "@/lib/i18n/context";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SBF Foods (Sultan Bahoo Foods) — Online Ordering Lahore",
    template: "%s | SBF Foods",
  },
  description:
    "Order fresh pizzas, zinger burgers, shawarma, broast, and BBQ online from Sultan Bahoo Foods (SBF Foods) in Lahore. Automatic nearest-branch detection for delivery and pickup.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "SBF Foods (Sultan Bahoo Foods) — Online Food Ordering",
    description:
      "Pizza, Fast Food, Broast & BBQ delivered hot from your nearest SBF Foods branch in Lahore.",
    type: "website",
    locale: "en_PK",
    siteName: "SBF Foods",
    images: [{ url: "/brand/sbf-logo.svg", width: 240, height: 240, alt: "SBF Foods Logo" }],
  },
  icons: {
    icon: "/brand/sbf-logo.svg",
    apple: "/brand/sbf-logo.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#9b332e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <body className="min-h-screen bg-[var(--sbf-bg)] text-[var(--sbf-ink)] antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
