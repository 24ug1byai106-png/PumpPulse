import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PumpPulse | AI Fuel Station Business Intelligence Platform',
  description: 'Turn Every Drop Into a Better Decision. Digital Petrol Bunk intelligence platform for fuel sales, station operations, tank inventory, shift registers, and payment reconciliation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#F8F9FA] text-[#102A43] font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
