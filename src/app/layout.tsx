import type { Metadata } from 'next';
import './globals.css';
import ClientProviders from '@/components/providers/ClientProviders';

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
    <html lang="th" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-teal-500 selection:text-white">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
