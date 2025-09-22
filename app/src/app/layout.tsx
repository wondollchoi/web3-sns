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
import WalletButton from "@/components/WalletButton";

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
          <div className="max-w-4xl mx-auto p-6">
            <header className="flex items-center justify-between mb-8 bg-white rounded-xl p-4 shadow-sm">
              <div>
                <h1 className="text-2xl font-bold text-neutral-900">Web3 SNS</h1>
                <p className="text-sm text-neutral-600">창작자와 투자자를 연결하는 플랫폼</p>
              </div>
              <WalletButton />
            </header>
            <main>{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
