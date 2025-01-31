import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import "../styles/tailwind.css"
import ReactQueryProvider from "@/utils/ReactQuery"
import { Metadata } from "next"
export const metadata: Metadata = {
  title: "Prudy.ai - AI-Powered Carpet Design & Email Automation",
  description: "Prudy.ai helps carpet manufacturers create unique AI-generated designs, generate stunning brochures, and automate email follow-ups to increase buyer engagement.",
  twitter: {
    card: "summary_large_image",
    title: "Prudy.ai - AI-Powered Carpet Design & Email Automation",
    description: "Generate AI-powered carpet designs, create brochures, and automate email follow-ups to engage buyers and boost sales.",
    images: ["https://res.cloudinary.com/dmqr8vdej/image/upload/v1738351529/open_graph_prudy_dvmcxp.png"],
  },
  openGraph: {
    type: "website",
    url: "https://prudyai.com",
    title: "Prudy.ai - AI-Powered Carpet Design & Email Automation",
    description: "Boost your carpet business with AI-generated designs, automated brochures, and smart email follow-ups.",
    siteName: "Prudy.ai",
    images: [
      {
        url: "https://res.cloudinary.com/dmqr8vdej/image/upload/v1738351529/open_graph_prudy_dvmcxp.png",
        width: 1200,
        height: 630,
        alt: "Prudy.ai - AI-Powered Carpet Design & Email Automation",
      },
    ],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <ReactQueryProvider>
            {children}
            <Toaster />
          </ReactQueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
