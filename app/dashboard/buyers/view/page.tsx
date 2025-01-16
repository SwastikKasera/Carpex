"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"
import Cookies from "js-cookie"
import { ChevronLeft, Eye, Loader, Pencil, Search, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useQuery } from '@tanstack/react-query'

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
      searchTerm
    },
  })
  return data.buyers
}

export default function Page() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const token = Cookies.get("token")
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const { data: buyers, isLoading, isError, refetch } = useQuery({
    queryKey: ['buyers', searchTerm],
    queryFn:() => fetchBuyers(orgId, searchTerm),
    refetchInterval: 10*60*1000,
    staleTime:10*60*1000
  })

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
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, email or country"
          />
          <Button variant="secondary" onClick={() => refetch()}>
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
              <TableHead>Phone</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buyers?.map((buyer:Buyer) => (
              <TableRow key={buyer._id}>
                <TableCell className="font-medium">{buyer.companyName}</TableCell>
                <TableCell>
                  {buyer.email.length > 0 && <Badge>{buyer.email[0]}</Badge>}{" "}
                  {buyer.email.length > 1 && <Badge variant="secondary">+{buyer.email.length - 1}</Badge>}
                </TableCell>
                <TableCell>{buyer.country}</TableCell>
                <TableCell>{buyer.contactPerson}</TableCell>
                <TableCell>{buyer.phone}</TableCell>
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
