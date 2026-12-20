import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import {
  Fira_Code,
  Geist_Mono,
  IBM_Plex_Mono,
  JetBrains_Mono,
} from "next/font/google";
import { Suspense } from "react";

import { Analytics } from "./_components/Analytics";
import { FONT_BOOT_SCRIPT } from "./_components/theme/font";
import { THEME_BOOT_SCRIPT } from "./_components/theme/theme";
import { pageMetadata } from "@/lib/seo";
import {
  HOME_IMAGE_ALT,
  HOME_TITLE,
  PERSON,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  THEME_COLOR,
  ogImagePath,
} from "@/lib/site";

// Geist Mono is the default site font, so it's preloaded. The others are
// /config Font tab options: preload: false means they only download when a
// visitor picks one.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  preload: false,
});
const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  preload: false,
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-plex-mono",
  preload: false,
});
const fontVars = [geistMono, jetbrainsMono, firaCode, plexMono]
  .map((f) => f.variable)
  .join(" ");

// viewport-fit=cover makes env(safe-area-inset-*) non-zero on iPhones, so
// the fixed prompt bars can clear the home indicator.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: THEME_COLOR,
};

const home = pageMetadata({
  path: "/",
  title: HOME_TITLE,
  socialTitle: HOME_TITLE,
  description: SITE_DESCRIPTION,
  image: ogImagePath.home,
  imageAlt: HOME_IMAGE_ALT,
});

// Site-wide defaults; every page sets its own canonical URL and cards via
// pageMetadata(). Icons come from the app/ file conventions (icon.svg,
// apple-icon.png, favicon.ico).
export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s — ${SITE_NAME}` },
  applicationName: SITE_NAME,
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.name,
  keywords: [
    "Jordan Garcia",
    "Senior Software Engineer",
    "TypeScript",
    "Python",
    "Bash",
    "Palm Beach",
    "Nest Genomics",
    "full-stack developer",
  ],
  // No canonical here: a layout's canonical would be inherited by pages
  // that set none (like the 404). Each page sets its own.
  alternates: undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        {/* Static build-time strings: apply saved theme/font before paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: THEME_BOOT_SCRIPT + FONT_BOOT_SCRIPT,
          }}
        />
      </head>
      <body>
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
