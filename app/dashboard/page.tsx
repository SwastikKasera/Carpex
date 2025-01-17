"use client"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function Page() {
  const [days, setDays] = useState(7)
  const fetchAnalytics = async () => {
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null

    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/report/email-analytics`, {
      params: { 
        orgId,
        days
      }
    })

    if (resp.status === 200) {
      return resp.data
    }
    throw new Error("Failed to fetch data")
  }

  const { data, isError, isLoading, refetch } = useQuery({
    queryFn: fetchAnalytics,
    queryKey: ["email-analytics"],
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
  })

  if (isLoading) {
    return (
      <div className="p-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <p className="text-red-500 text-center mt-4">Error loading data</p>
  }

  return (
    <div className="p-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card className="border-chart-5/40">
        <CardHeader>
          <CardTitle>Total Emails</CardTitle>
          <CardDescription>Number of emails sent during the selected time period</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-chart-5">{data.totalEmails}</p>
        </CardContent>
      </Card>

      <Card className="border-chart-4/40">
        <CardHeader>
          <CardTitle>Total Seen</CardTitle>
          <CardDescription>Number of emails opened by recipients during the selected time period</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-chart-4">{data.totalSeen}</p>
        </CardContent>
      </Card>

      <Card className="border-chart-3/40">
        <CardHeader>
          <CardTitle>Total PDF Seen</CardTitle>
          <CardDescription>Number of PDF attachments viewed by recipients during the selected time period</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-chart-3">{data.totalPdfSeen}</p>
        </CardContent>
      </Card>

      <Card className="border-chart-2/40">
        <CardHeader>
          <CardTitle>Open Rate</CardTitle>
          <CardDescription>Percentage of emails opened compared to the total emails sent during the selected time period</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-chart-2">{data.openRate}</p>
        </CardContent>
      </Card>

      <Card className="border-chart-1/40">
        <CardHeader>
          <CardTitle>PDF View Rate</CardTitle>
          <CardDescription>Percentage of opened emails in which the attachment was viewed during the selected time period</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-chart-1">{data.pdfViewRate}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Filter</CardTitle>
          <CardDescription>Enter the number of days for which you want to view analytics</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-between items-center gap-2">
          <Input placeholder="No. of days" type="text" onChange={(e:any)=> setDays(e.target.value)}/>
          <Button onClick={() => refetch()}>Submit</Button>
        </CardContent>
      </Card>
    </div>
  )
}