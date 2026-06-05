import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Medical News Agent | 의료 뉴스 자동 수집',
  description: 'WHO, CDC, NIH, PubMed 등 주요 기관의 최신 의료 뉴스를 자동 수집하고 한국어로 요약합니다.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
