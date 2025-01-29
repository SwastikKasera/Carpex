"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useState } from "react"
import Cookies from "js-cookie"
import { ChevronLeft, Eye, Loader, Pencil, Search, Trash2, Users } from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useQuery } from "@tanstack/react-query"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface Agent {
  _id: string
  name: string
  email: string
  phone: string
  address?: string
  state: string
  district: string
  orgId: string
}



const fetchAgents = async (searchTerm: string) => {
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent/all`, {
    params: {
      orgId,
      searchTerm,
    },
  })
  if (resp.status !== 200) {
    throw new Error("Error fetching agents")
  }
  return resp.data.agents
}

export default function Page() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const { data: agents, isLoading, isError, refetch } = useQuery({
    queryKey: ["agents", searchTerm],
    queryFn: () => fetchAgents(searchTerm),
    refetchInterval: 10*60*1000,
    retry: 1,
    staleTime:10*60*1000
  })

  const handleDelete = async (agentId:string)=>{
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    // @ts-ignore
    const resp = await axios.delete(`${process.env.NEXT_PUBLIC_URL}/api/agent`, {
      data: { orgId, agentId }
    })
    if(resp.status === 200){
      toast({
        title:"Success",
        description:"Agent Deleted Success"
      })
      refetch()
    }else{
      toast({
        title:"Error",
        description:"Failed to delete agent",
        variant: "destructive"
      })
    }
  }

  if(!agents){
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <Users className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No Agents found</h2>
        <p className="text-muted-foreground">Add some agents to show here</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="w-5 h-5 animate-spin" />
      </div>
    )
  }

  if (isError) {
    return (
      toast({
        title:"Error in loading agents"
      })
    )
  }

  return (
    <>
      <div className="p-5 pb-0">
        <h1 className="text-2xl font-bold">Your Agents</h1>
      </div>
      <div className="mt-5">
        <div className="flex items-center justify-left gap-2 px-5">
          <Input 
            className="w-1/4" 
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                refetch(); // Trigger the search
              }
            }}
            placeholder="Search name, email or phone" 
          />
          <Button variant="secondary" onClick={() => refetch()}>
            <Search />
          </Button>
        </div>
      </div>
      <div className="p-5">
        <Table>
          <TableCaption>A list of your agents.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>District</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-right text-neutral-100">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agents?.map((agent:Agent) => (
              <TableRow key={agent._id}>
                <TableCell className="font-medium">{agent.name}</TableCell>
                <TableCell>{agent.email}</TableCell>
                <TableCell>{agent.phone}</TableCell>
                <TableCell>{agent.district}</TableCell>
                <TableCell>{agent.state}</TableCell>
                <TableCell className="flex items-end justify-end gap-2 text-right">
                  <Tooltip>
                    <TooltipTrigger>
                      <Button onClick={() => router.push(`/dashboard/agents/edit/${agent._id}`)} variant="secondary" className="p-2">
                        <Pencil />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Update Agent
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="secondary" className="bg-red-600 p-2 text-white hover:bg-red-600/90">
                            <Trash2 />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the agent from the servers.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(agent._id)} className="bg-destructive hover:bg-destructive/80 text-destructive-foreground">
                              Continue
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TooltipTrigger>
                    <TooltipContent>
                      Delete Agent
                    </TooltipContent>
                  </Tooltip>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
