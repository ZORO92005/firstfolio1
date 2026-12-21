import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getPublicSettings } from '@/services/cms';
import { InitialLoader } from '@/components/loaders/InitialLoader';
import { RouteTransitionOverlay } from '@/components/loaders/RouteTransitionOverlay';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return {
    title: {
      default: settings.seoTitle,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.seoDescription,
    keywords: [
      'custom portfolio website',
      '3D portfolio website',
      'developer portfolio studio',
      'designer portfolio',
      'student portfolio',
      'FirstFolio',
    ],
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      type: 'website',
      siteName: settings.brandName,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#04040a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#04040a] text-slate-50 antialiased selection:bg-violet-500/35 selection:text-white">
        <InitialLoader />
        <RouteTransitionOverlay />
        {children}
      </body>
    </html>
  );
}
