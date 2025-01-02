"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"
import Cookies from "js-cookie"
import { ChevronLeft, Eye, Loader, Pencil, Trash2, Search, Filter } from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const typeColors: { [key: string]: string } = {
  mail_seen: "bg-green-500 text-white hover:bg-green-500/90",
  mail_not_seen: "bg-yellow-500 text-black hover:bg-yellow-500/90",
  attach_opened: "bg-teal-500 text-white hover:bg-teal-500/90",
  attach_not_opened: "bg-gray-500 text-white hover:bg-gray-500/90",
  conversational: "bg-purple-500 text-white hover:bg-purple-500/90",
  promotional: "bg-rose-500 text-white hover:bg-rose-500/90",
  other: "bg-lime-500 text-white hover:bg-lime-500/90",
}

const emailTypesList = [
  "mail_seen",
  "mail_not_seen",
  "attach_opened",
  "attach_not_opened",
  "conversational",
  "promotional",
  "other",
]

export default function Page() {
  const { toast } = useToast()
  const [pageLoading, setPageLoading] = useState(true)
  const [emailTempSearch, setEmailTempSearch] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [emailTemplate, setEmailTemplate] = useState([])
  const router = useRouter()
  const token = Cookies.get("token")

  const toggleSelection = (type: string) => {
    setSelectedTypes((prevSelected) =>
      prevSelected.includes(type) ? prevSelected.filter((item) => item !== type) : [...prevSelected, type]
    )
  }
  const searchEmailTemplates = async () => {
    try {
      const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
        params: {
          orgId: "6748b23a924072f609f97197",
          type: selectedTypes.join(","),
        },
      })
      setEmailTemplate(resp.data.emailTemplates)
    } catch (error) {
      toast({
        title: "Something went wrong",
        description: "Some Error occured while fetching email templates",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    const getEmailTemplates = async () => {
      try {
        setPageLoading(true)
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
          params: {
            orgId: "6748b23a924072f609f97197",
          },
        })
        setEmailTemplate(resp.data.emailTemplates)
      } catch (error) {
        toast({
          title: "Something went wrong",
          description: "Some Error occured while fetching email templates",
          variant: "destructive",
        })
      } finally {
        setPageLoading(false)
      }
    }
    getEmailTemplates()
  }, [])

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="w-5 h-5 animate-spin" />
      </div>
    )
  } else {
    return (
      <>
        <div className="p-5 pb-0">
          <h1 className=" text-2xl font-bold">Your Email Templates</h1>
        </div>
        <div className="mt-5">
          <div className="justify-left flex items-center gap-2 px-5">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline"><Filter/> Filter</Button>
              </PopoverTrigger>
              <PopoverContent className="w-60">
                <div className="flex flex-col gap-2">
                  {emailTypesList.map((type) => (
                    <div key={type} className="flex items-center gap-2">
                      <Checkbox
                        id={type}
                        checked={selectedTypes.includes(type)}
                        onCheckedChange={() => toggleSelection(type)}
                      />
                      <Label className="capitalize" htmlFor={type}>{type.replaceAll("_", " ")}</Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Input
              className="w-1/4"
              onChange={(e) => setEmailTempSearch(e.target.value)}
              placeholder="Search company, email or country"
            />
            <Button variant="secondary" onClick={() => searchEmailTemplates()}>
              <Search />
            </Button>
          </div>
        </div>
        <div className="p-5">
          <Table>
            <TableCaption>A list of all email templates</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Template Name</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Body</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {emailTemplate.map((emt: any) => (
                <TableRow key={emt._id}>
                  <TableCell className="font-medium">{emt.name}</TableCell>
                  <TableCell>{emt.subject}</TableCell>
                  <TableCell>{emt.body.slice(0, 50)}...</TableCell>
                  <TableCell>
                    <Badge className={`${typeColors[emt.type] || "bg-gray-200 text-black"} capitalize`}>
                      {emt.type.replaceAll("_", " ")}
                    </Badge>
                  </TableCell>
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
