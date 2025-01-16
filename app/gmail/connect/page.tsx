"use client"
import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import axios from "axios"

function Page() {
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)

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
      <p>Loading: {isLoading}</p>
    </div>
  )
}

// Wrap the Page component in Suspense boundary for proper async handling
const SuspenseWrapper = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Page />
    </Suspense>
  )
}

export default SuspenseWrapper
