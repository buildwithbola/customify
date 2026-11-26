import type { Metadata, Viewport } from "next";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/caveat/600.css";
import "@fontsource/caveat/700.css";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { BagProvider } from "@/components/BagProvider";
import { CartAndShopifyDrawer } from "@/components/studio/CartAndShopifyDrawer";

export const metadata: Metadata = {
  title: "Customify — Product Customization Studio",
  description:
    "Let customers personalize fashion, leather goods, drinkware, and carry goods before purchasing with live previews, reference image prep, and dynamic pricing.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(() => {
  try {
    const saved = localStorage.getItem("customify-theme");
    const theme = saved === "dark" || saved === "light" ? saved : "light";
    document.documentElement.setAttribute("data-theme", theme);
  } catch {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--cf-bg)] text-[var(--cf-ink)]">
        <ThemeProvider>
          <BagProvider>
            {children}
            <CartAndShopifyDrawer />
          </BagProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
