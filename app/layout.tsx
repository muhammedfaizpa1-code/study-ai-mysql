import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ConditionalLayout } from '@/components/layout/conditional-layout'
import { ThemeProvider } from '@/components/theme-provider'
import { SubscriptionProvider } from '@/lib/subscription-context'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'StudyAI - AI-Powered Study Planner',
  description: 'Plan smarter, study better with AI-powered study planning',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        {/* Razorpay Payment Gateway */}
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </head>
      <body className="font-sans antialiased flex flex-col min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SubscriptionProvider>
            <ConditionalLayout>{children}</ConditionalLayout>
          </SubscriptionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}


