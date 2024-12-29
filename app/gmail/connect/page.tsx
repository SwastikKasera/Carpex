"use client"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import axios from "axios"

export default function Page() {
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  useEffect(() => {
    const code = searchParams.get('code')
    const orgId = localStorage.getItem("orgId")
    const sendToken = async () => {
      try{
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
  }, [])

  return (
    <div>
      <h1>Gmail</h1>
      <p>Loading: {isLoading}</p>
    </div>
  )
}
