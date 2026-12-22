import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  // TODO: change to the portfolio's final domain when chosen
  metadataBase: new URL('https://diginexai.dev'),
  title: 'Anand George — AI & Automation Developer | AGM_DEV',
  description:
    '10 years running regulated operations. Now building the AI systems that fix them. DigiNexAI builder, operations transformation lead, certified across Azure AI, Google Cloud security and Databricks.',
  keywords: ['Anand George','AGM_DEV','DigiNexAI','AI automation','Next.js','TypeScript','operations transformation','Dubai'],
  authors: [{ name: 'Anand George Muthirakalayil' }],
  openGraph: {
    title: 'Anand George — AGM_DEV',
    description: 'Built to think. Designed to execute. Engineered to scale.',
    type: 'website',
    images: [{ url: '/images/og.jpg', width: 1200, height: 630, alt: 'Anand George — AI & Automation Developer' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/og.jpg'] },
  icons: { icon: '/images/avatar.webp' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Anand George Muthirakalayil',
  alternateName: 'AGM_DEV',
  jobTitle: 'AI & Automation Developer',
  email: 'anandgeorge.johny@gmail.com',
  address: { '@type': 'PostalAddress', addressLocality: 'Dubai', addressCountry: 'AE' },
  worksFor: { '@type': 'Organization', name: 'DigiNexAI', url: 'https://diginexai.dev' },
  alumniOf: ['National Institute of Business Management', 'Kannur University'],
  sameAs: [
    'https://www.linkedin.com/in/anandgm',
    'https://github.com/anandgeorgejohny',
    'https://g.dev/agm_dev',
    'https://www.credly.com/users/agm_dev/',
    'https://orcid.org/0009-0006-1724-0897',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
