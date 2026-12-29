import type { Metadata } from "next";
import "./globals.css";
import "./preview-v3.css";
import "./components/rfid/rfid-experience.css";
import { LanguageProvider } from "./context/LanguageContext";
import { MotionProvider } from "./context/MotionContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.liccy.site"),
  title: "Sikunya Phommavanh (ALIC) — Developer Portfolio",
  description:
    "Portfolio of Sikunya Phommavanh (ALIC), a Computer Science student interested in backend development and web systems.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "ALIC — Sikunya Phommavanh",
    title: "Sikunya Phommavanh (ALIC) — Developer Portfolio",
    description:
      "Computer Science student interested in backend development and web systems.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ALIC — Sikunya Phommavanh, Computer Science student interested in backend development and web systems.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sikunya Phommavanh (ALIC) — Developer Portfolio",
    description:
      "Computer Science student interested in backend development and web systems.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png", sizes: "256x256" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <MotionProvider>
          <LanguageProvider>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "Person",
                  name: "Sikunya Phommavanh",
                  alternateName: "ALIC",
                  url: "https://www.liccy.site/",
                  image: "https://www.liccy.site/portfolio/alic-portrait.webp",
                  description:
                    "Computer Science student interested in backend development and web systems.",
                  knowsAbout: ["Backend development", "Web systems", "Computer Science"],
                }),
              }}
            />
            {children}
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
