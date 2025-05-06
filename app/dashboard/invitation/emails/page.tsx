"use client"
import { useQuery } from "@tanstack/react-query";
import axios from "axios"
import { InboxIcon, Loader, ArrowUpDown, Check, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import { useRouter } from "next/navigation";

export default function Page(){
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null;
    const router = useRouter()
    const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
    if (planType === "basic") {
      router.push("/dashboard/upgrade")
    }
    const fetchInviEmails = async ()=>{
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/invitation/get-emails`, {
            params: {
                orgId
            }
        })
        if(resp.status === 200){
            return resp.data.invitationEmail
        }
    }

    const {data, isLoading, isError} = useQuery({
        queryFn: fetchInviEmails,
        queryKey: ['invitation-email'],
        staleTime: 15*60*1000,
        retry: 3
    })
    if (isLoading) {
        return (
          <div className="flex h-screen items-center justify-center">
            <Loader className="h-5 w-5 animate-spin" />
          </div>
        )
    }
    if (isError) {
        return (
          <div className="flex h-screen items-center justify-center flex-col gap-4">
            <InboxIcon className="h-16 w-16 text-muted-foreground" />
            <h2 className="text-xl font-semibold">No Invitation Email Found</h2>
            <p className="text-muted-foreground">Something went wrong while loading data</p>
          </div>
        )
      }
    return (
        <>
        <div className="p-5 pb-0">
            <h1 className="text-2xl font-bold">All Invitational Emails</h1>
        </div>
        <div className="px-5 mt-3">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" className="p-0 hover:bg-transparent">
                  Recipient Email
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Seen</TableHead>
              <TableHead>Created At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.map((email:any) => (
              <TableRow key={email._id}>
                <TableCell className="font-medium">{email.to}</TableCell>
                <TableCell>{email.subject}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="border border-primary">
                    {email.invitationStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  {email.invitationSeen ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <X className="h-4 w-4 text-red-500" />
                  )}
                </TableCell>
                <TableCell>{moment(email.createdAt).format('MMM DD, YYYY [at] hh:mm A')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
        </>
    )
}