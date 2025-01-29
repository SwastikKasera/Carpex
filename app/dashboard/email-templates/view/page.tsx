"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"
import { Eye, Filter, Loader, Pencil, Search, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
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
import { useQuery } from "@tanstack/react-query"

const typeColors: { [key: string]: string } = {
  mail_seen: "bg-green-500 text-white hover:bg-green-500/90",
  mail_not_seen: "bg-yellow-500 text-black hover:bg-yellow-500/90",
  attach_opened: "bg-teal-500 text-white hover:bg-teal-500/90",
  attach_not_opened: "bg-gray-500 text-white hover:bg-gray-500/90",
  invitation: "bg-rose-500 text-white hover:bg-rose-500/90"
}

const emailTypesList = [
  "primary",
  "mail_seen",
  "mail_not_seen",
  "attach_opened",
  "attach_not_opened",
  "other",
]

export default function Page() {
  const { toast } = useToast()
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const router = useRouter()

  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const toggleSelection = (type: string) => {
    setSelectedTypes((prevSelected) =>
      prevSelected.includes(type) ? prevSelected.filter((item) => item !== type) : [...prevSelected, type]
    )
  }
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  
  const getEmailTemplates = async () => {
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
      params: {
        orgId,
        type: selectedTypes.join(","),
      },
    })

    if(resp.status === 200){
      return resp.data.emailTemplates
    }
  }

  const { data:emailTemplate, isLoading:pageLoading, isError, refetch} = useQuery({
    queryFn: () => getEmailTemplates(),
    queryKey:['templates'],
    retry: 1,
    staleTime: 10*60*1000
  })

  useEffect(()=>{
    refetch()
  },[selectedTypes])


  const handleDelete = async (templateId:string)=>{
    const resp = await axios.delete(`${process.env.NEXT_PUBLIC_URL}/api/email-template`, {
      params: {
        orgId,
        emailTemplateId:templateId
      }
    })
    if(resp.status === 200){
      toast({
        title: "Success",
        description: "Template delete successfully"
      })
      refetch()
    }else {
      toast({
        title: "Error",
        description: "Something went wrong while deleting template",
        variant:"destructive"
      })
    }
  }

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
                    <Tooltip>
                      <TooltipTrigger>
                      <Button onClick={()=> router.push(`/dashboard/email-templates/edit/${emt._id}`)} variant="secondary" className="p-2">
                        <Pencil />
                      </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        Update Template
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
                          Delete Template
                        </TooltipContent>
                      </Tooltip>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the template from the servers.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(emt._id)} className="bg-destructive hover:bg-destructive/80 text-destructive-foreground">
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
}
