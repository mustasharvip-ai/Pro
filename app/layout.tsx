import type { Metadata } from 'next';
import { Tajawal, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { TelemetryProvider } from '@/telemetry/TelemetryProvider';
import Navigation from '@/components/Navigation';
import AIAssistant from '@/components/AIAssistant';

const tajawal = Tajawal({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '700', '800', '900'],
  variable: '--font-tajawal',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'مستشاري | منصة الاستشارات المهنية العربية',
  description: 'تواصل مع أفضل الخبراء العرب واحصل على استشارات مهنية متخصصة. منصة مستشاري — حيث تتحول المعرفة إلى قيمة.',
  keywords: ['استشارات', 'خبراء', 'قانون', 'مال', 'أعمال', 'تقنية'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} ${spaceGrotesk.variable} dark`}>
      <body className="bg-[#050505] text-[#e5e2e1] font-sans antialiased min-h-screen overflow-x-hidden" suppressHydrationWarning>
        <AuthProvider>
          <TelemetryProvider>
            <Navigation />
            <main className="lg:mr-64 pt-20 px-4 sm:px-6 pb-24 min-h-screen">
              {children}
            </main>
            <AIAssistant />
          </TelemetryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
