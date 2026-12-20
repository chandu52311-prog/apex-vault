import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  other: { 'google-adsense-account': 'ca-pub-3484474717073496' },
  verification: {
    google: 'AfKN8ctfN2thC5_ROpba3zLJLwLvUaaaPdmq3ZAOXq0',
  },
  title: 'Apex Vault | Luxury Cars, Motorcycles & Flagship Technology',
  metadataBase: new URL('https://www.apex-vault.app'),
  icons: { icon: { url: '/apex-vault-logo.png', type: 'image/png', sizes: '384x384' }, apple: '/apex-vault-logo.png' },
  description: 'Independent luxury product catalog and original buying guides, with official manufacturer references.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#050505] text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
