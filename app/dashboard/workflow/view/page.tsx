"use client"

import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { CopyPlus, Ellipsis, Folder, Forward, Loader, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Page() {
  const [pageLoading, setPageLoading] = useState(true)
  const [workflowData, setWorkflowData] = useState([])
  const { toast } = useToast()
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }

  const handleRedirect = (id: string) => {
    router.push(`/dashboard/workflow/list/${id}`)
  }

  useEffect(() => {
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    const getWorkflow = async () => {
      try {
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/workflow/all`, {
          params: {
            orgId,
          },
        })
        if (resp.status === 200) {
          setWorkflowData(resp.data.workflow)
        } else {
          toast({
            title: "Error",
            description: "Workflow status code error",
            variant: "destructive",
          })
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.msg,
          variant: "destructive",
        })
      } finally {
        setPageLoading(false)
      }
    }
    getWorkflow()
  }, [])

  const handleDuplicateWorkflow = (workflowId:string)=>{
    router.push(`/dashboard/workflow/duplicate/${workflowId}`)
  }

  if (pageLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  }
  return (
    <>
      <div className="p-5 pb-0">
        <h1 className=" text-2xl font-bold">All Workflows</h1>
      </div>
      <div className="grid grid-cols-3 gap-4 p-5">
        {workflowData.map((w: any) => (
          <Card className="col-span-1 bg-secondary/30" key={w._id}>
            <CardHeader>
              <CardTitle className="capitalize">{w.name}</CardTitle>
              <CardDescription>
                <span>Created At: {format(w.createdAt, "d MMMM yyyy")}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-between items-center">
              <Button onClick={() => handleRedirect(w._id)} variant={"secondary"}>
                View Workflow
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='outline'><Ellipsis/></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 rounded-lg">
                  <DropdownMenuItem onClick={() => handleDuplicateWorkflow(w._id)}>
                    <CopyPlus className="text-muted-foreground" />
                    <span>Duplicate</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Trash2 className="text-muted-foreground" />
                    <span>Delete Project</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
