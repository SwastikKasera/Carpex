"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"
import Cookies from "js-cookie"
import { ChevronLeft, Eye, Loader, Pencil, Trash2, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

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

export default function Page() {
  const { toast } = useToast()
  const [pageLoading, setPageLoading] = useState(true)
  const router = useRouter()
  const [agents, setAgents] = useState<Agent[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [district, setDistrict] = useState("")
  const [state, setState] = useState("")
  const token = Cookies.get("token")

  const searchAgents = async () => {
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent/all`, {
      params: {
        orgId: "6748b23a924072f609f97197",
        searchTerm,
      },
    })
    if (resp.status === 200) {
      setAgents(resp.data.agents)
    } else {
      toast({
        title: "Something went wrong",
        description: "Some Error occured while fetching agents",
        variant: "destructive",
      })
    }
  }
  useEffect(() => {
    const fetchAgents = async () => {
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent/all`, {
          params: {
            orgId: "6748b23a924072f609f97197"
          },
        })
        if (resp.status === 200) {
          setAgents(resp.data.agents)
          setPageLoading(false)
        } else {
          toast({
            title: "Something went wrong",
            description: "Some Error occured while fetching agents",
            variant: "destructive",
          })
          setPageLoading(false)
        }
      }
    fetchAgents()
  }, [])

  if (pageLoading) {
    return (
      <>
        <p>Loading...</p>
      </>
    )
  } else {
    return (
      <>
        <div className="p-5 pb-0">
          <div>
            <Button onClick={() => router.push("/dashboard")} variant="secondary">
              <ChevronLeft /> Back
            </Button>
          </div>
          <h1 className="mt-3 text-2xl font-bold">Your Agents</h1>
        </div>
        <div className="mt-5">
          <div className="flex items-center justify-left gap-2 px-5">
            <Input className="w-1/4" onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search name, email or phone" />
            <Button variant="secondary" onClick={()=> searchAgents()}>
              <Search />
            </Button>
          </div>
        </div>
        <div className="p-5">
          <Table>
            <TableCaption>A list of your agents.</TableCaption>
            <TableHeader>
              <TableRow className="bg-neutral-800 hover:bg-neutral-800/90">
                <TableHead className="w-[100px] text-neutral-100">Name</TableHead>
                <TableHead className="text-neutral-100">Email</TableHead>
                <TableHead className="text-neutral-100">Phone</TableHead>
                <TableHead className="text-neutral-100">District</TableHead>
                <TableHead className="text-neutral-100">State</TableHead>
                <TableHead className="text-right text-neutral-100">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map((agent) => (
                <TableRow key={agent._id}>
                  <TableCell className="font-medium">{agent.name}</TableCell>
                  <TableCell>{agent.email}</TableCell>
                  <TableCell>{agent.phone}</TableCell>
                  <TableCell>{agent.district}</TableCell>
                  <TableCell>{agent.state}</TableCell>
                  <TableCell className="flex items-end justify-end gap-2 text-right">
                    <Button variant="secondary" className="p-2">
                      <Eye />
                    </Button>
                    <Button variant="secondary" className="p-2">
                      <Pencil />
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
