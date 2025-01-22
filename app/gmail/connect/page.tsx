"use client"
import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { Loader } from "lucide-react"
import { Button } from "@/components/ui/button"

function Page() {
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  useEffect(() => {
    const code = searchParams.get('code')
    const orgId = localStorage.getItem("orgId")
    const sendToken = async () => {
      try{
        const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
        setIsLoading(true)
        const connectGmail = await axios.post("/api/gmail/exchange", { code, orgId })
        console.log(connectGmail.data)
      }catch(error){
        console.log(error)
      } finally {
        setIsLoading(false)
      }
    }
    if(code && orgId !== "" ){
        sendToken()
    }
  }, [searchParams])

  return (
    <div>
      <h1>Gmail</h1>
      <Button onClick={()=> router.push("/login")}>Login</Button>
      <Button onClick={()=> router.push("/gmail")}>Connect to Google Again</Button>
    </div>
  )
}

// Wrap the Page component in Suspense boundary for proper async handling
const SuspenseWrapper = () => {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center min-h-screen">
        <Loader className="animate animate-spin"/>
      </div>
    }>
      <Page />
    </Suspense>
  )
}

export default SuspenseWrapper
