import './globals.css';
import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_MARKETING_URL;

export const metadata: Metadata = {
  title: {
    default: 'Save On Labour Workforce Suite',
    template: '%s | Save On Labour',
  },
  description:
    'Construction workforce management platform for clock-ins, projects, payroll, and invoicing.',
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  openGraph: {
    title: 'Save On Labour Workforce Suite',
    description:
      'Construction workforce management platform for clock-ins, projects, payroll, and invoicing.',
    url: siteUrl,
    siteName: 'Save On Labour',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: siteUrl ? `${siteUrl}/og-image.png` : '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Save On Labour Workforce Suite',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Save On Labour Workforce Suite',
    description:
      'Construction workforce management platform for clock-ins, projects, payroll, and invoicing.',
    creator: '@saveonlabour',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
