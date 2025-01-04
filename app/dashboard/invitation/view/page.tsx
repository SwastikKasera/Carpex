"use client"

import axios from "axios"
import { Loader } from "lucide-react"
import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function Page() {
  const [invitations, setInvitations] = useState([])
  const [pageLoading, setPageLoading] = useState(true)
  useEffect(() => {
    const fetchInvitations = async () => {
      try {
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/invitation/all`, {
          params: {
            orgId: "6748b23a924072f609f97197",
          },
        })
        console.log(resp.data.invitations)
        setInvitations(resp.data.invitations)
      } catch (error) {
        console.error(error)
      } finally {
        setPageLoading(false)
      }
    }
    fetchInvitations()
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
          <h1 className=" text-2xl font-bold">All Invitations</h1>
        </div>
        <div className="grid grid-cols-3 gap-4 p-5">
          {invitations.map((invitation: any) => (
            <Card className="col-span-1" key={invitation._id}>
              <CardHeader>
                <CardTitle className="capitalize">{invitation.invitationName}</CardTitle>
                <CardDescription>
                    <span>Created At:  {format(invitation.createdAt, "d MMMM yyyy")}</span>
                </CardDescription>
              </CardHeader>
              <CardContent></CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline">View Invitees</Button>
                <Badge>{invitation.invitationList.length}</Badge>
              </CardFooter>
            </Card>
          ))}
        </div>
      </>
    )
  }
}
