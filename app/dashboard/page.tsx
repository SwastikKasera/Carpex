"use client"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

export default function Page() {
  const fetchAnalytics = async () => {
    // Check if we're in browser environment
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/report/email-analytics`, {
      params: { orgId }
    })
    
    if (resp.status === 200) {
      return resp.data
    }
  }

  const { data, isError, isLoading } = useQuery({
    queryFn: fetchAnalytics,
    queryKey: ['email-analytics'],
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
  })

  console.log(data)
  
  if (isLoading) {
    return <p>Loading...1</p>
  }

  if (isError) {
    return <p>Error loading data</p>
  }

  return (
    <>
      <p>{/* Add your data rendering here */}</p>
    </>
  )
}