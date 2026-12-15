import './globals.css'
import './hacker.css'
import './figma.css'

export const metadata = {
  title: 'مختبر كلمات المرور',
  description: 'معرض التكنولوجيا المدرسي. جرّب أمثلة خيالية وتعرّف على قوة كلمات المرور وكيفية تحسينها.',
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
