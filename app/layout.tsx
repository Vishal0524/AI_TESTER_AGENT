import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata = {
  title: 'Test Case Generator',
  description: 'AI-powered test case generation tool',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  )
}
