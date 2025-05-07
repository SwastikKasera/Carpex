"use client"
import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { Loader } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

function Page() {
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [isError, setIsError] = useState(true)
  const router = useRouter()
  useEffect(() => {
    const code = searchParams.get('code')
    const orgId = localStorage.getItem("orgId")
    const sendToken = async () => {
      try{
        const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
        setIsLoading(true)
        console.log("calling gmail/exchange")
        const connectGmail = await axios.post("/api/gmail/exchange", { code, orgId })
        // console.log(connectGmail.data)
      }catch(error){
        console.log("error in gmail exchange", error)
        setIsError(true)
      } finally {
        setIsLoading(false)
      }
    }
    if(code && orgId !== "" ){
        sendToken()
    }
  }, [searchParams])

  return (
    <Card className="max-w-xl mx-auto my-8 p-6">
        <CardHeader>
          <h2 className="text-2xl font-semibold">{isError ? "Failed to connect Gmail" : "Gmail Connected Successfully"}</h2>
        </CardHeader>
        <CardContent className="space-y-4">
        {!isError ? <Button onClick={()=> router.push("/login")}>Login</Button> : 
        <Button onClick={()=> router.push("/gmail")}>Connect to Google Again</Button>}
          <p className="text-sm text-gray-500 text-center">
              We only use your Gmail account to send emails on your behalf. 
              We don't perform any other operation with your gmail
          </p>
        </CardContent>
    </Card>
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
