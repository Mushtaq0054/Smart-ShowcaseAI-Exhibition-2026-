import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Project Exhibition Platform',
  description: 'Explore student projects and chat with AI assistants at our university exhibition.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased relative bg-slate-50 dark:bg-slate-900 transition-colors duration-300`} suppressHydrationWarning>
        {/* Subtle Campus Watermark Background */}
        <div className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden">
          <div 
            className="absolute inset-0 bg-[url('/campus.jpg')] bg-cover bg-center bg-no-repeat opacity-[0.25] dark:opacity-[0.18]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-slate-50 dark:from-slate-900 dark:via-transparent dark:to-slate-900" />
        </div>

        {/* Premium Neon Side Glow Borders */}
        <div className="fixed inset-y-0 left-0 w-1 sm:w-1.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(59,130,246,0.7)] z-[9999] pointer-events-none"></div>
        <div className="fixed inset-y-0 right-0 w-1 sm:w-1.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(59,130,246,0.7)] z-[9999] pointer-events-none"></div>

        <div className="relative z-10">
          {children}
        </div>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1E293B',
              color: '#F8FAFC',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
      </body>
    </html>
  )
}
