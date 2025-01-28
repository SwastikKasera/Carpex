"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useState } from "react"
import { Eye, Loader, Pencil, Search, Trash2 } from "lucide-react"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useQuery } from '@tanstack/react-query'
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useRouter } from "next/navigation"

interface Buyer {
  _id: string
  companyName: string
  email: [string]
  phone: string
  address?: string
  country: string
  contactPerson: string
  orgId: string
}

const fetchBuyers = async (orgId: string, searchTerm: string) => {
  const { data } = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
    params: {
      orgId,
      searchTerm,
    },
  })
  return data.buyers
}

export default function Page() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [querySearchTerm, setQuerySearchTerm] = useState("") // Store search term for query
  const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const { data: buyers, isLoading, isError, refetch } = useQuery({
    queryKey: ['buyers', querySearchTerm],
    queryFn: () => fetchBuyers(orgId as string, querySearchTerm),
    enabled: !!orgId, // Only run query if orgId exists
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
  })

  const handleSearch = () => {
    setQuerySearchTerm(searchTerm) // Update query search term to trigger refetch
    refetch()
  }

  const handleDelete = async (buyerId:string)=>{
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    // @ts-ignore
    const resp = await axios.delete(`${process.env.NEXT_PUBLIC_URL}/api/buyer`, {
      data: { orgId, buyerId }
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

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  }

  if (isError) {
    toast({
      title: "Something went wrong",
      description: "An error occurred while fetching buyers.",
      variant: "destructive",
    })
  }

  return (
    <>
      <div className="p-5 pb-0">
        <h1 className="text-2xl font-bold">Your Buyers</h1>
      </div>
      <div className="mt-5">
        <div className="justify-left flex items-center gap-2 px-5">
          <Input
            className="w-1/4"
            value={searchTerm}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                refetch(); // Trigger the search
              }
            }}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, email or country"
          />
          <Button variant="secondary" onClick={handleSearch}>
            <Search />
          </Button>
        </div>
      </div>
      <div className="p-5">
        <Table>
          <TableCaption>A list of your buyers.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Company Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Contact Person</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buyers?.map((buyer: Buyer) => (
              <TableRow key={buyer._id}>
                <TableCell>{buyer.companyName}</TableCell>
                <TableCell>
                  {buyer.email.length > 0 && <p>{buyer.email[0]}</p>}{" "}
                  {buyer.email.length > 1 && <p>+{buyer.email.length - 1}</p>}
                </TableCell>
                <TableCell>{buyer.country}</TableCell>
                <TableCell>{buyer.contactPerson}</TableCell>
                <TableCell className="flex items-end justify-end gap-2 text-right">
                  <Tooltip>
                    <TooltipTrigger>
                    <Button onClick={()=> router.push(`/dashboard/buyers/edit/${buyer._id}`)} variant="secondary" className="p-2">
                      <Pencil />
                    </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Update Buyer
                    </TooltipContent>
                  </Tooltip>
                  <AlertDialog>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <AlertDialogTrigger asChild>
                          <Button variant="secondary" className="bg-red-600 p-2 text-white hover:bg-red-600/90">
                            <Trash2 />
                          </Button>
                        </AlertDialogTrigger>
                      </TooltipTrigger>
                      <TooltipContent>
                        Delete Buyer
                      </TooltipContent>
                    </Tooltip>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the buyer from the servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(buyer._id)} className="bg-destructive hover:bg-destructive/80 text-destructive-foreground">
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
