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
import { Badge } from "@/components/ui/badge"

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

export default function Page() {
  const { toast } = useToast()
  const [pageLoading, setPageLoading] = useState(true)
  const router = useRouter()
  const [buyers, setBuyers] = useState<Buyer[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const token = Cookies.get("token")

  const searchBuyers = async () => {
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
      params: {
        orgId: "6748b23a924072f609f97197",
        searchTerm,
      },
    })
    if (resp.status === 200) {
      setBuyers(resp.data.buyers)
    } else {
      toast({
        title: "Something went wrong",
        description: "Some Error occured while fetching buyers",
        variant: "destructive",
      })
    }
  }
  useEffect(() => {
    const fetchBuyers = async () => {
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
          params: {
            orgId: "6748b23a924072f609f97197"
          },
        })
        if (resp.status === 200) {
          setBuyers(resp.data.buyers)
          setPageLoading(false)
        } else {
          toast({
            title: "Something went wrong",
            description: "Some Error occured while fetching buyer",
            variant: "destructive",
          })
          setPageLoading(false)
        }
      }
    fetchBuyers()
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
          <h1 className="mt-3 text-2xl font-bold">Your Buyers</h1>
        </div>
        <div className="mt-5">
          <div className="flex items-center justify-left gap-2 px-5">
            <Input className="w-1/4" onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search company, email or country" />
            <Button variant="secondary" onClick={()=> searchBuyers()}>
              <Search />
            </Button>
          </div>
        </div>
        <div className="p-5">
          <Table>
            <TableCaption>A list of your buyers.</TableCaption>
            <TableHeader>
              <TableRow className="bg-neutral-800 hover:bg-neutral-800/90">
                <TableHead className="text-neutral-100">Company Name</TableHead>
                <TableHead className="text-neutral-100">Email</TableHead>
                <TableHead className="text-neutral-100">Country</TableHead>
                <TableHead className="text-neutral-100">Contact Person</TableHead>
                <TableHead className="text-neutral-100">Phone</TableHead>
                <TableHead className="text-right text-neutral-100">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {buyers.map((buyer) => (
                <TableRow key={buyer._id}>
                  <TableCell className="font-medium">{buyer.companyName}</TableCell>
                  <TableCell>
                    {buyer.email.length > 0 && <Badge>{buyer.email[0]}</Badge>} {buyer.email.length > 1 && (
                        <Badge variant="outline" className="bg-gray-100">
                        +{buyer.email.length - 1}
                        </Badge>
                    )}</TableCell>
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
}
