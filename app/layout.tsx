import './globals.css'
import './hacker.css'
import './figma.css'

export const metadata = {
  title: 'مختبر كلمات المرور',
  description: 'معرض التكنولوجيا المدرسي. جرّب أمثلة خيالية وتعرّف على قوة كلمات المرور وكيفية تحسينها.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icons/lab-180.png' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
