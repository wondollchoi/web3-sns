// Next.js 15에서 Metadata 타입 직접 정의
type Metadata = {
  title?: string;
  description?: string;
  keywords?: string | string[];
  authors?: Array<{ name: string; url?: string }>;
  viewport?: string;
  robots?: string;
  openGraph?: {
    title?: string;
    description?: string;
    images?: string[];
  };
};
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Web3 SNS",
  description: "NFT 기반 소셜 미디어 플랫폼 - 창작자 경제와 투자자를 연결하는 혁신적인 플랫폼",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-neutral-50`}
      >
        <Providers>
          <div className="max-w-4xl mx-auto p-6 pb-24">
            <main>{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
