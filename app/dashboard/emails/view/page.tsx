"use client"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"
import Cookies from "js-cookie"
import { ChevronLeft, Eye, Pencil, Trash2, Check, X, Loader } from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export default function Page() {
  const { toast } = useToast()
  const router = useRouter()
  const [emails, setEmails] = useState([])
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    const getEmail = async () => {
      try {
        setPageLoading(true)
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email/all`, {
          params: { orgId: "6748b23a924072f609f97197" },
        })
        setEmails(resp.data.data)
      } catch (error) {
        toast({
          title: "Something went wrong",
          description: "Some error occurred while fetching email templates.",
          variant: "destructive",
        })
      } finally {
        setPageLoading(false)
      }
    }
    getEmail()
  }, [])

  if(pageLoading === true){
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="w-5 h-5 animate-spin" />
      </div>
    )
  } else {
  return (
    <>
      <div className="p-5 pb-0">
        <h1 className=" text-2xl font-bold">Your Emails</h1>
      </div>
      <div className="p-5">
          <Table>
            <TableCaption>A list of all emails</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Buyer Email</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Body</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {emails.map((em: any) => (
                <TableRow key={em._id}>
                  <TableCell className="font-medium">{em.to}</TableCell>
                  <TableCell>{em.subject}</TableCell>
                  <TableCell>
                    <Tooltip>
                      <TooltipTrigger>
                        {em.html.slice(0, 30)}...
                      </TooltipTrigger>
                      <TooltipContent>{em.html}</TooltipContent>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-start items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger>{em.emailSent ? <Check className="text-green-500" /> : <X />}</TooltipTrigger>
                        <TooltipContent>Email Sent</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger>{em.emailSeen ? <Check className="text-green-500" /> : <X />}</TooltipTrigger>
                        <TooltipContent>Email Seen</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger>{em.pdfSeen ? <Check /> : <X />}</TooltipTrigger>
                        <TooltipContent>PDF Seen</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger>{em.pdfDownloaded ? <Check /> : <X />}</TooltipTrigger>
                        <TooltipContent>PDF Downloaded</TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                  <TableCell>
                    {em.createdAt ? format(new Date(em.createdAt), "PPpp") : "N/A"}
                  </TableCell>
                  <TableCell className="flex items-center justify-end gap-2 text-right">
                    <Button variant="secondary" className="p-2">
                      <Eye />
                    </Button>
                    <Button variant="secondary" className="bg-red-600 p-2 text-white hover:bg-red-600/90">
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </div>
    </>
  )
}
}
