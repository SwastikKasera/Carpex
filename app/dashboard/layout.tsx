"use client"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ChevronLeft, DollarSign, Euro } from "lucide-react"
import { useEffect, useState } from "react"
import axios from "axios"


export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const getDollarRating = async () => {
      const dollarResp = await axios.get("https://v6.exchangerate-api.com/v6/7282da63ee13825f9774d6b2/pair/USD/INR")
      const eurResp = await axios.get("https://v6.exchangerate-api.com/v6/7282da63ee13825f9774d6b2/pair/EUR/INR")
      localStorage.setItem("dollarRate", dollarResp.data.conversion_rate)
      localStorage.setItem("eurRate", eurResp.data.conversion_rate)
      localStorage.setItem("rateSetAt", new Date().toISOString())
    }
    if(!localStorage.getItem("rateSetAt")){
      getDollarRating()
    } else {
      const rateSetAt = new Date(localStorage.getItem("rateSetAt") as string)
      if(new Date().getTime() - rateSetAt.getTime() > 86400000){
        getDollarRating()
      }
    }
  }, [])
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="w-full">
        <div className="flex justify-between p-5">
         <Button onClick={() => router.push("/dashboard")} variant="secondary">
            <ChevronLeft /> Dashboard
          </Button>
          <div className="flex justify-end items-center gap-3">
            <Button className="font-bold bg-chart-3"><DollarSign/>{localStorage.getItem("dollarRate") || 0}</Button>
            <Button className="font-bold bg-chart-2"><Euro/>{localStorage.getItem("eurRate") || 0}</Button>
            <ModeToggle/>
          </div>
        </div>
        {/* <SidebarTrigger /> */}
        {children}
      </div>
    </SidebarProvider>
  )
}
