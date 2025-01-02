"use client"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"


export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="w-full">
        <div className="flex justify-between p-5">
         <Button onClick={() => router.push("/dashboard")} variant="secondary">
            <ChevronLeft /> Dashboard
          </Button>
          <ModeToggle/>
        </div>
        {/* <SidebarTrigger /> */}
        {children}
      </div>
    </SidebarProvider>
  )
}
