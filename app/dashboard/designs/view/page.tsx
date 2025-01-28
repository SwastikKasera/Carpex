"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useState } from "react"
import { Eye, Loader, Pencil, Search, Trash2 } from "lucide-react"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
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
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Design {
  _id: string
  quality: string
  designNo: string
  groundcolor: string
  bordercolor: string
  carpetshape: string
  carpetsize: {
    width: number
    height: number
  }
  woolenyarn: string
  cottonyarn: string
  carpetPic: string
  carpetZoomPic: string
  orgId: string
}

export default function Page() {
  const { toast } = useToast()
  const [searchInput, setSearchInput] = useState("") // Separate state for the input field
  const [search, setSearch] = useState("") // State to trigger the query
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const fetchDesigns = async (orgId: string, search: string) => {
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/design/all`, {
      params: {
        orgId,
        search,
      },
    })
    if (resp.status === 200) {
      return resp.data
    }
  }

  const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["designs", search], // Query depends on the `search` state
    // @ts-ignore
    queryFn: () => fetchDesigns(orgId, search),
    refetchOnWindowFocus: false,
    staleTime: 10 * 60 * 1000,
  })

  const handleSearch = () => {
    setSearch(searchInput) // Update `search` only when the button is clicked
    refetch()
  }

  const handleDeleteDesign = async (designId:string)=>{
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
    const resp = await axios.delete(`${process.env.NEXT_PUBLIC_URL}/api/design`, {
      data:{ orgId:orgId, designId}
    })
    if(resp.status === 200){
      toast({
        title:"Success",
        description:"Design deleted success"
      })
      refetch()
    }else{
      toast({
        title:"Error",
        description:"Something went wrong while deleting",
        variant:"destructive"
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
      description: "An error occurred while fetching designs.",
      variant: "destructive",
    })
  }

  return (
    <>
      <div className="p-5 pb-0">
        <h1 className="text-2xl font-bold">Your Designs</h1>
      </div>
      <div className="mt-5">
        <div className="justify-left flex items-center gap-2 px-5">
          <Input
            className="w-1/4"
            value={searchInput}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                refetch(); // Trigger the search
              }
            }}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search design no, quality or shape"
          />
          <Button variant="secondary" type="button" onClick={handleSearch}>
            <Search />
          </Button>
        </div>
      </div>
      <div className="p-5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Design No</TableHead>
              <TableHead>Quality</TableHead>
              <TableHead>Size (W x L)</TableHead>
              <TableHead>Shape</TableHead>
              <TableHead>Ground Color</TableHead>
              <TableHead>Border Color</TableHead>
              <TableHead>Yarn (%)</TableHead>
              <TableHead>Image Link</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.designs?.map((design: Design) => (
              <TableRow key={design._id}>
                <TableCell className="font-medium">{design.designNo}</TableCell>
                <TableCell>{design.quality}</TableCell>
                <TableCell>
                  {design.carpetsize.width} × {design.carpetsize.height}
                </TableCell>
                <TableCell className="capitalize">{design.carpetshape}</TableCell>

                <TableCell>{design.groundcolor}</TableCell>
                <TableCell>{design.bordercolor}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Badge>Wool: {design.woolenyarn}%</Badge>
                    <Badge variant="secondary">Cotton: {design.cottonyarn}%</Badge>
                  </div>
                </TableCell>
                <TableCell><Link href={design.carpetPic} target="_blank" >Image Link</Link></TableCell>
                <TableCell className="flex items-end justify-end gap-2 text-right">
                  {/* <Button variant="secondary" className="p-2">
                    <Pencil />
                  </Button> */}
                  <AlertDialog>
                    <AlertDialogTrigger>
                      <Button variant="secondary" className="bg-red-600 p-2 text-white hover:bg-red-600/90">
                        <Trash2 />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the designs from the database.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteDesign(design._id)} className="bg-destructive hover:bg-destructive/80 text-destructive-foreground">Continue</AlertDialogAction>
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