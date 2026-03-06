import './globals.css'

export const metadata = {
  title: 'Seed Studio',
  description: 'AIGC platform for Seedream and Seedance',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
