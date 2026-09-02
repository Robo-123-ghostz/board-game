import type { Metadata } from 'next';
import { Prompt, Mitr, Nunito } from 'next/font/google';
import './globals.css';
import ClientProviders from '@/components/providers/ClientProviders';

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-prompt',
  display: 'swap',
});

const mitr = Mitr({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-mitr',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ภารกิจพิชิตเบาหวาน | Diabetes Conquest Mission',
  description: 'เกมการ์ดบอร์ดเกมออนไลน์ Multiplayer ภาษาไทย เพื่อเรียนรู้การจัดการระดับน้ำตาลและโรคเบาหวาน',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} ${mitr.variable} ${nunito.variable} dark`}>
      <body className={`${prompt.className} min-h-screen bg-[#090c20] text-slate-100 antialiased selection:bg-teal-500 selection:text-white leading-relaxed`}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}

