import type { Metadata } from 'next';
import { Montserrat, Cookie, Inter } from 'next/font/google';
import { coupleDisplayName } from '@/features/invitation/data/wedding';
import { MusicProvider } from '@/features/invitation/music/music-provider';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});
const inter = Inter({
  subsets: ['latin'],
  weight: '500',
  variable: '--font-inter',
  display: 'swap',
});
const cookie = Cookie({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-cookie',
  display: 'swap',
});

export const metadata: Metadata = {
  referrer: 'no-referrer',
  title: `The Wedding of ${coupleDisplayName}`,
  description: `Undangan pernikahan ${coupleDisplayName}.`,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body
        className={`${montserrat.variable} ${inter.variable} ${cookie.variable}`}
      >
        <MusicProvider>{children}</MusicProvider>
      </body>
    </html>
  );
}
