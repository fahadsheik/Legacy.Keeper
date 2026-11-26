import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./touch-device-styles.css";
import "./accessibility.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LoadingProvider } from "@/components/providers/loading-provider";
// Import the Toaster component
import { Toaster } from "@/components/ui/toaster";
import { Navbar } from "@/components/landing/navbar";
import { NavbarSpacer } from "@/components/landing/navbar-spacer";
import { Newsletter } from "@/components/landing/newsletter";
import { CriticalCSSInline } from "@/components/performance/critical-css-inline";

const inter = Inter({
  subsets: ["latin"],
  display: "swap", // Optimize font loading
  preload: true,
});

export const metadata: Metadata = {
  title: "Legacy Keeper",
  description:
    "Your All-in-One Solution for Secure Financial Management, Investments, and Loan Tracking",
  generator: "v0.dev",
  // Add performance hints
  other: {
    "theme-color": "#ffffff",
    "color-scheme": "light",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Inline critical CSS for faster initial render */}
        <CriticalCSSInline />
        {/* Preload critical resources */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        {/* DNS prefetch for external resources */}
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
      </head>
      <body className={inter.className}>
        <LoadingProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </LoadingProvider>
      </body>
    </html>
  );
}
