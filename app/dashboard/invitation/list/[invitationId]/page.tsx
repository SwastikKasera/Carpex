"use client"

import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { Loader } from "lucide-react"
import { useEffect, useState } from "react"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

export default function Page({ params }: { params: { invitationId: string } }) {
  const [pageLoading, setPageLoading] = useState(true)
  const [inviList, setInviList] = useState([])
  const { toast } = useToast()
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  useEffect(() => {
    const fetchList = async () => {
      setPageLoading(true)
      const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
      try {
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/invitation/list`, {
          params: {
            orgId,
            invitationId: params.invitationId,
          },
        })
        setInviList(resp.data.list)
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.msg,
        })
      } finally {
        setPageLoading(false)
      }
    }
    fetchList()
  }, [])

  if (pageLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  } else {
    return (
      <>
        <div className="p-5 pb-0">
          <h1 className="text-2xl font-bold ">Invitee List</h1>
        </div>
        <div className="p-5">
        <Table>
          <TableCaption>A list of your all invitees.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Invitation Seen</TableHead>
              <TableHead>Invitation Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inviList.map((invi:any, idx:number)=> (
              <TableRow key={idx}>
                <TableCell>{invi.to}</TableCell>
                <TableCell>{invi.subject}</TableCell>
                <TableCell>
                  {invi.invitationSeen === false ? <Badge className="bg-chart-3 w-14 hover:bg-chart-3/90 flex justify-center">Unread</Badge> : <Badge className="bg-lime-500 w-14 flex justify-center hover:bg-lime-500/90">Read</Badge>}
                </TableCell>
                {invi.invitationStatus === "pending" && <TableCell> <Badge className="bg-yellow-400 w-16 flex justify-center hover:bg-yellow-400/90">Pending</Badge></TableCell>}
                {invi.invitationStatus === "accepted" && <TableCell> <Badge className="bg-lime-500 w-16 flex justify-center hover:bg-lime-500/90">Accepted</Badge></TableCell>}
                {invi.invitationStatus === "rejected" && <TableCell> <Badge className="bg-rose-500 w-16 flex justify-center hover:bg-rose-500/90">Rejected</Badge></TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      </>
    )
  }
}
