import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "오늘의 나라장터 입찰공고",
  description: "조달청 나라장터 입찰공고정보서비스 OpenAPI 기반 오늘의 입찰공고 조회",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
