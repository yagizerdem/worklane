import type { Metadata } from "next";
import { Geist, Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import { DefaultLayout } from "@layouts/default-layout";
import {
  defaultThemePalette,
  themePalettes,
  themePaletteStorageKey,
} from "@lib/theme-palettes";
import "@app/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Worklane",
    template: "%s · Worklane",
  },
  description: "Team chat for your organizations.",
};

const themeScript = `(() => {
  try {
    const theme = localStorage.getItem("worklane-ui-theme") || "system";
    const dark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.add(dark ? "dark" : "light");
    const palette = localStorage.getItem("${themePaletteStorageKey}");
    if (${JSON.stringify(themePalettes.map(({ id }) => id))}.includes(palette)) {
      document.documentElement.dataset.palette = palette;
    }
  } catch {}
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-palette={defaultThemePalette}
      className={`${geistSans.variable} ${geistMono.variable} ${schibstedGrotesk.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <DefaultLayout>{children}</DefaultLayout>
      </body>
    </html>
  );
}
