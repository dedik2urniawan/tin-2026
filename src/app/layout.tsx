import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
})

export const metadata: Metadata = {
  title: 'TIN 2026 - Temu Ilmiah Nasional PERSAGI',
  description: 'Sinergi Keamanan Pangan, Ketahanan Gizi, dan Kesehatan Saluran Cerna serta Edukasi Gizi pada Program MBG Menuju Generasi Emas Indonesia',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={`${outfit.variable} font-sans antialiased text-slate-900 bg-slate-50`}>
        {children}
      </body>
    </html>
  )
}
