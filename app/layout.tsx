import { Metadata } from "next";
import { defaultMetadata } from "./metadata";
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { Footer } from "../components/common/footer";
import { Navbar } from "../components/common/navbar";
import { Analytics } from "@vercel/analytics/react";
import ConsoleMessage from "@/components/console-message";
import { SpeedInsights } from "@vercel/speed-insights/next";

import "./globals.css";
import "@/features/theme/theme.css";
import { ThemeProvider, ThemeScope } from "@/features/theme/ThemeProvider";
import { PersonSchema } from "@/components/seo/structured-data";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = defaultMetadata;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#05060a" />
        <meta name="robots" content="index, follow" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="Rushikesh" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${plexSans.variable} ${plexMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <ThemeProvider>
        <PersonSchema />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <ConsoleMessage />
        <ThemeScope id="navigation"><Navbar /></ThemeScope>
        <div className="relative z-10 flex-grow flex flex-col">
          {children}
          <SpeedInsights />
          <Footer />
        </div>
        <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
