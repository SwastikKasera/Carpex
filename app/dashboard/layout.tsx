"use client"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronsDown, ChevronsUp, DollarSign, Euro, HomeIcon } from "lucide-react"
import { useEffect, useState } from "react"
import axios from "axios"

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [rates, setRates] = useState({ USD: 0, EUR: 0 })
  const [yesterdayRates, setYesterdayRates] = useState({ USD: 0, EUR: 0 })

  useEffect(() => {
    const storedRates = {
      USD: parseFloat(localStorage.getItem("dollarRate") || "0"),
      EUR: parseFloat(localStorage.getItem("eurRate") || "0")
    }
    const storedYesterdayRates = {
      USD: parseFloat(localStorage.getItem("yesterdayDollarRate") || "0"),
      EUR: parseFloat(localStorage.getItem("yesterdayEurRate") || "0")
    }
    setRates(storedRates)
    setYesterdayRates(storedYesterdayRates)

    const rateSetAt = localStorage.getItem("rateSetAt")
    if (!rateSetAt || new Date().getTime() - new Date(rateSetAt).getTime() > 86400000) {
      localStorage.setItem("yesterdayDollarRate", storedRates.USD.toString())
      localStorage.setItem("yesterdayEurRate", storedRates.EUR.toString())
      fetchRates()
    }
  }, [])

  const fetchRates = async () => {
    try {
      const [dollarResp, eurResp] = await Promise.all([
        axios.get("https://api.freecurrencyapi.com/v1/latest?apikey=fca_live_Kw01W1M6AFiYzUD6thhrskZqSdWEKyZma6Sfd3mg&currencies=INR"),
        axios.get("https://api.freecurrencyapi.com/v1/latest?apikey=fca_live_Kw01W1M6AFiYzUD6thhrskZqSdWEKyZma6Sfd3mg&currencies=INR&base_currency=EUR")
      ])
     
      const newRates = {
        USD: dollarResp.data.data.INR,
        EUR: eurResp.data.data.INR
      }
      // console.log(newRates, dollarResp.data, eurResp.data)
     
      setRates(newRates)
      localStorage.setItem("dollarRate", newRates.USD.toString())
      localStorage.setItem("eurRate", newRates.EUR.toString())
      localStorage.setItem("rateSetAt", new Date().toISOString())
    } catch (error) {
      console.error("Failed to fetch rates:", error)
    }
  }

  const RateWithArrow = ({ current, previous, currency }: { current: number, previous: number, currency: 'USD' | 'EUR' }) => {
    if (!previous) return (
      <Button className={`font-bold text-lg`}>
        {currency === 'USD' ? <DollarSign size={18}/> : <Euro size={18}/>} {current.toFixed(2)}
      </Button>
    )

    const hasIncreased = current > previous
    return (
      <Button className={`font-bold text-lg`}>
        {currency === 'USD' ? <DollarSign size={18}/> : <Euro size={18}/>} {current.toFixed(2)}
        {hasIncreased ? 
          <ChevronsUp className="ml-1 text-green-500"  strokeWidth={3} size={18}/> : 
          <ChevronsDown className="ml-1 text-red-500" strokeWidth={3} size={18}/>
        }
      </Button>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="w-full">
        <div className="flex justify-between p-5">
          <div className="flex gap-2">
            <Button onClick={()=> router.push("/dashboard")} variant="secondary">
              <HomeIcon/>
            </Button>
            <Button onClick={() => router.back()} variant="secondary">
              <ChevronLeft /> Back
            </Button>
          </div>
          <div className="flex justify-end items-center gap-3">
            <RateWithArrow current={rates.USD} previous={yesterdayRates.USD} currency="USD" />
            <RateWithArrow current={rates.EUR} previous={yesterdayRates.EUR} currency="EUR" />
            <ModeToggle />
          </div>
        </div>
        {children}
      </div>
    </SidebarProvider>
  )
}