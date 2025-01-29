"use client"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { convert } from "html-to-text"
import { useEffect, useState } from "react"
import { Check, Eye, Loader, Trash2, X, InboxIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useQuery } from "@tanstack/react-query"

interface Email {
    _id: string
    to: string
    subject: string
    html: string
    createdAt: string
    emailSent: boolean
    emailSeen: boolean
    pdflink: string
    pdfSeen: boolean
    updatedAt: string
}

const fetchEmails = async () => {
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const response = await axios.get<{ data: Email[] }>(`${process.env.NEXT_PUBLIC_URL}/api/email/all`, {
    params: { orgId },
  });
  return response.data.data;
};

export default function Page() {
  const { toast } = useToast()
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const [openedEmail, setOpenedEmail] = useState(0)

  const { data: emails = [], isLoading, error } = useQuery({
    queryKey: ['emails'],
    queryFn: fetchEmails,
    retry: 1,
    staleTime: 10*60*1000
  })

  const openEmail = (idx:number) => {
    setOpenedEmail(idx)
  }

  function stripHtml(html: any) {
    return convert(html, {
        selectors: [
          { selector: 'p', options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
          { selector: 'br', format: 'lineBreak' },
        ],
        preserveNewlines: false,
      })
  }

  if(error){
    toast({
        title: "Something went wrong",
        description: "Some error occurred while fetching email templates.",
        variant: "destructive",
    })
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  }

  if (!emails.length) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <InboxIcon className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No emails found</h2>
        <p className="text-muted-foreground">Your email inbox is empty</p>
      </div>
    )
  }

  return (
    <>
      <div className="p-5 pb-0">
        <h1 className="text-2xl font-bold">All Sent Emails</h1>
      </div>
      <div className="grid grid-cols-8 gap-2 border-b-2 p-5">
        <ScrollArea className="col-span-3 h-[calc(100vh-180px)] pr-4">
          <div className="flex flex-col gap-2">
            {emails.map((email: Email, idx: number) => (
              <Card onClick={() => openEmail(idx)} key={email._id} className="hover:bg-secondary cursor-pointer transition-colors">
                <CardHeader>
                  <CardTitle className="text-sm">{email.to}</CardTitle>
                  <CardDescription>{email.subject}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Label>{stripHtml(email.html).slice(0, 50)}...</Label>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
        <div className="col-span-5">
          <Card className="h-full">
            <CardHeader className="border-b p-5">
              <div className="flex justify-between items-center mb-5">
                <Label className="text-muted-foreground">To: {emails[openedEmail]?.to}</Label>
                <Label className="text-muted-foreground">
                  {emails[openedEmail]?.createdAt
                  // eslint-disable-next-line
                  // @ts-ignore
                    ? format(new Date(emails[openedEmail].createdAt), "PPp")
                    : "Date not available"}
                </Label>
              </div>
              <p>
                Subject: {emails[openedEmail]?.subject}
              </p>
            </CardHeader>
            <CardFooter className="border-t p-2 flex items-center justify-between gap-2">
              <div>
                {emails[openedEmail]?.pdflink && 
                <>
                  <Badge className="cursor-pointer text-background bg-neutral-300 ml-3 hover:bg-neutral-200" onClick={()=> window.open(emails[openedEmail]?.pdflink, "_blank")} variant="secondary">{emails[openedEmail]?.pdflink.split('/').pop()}</Badge>
                </>
                }
              </div>
              <div className="flex gap-2">
              {emails[openedEmail]?.emailSent ? 
                <Badge variant="secondary" className="bg-green-700 hover:bg-green-800">Sent</Badge> : 
                <Badge variant="outline" className="bg-amber-600 hover:bg-yellow-700">Sent</Badge>
              }
              {emails[openedEmail]?.emailSeen ? 
                <Badge variant="secondary" className="bg-green-700 hover:bg-green-800">Read</Badge> : 
                <Badge variant="outline" className="bg-yellow-600 hover:bg-yellow-700">Unread</Badge>
              }
              {emails[openedEmail]?.pdfSeen ? 
                <Badge variant="secondary" className="bg-green-700 hover:bg-green-800">PDF Seen</Badge> : 
                <Badge variant="outline" className="bg-yellow-600 hover:bg-yellow-700">PDF Unseen</Badge>
              }
              </div>
            </CardFooter>
            <CardContent className="p-5">
              <div 
                className="prose prose-sm max-w-none dark:prose-invert"
                // @ts-ignore
                dangerouslySetInnerHTML={{ __html: emails[openedEmail]?.html }}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}