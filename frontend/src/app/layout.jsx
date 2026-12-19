import { Instrument_Sans, Source_Serif_4 } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own app,
// so the browser never calls Google Fonts directly.
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});

export const metadata = {
  // Pages set only their own name, e.g. "Documents" becomes "Documents – Knowbase AI"
  title: {
    default: "Knowbase AI – Ask your PDFs, check every answer",
    template: "%s – Knowbase AI",
  },
  description: "Ask questions about your PDFs and see the exact page behind every answer.",
};

// Sets the saved theme before the page is drawn. Without this, people who chose
// dark would see a white flash on every reload. See lib/theme.js.
const themeScript = `
  try {
    const theme = localStorage.getItem("theme");
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  } catch {}
`;

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the script below may add data-theme, which the server doesn't know
    <html
      lang="en"
      className={`${instrumentSans.variable} ${sourceSerif.variable}`}
      suppressHydrationWarning
      // Next.js turns smooth scrolling off while it changes pages, see globals.css
      data-scroll-behavior="smooth"
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Without JavaScript nothing can move in, so show it right away */}
        <noscript>
          <style>{"[data-reveal] { opacity: 1 !important; transform: none !important; }"}</style>
        </noscript>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
