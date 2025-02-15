"use client"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import axios from "axios"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DollarSign, Euro, IndianRupee, Loader, Search, X } from "lucide-react"
import Link from "next/link"
import { ScrollArea } from "@/components/ui/scroll-area"
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import moment from "moment"
import { DateTimePicker } from "@/components/ui/DateTimePicker"
import { Badge } from "@/components/ui/badge"
import dynamic from "next/dynamic"
import "react-quill/dist/quill.snow.css"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import EmailTemplateDialog from "@/components/dialog-email-template"
import { useRouter } from "next/navigation"
import style_1 from "@/assets/style_1.png"
import style_3 from "@/assets/style_3.png"
import Image from "next/image"
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false })

// Quill toolbar options with custom font size dropdown
const quillModules = {
  toolbar: [
    ["bold", "italic", "underline", "strike"], // Text formatting
    [{ color: [] }, { background: [] }], // Text color and highlight
    [{ script: "sub" }, { script: "super" }], // Subscript / superscript
    [{ list: "ordered" }, { list: "bullet" }], // Lists
    [{ align: [] }], // Alignment
    ["link"], // Links and images
    [{ size: ["small", "medium", "large", "huge"] }],
    ["clean"], // Remove formatting
  ],
}

type PriceDetails = {
  currency: string
  price: number
  unit: string
}

export default function Page() {
  const { toast } = useToast()
  const router = useRouter()
  const [designTemplate, setDesignTemplate] = useState("")
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const [emailTemplateData, setEmailTemplateData] = useState({
    tempName: "",
    templateId: "",
  })

  const [designPrices, setDesignPrices] = useState<Map<string, PriceDetails>>(new Map())
  const [tempData, setTempData] = useState<{ currency: string; price: number; unit: string }>({
    currency: "",
    price: 0,
    unit: "",
  })
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [buyerData, setBuyerData] = useState(new Map())
  const [agentData, setAgentData] = useState<Map<string, Map<string, string[]>>>(new Map())
  const [selectedDateTime, setSelectedDateTime] = useState("")
  const [followUpSwitch, setFollowUpSwitch] = useState(false)
  const [sendDirectToAgent, setSendDirectToAgent] = useState(false)
  const [agentEmailBody, setAgentEmailBody] = useState("")
  const [agentEmailSubject, setAgentEmailSubject] = useState("")
  const [directAgentData, setDirectAgentData] = useState<{
    agentIds: string[];
    agentEmail: string[];
  }>({
    agentIds: [],
    agentEmail: [],
  });
  const handleSwitchChange = () => {
    setFollowUpSwitch((prev) => !prev)
  }
  const [workflowName, setWorkflowName] = useState("")
  const [followUp, setFollowUp] = useState([
    {
      type: "mail_seen",
      templateId: "",
      timeStamp: "",
      tempName: "",
    },
    {
      type: "mail_not_seen",
      templateId: "",
      timeStamp: "",
      tempName: "",
    },
    {
      type: "attach_opened",
      templateId: "",
      timeStamp: "",
      tempName: "",
    },
    {
      type: "attach_not_opened",
      templateId: "",
      timeStamp: "",
      tempName: "",
    },
  ])

  const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
  // const orgId = "6748b23a924072f609f97197";
  // const [page, setPage] = useState(1);
  const fetchAgents = async () => {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent/all`, {
      params: { orgId },
    })
    return response.data.agents
  }

  const fetchBuyers = async () => {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/populate`, {
      params: { orgId },
    })
    return response.data.buyers
  }

  const fetchEmailTemplates = async () => {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
      params: { orgId },
    })
    return response.data.emailTemplates
  }

  const fetchDesigns = async ({ pageParam }: { pageParam: number }) => {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/design/all`, {
      params: { orgId, page: pageParam, limit: 6, search: searchTerm },
    })
    return {
      designs: response.data.designs,
      pagination: response.data.pagination,
    }
  }

  const { data: agents, isLoading: agentsLoading } = useQuery({
    queryKey: ["agents"],
    queryFn: fetchAgents,
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
  })
  const { data: buyers, isLoading: buyersLoading } = useQuery({
    queryKey: ["buyers"],
    queryFn: fetchBuyers,
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
  })

  const { data: emailTemplates, isLoading: emailTemplatesLoading } = useQuery({
    queryKey: ["emailTemplates"],
    queryFn: fetchEmailTemplates,
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
  })

  const {
    data,
    isLoading: designsLoading,
    fetchNextPage,
    hasNextPage,
    refetch: refetchDesign,
  } = useInfiniteQuery({
    queryKey: ["designs"],
    queryFn: fetchDesigns,
    initialPageParam: 1,
    refetchInterval: 10 * 60 * 1000,
    staleTime: 10 * 60 * 1000,
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination
      if (currentPage < totalPages) {
        return currentPage + 1 // Return the next page number
      }
      return undefined // No more pages to load
    },
  })

  useEffect(() => {
    console.log(followUp)
  }, [followUp])

  // useEffect(()=>{
  //   refetch()
  // },[page])
  const handleDesignDetails = (currency: string, price: number, unit: string, designId: string) => {
    setDesignPrices((prev) => {
      const updatedPrices = new Map(prev)
      updatedPrices.set(designId, { currency, price, unit })
      return updatedPrices
    })
  }

  const handleBuyerEmailSelectMap = (buyerId: string, email: string) => {
    setBuyerData((prevBuyerData) => {
      const updatedBuyerData = new Map(prevBuyerData)

      if (updatedBuyerData.has(buyerId)) {
        const emails = updatedBuyerData.get(buyerId)

        if (emails.includes(email)) {
          const filteredEmails = emails.filter((e: string) => e !== email)

          if (filteredEmails.length > 0) {
            updatedBuyerData.set(buyerId, filteredEmails)
          } else {
            updatedBuyerData.delete(buyerId)
            // Also remove agent data when buyer is removed
            setAgentData((prevAgentData) => {
              const updatedAgentData = new Map(prevAgentData)
              updatedAgentData.delete(buyerId)
              return updatedAgentData
            })
          }
        } else {
          updatedBuyerData.set(buyerId, [...emails, email])
        }
      } else {
        updatedBuyerData.set(buyerId, [email])
      }

      return updatedBuyerData
    })
  }

  const handleAgentEmailSelectMap = (buyerId: string, agentId: string, email: string) => {
    setAgentData((prevAgentData) => {
      // Only proceed if buyerId exists in buyerData
      if (!buyerData.has(buyerId)) {
        return prevAgentData
      }

      const updatedAgentData = new Map(prevAgentData)

      if (!updatedAgentData.has(buyerId)) {
        updatedAgentData.set(buyerId, new Map([[agentId, [email]]]))
      } else {
        const agentsMap = new Map(updatedAgentData.get(buyerId))

        if (agentsMap.has(agentId)) {
          const emails = agentsMap.get(agentId)
          // @ts-ignore
          if (emails.includes(email)) {
            // @ts-ignore
            const filteredEmails = emails.filter((e: string) => e !== email)

            if (filteredEmails.length > 0) {
              agentsMap.set(agentId, filteredEmails)
            } else {
              agentsMap.delete(agentId)
            }
          } else {
            // @ts-ignore
            agentsMap.set(agentId, [...emails, email])
          }
        } else {
          agentsMap.set(agentId, [email])
        }

        updatedAgentData.set(buyerId, agentsMap)
      }

      if (updatedAgentData.get(buyerId)?.size === 0) {
        updatedAgentData.delete(buyerId)
      }

      return updatedAgentData
    })
  }

  const handleFollowDateTime = (formattedDateTime: any, type: string) => {
    const { date, time } = formattedDateTime

    // Combine date and time into a single string
    const localDateTime = `${date} ${time}`
    console.log("localDateTime", localDateTime)
    const format = "DD-MM-YYYY HH:mm"
    const utcDate = moment(localDateTime, format).utcOffset("+05:30").utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ")
    setFollowUp((prev) => prev.map((item) => (item.type === type ? { ...item, timeStamp: utcDate } : item)))
  }

  const handleDateTimeChange = (formattedDateTime: { date: string; time: string }) => {
    const { date, time } = formattedDateTime

    // Combine date and time into a single string
    const localDateTime = `${date} ${time}`
    console.log("localDateTime", localDateTime)
    const format = "DD-MM-YYYY HH:mm"
    const utcDate = moment(localDateTime, format).utcOffset("+05:30").utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ")

    console.log("UTC Date-Time:", utcDate)

    // Do something with the UTC date-time
    setSelectedDateTime(utcDate)
  }

  const emptyDesignMap = () => {
    setDesignPrices(new Map())
  }

  // FORMATTING WORKFLOW DATA
  // Format buyer and agent data from Maps to required array structure
  function formatBuyerData(buyerData: Map<string, string[]>, agentData: Map<string, Map<string, string[]>>) {
    const formattedData: any = []

    buyerData.forEach((buyerEmails, buyerId) => {
      const buyerAgents = agentData.get(buyerId) || new Map()
      const agentEntries = Array.from(buyerAgents.entries())

      formattedData.push({
        buyerEmail: buyerEmails,
        buyerId: buyerId,
        agentId: agentEntries.map(([agentId]) => agentId),
        agentEmail: agentEntries.flatMap(([_, emails]) => emails),
      })
    })

    return formattedData
  }

  // Format design data from Map to required array structure
  function formatDesignData(designPrices: Map<string, { currency: string; price: number; unit: string }>) {
    return Array.from(designPrices.entries()).map(([designId, details]) => ({
      designId,
      designPrice: details.price,
      designPriceCurrency: details.currency,
      designUnit: details.unit,
    }))
  }
  const handleTabChange = (value: string) => {
    if (value === "buyer") {
      setSendDirectToAgent(false)
      setDirectAgentData({ agentIds: [], agentEmail: [] })
      setAgentEmailSubject("")
      setAgentEmailBody("")
    } else {
      setSendDirectToAgent(true)
      setBuyerData(new Map())
      setAgentData(new Map())
    }
  }
  const handleCheckChangeAgent = (agentId: string, agentEmail: string) => {
    setDirectAgentData((prevState) => ({
      ...prevState,
      agentIds: [...prevState.agentIds, agentId],
      agentEmail: [...prevState.agentEmail, agentEmail],
    }));
  };
  const [loadingPdf, setLoadingPdf] = useState(false)
  const handlePreview = async ()=>{
    const pdfPayload = {
      designData: formatDesignData(designPrices),
      pdfTemplateId: `${designTemplate}`,
      orgId
    }
    console.log("pdfPayload", pdfPayload)
    try {
      setLoadingPdf(true)
      const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/pdf`, pdfPayload)
      const pdflink = resp.data.link
      window.open(pdflink, '_blank');
      toast({
        title:"Success",
        description:"PDF Generated Successfully"
      })
    } catch (error) {
      toast({
        title:"Error",
        description:"Something went wrong while creating pdf",
        variant:"destructive"
      })
    } finally {
      setLoadingPdf(false)
    }
  }

  useEffect(()=>{
    console.log(directAgentData)
  }, [directAgentData, ])

  async function submitWorkflow({
    workflowName,
    buyerData,
    agentData,
    designPrices,
    emailTemplateData,
    selectedDateTime,
    followUp,
    followUpSwitch,
  }: {
    workflowName: string
    buyerData: Map<string, string[]>
    agentData: Map<string, Map<string, string[]>>
    designPrices: Map<string, { currency: string; price: number; unit: string }>
    emailTemplateData: { templateId: string }
    selectedDateTime: string
    followUp: Array<{ type: string; templateId: string; timeStamp: string; tempName: string }>
    followUpSwitch: boolean
  }) {
    try {
      // Parse the UTC datetime string to get date and time

      const payload = {
        orgId, // Your organization ID
        name: workflowName,
        buyerData: sendDirectToAgent ? [] : formatBuyerData(buyerData, agentData),
        // buyerData: sendDirectToAgent ? [{
        //   buyerEmail:[],
        //   buyerId:"",
        //   agentId: [],
        //   agentEmail: []
        // }] : formatBuyerData(buyerData, agentData),
        agentData: sendDirectToAgent ? directAgentData : { agentIds: [], agentEmail: []},
        designData: formatDesignData(designPrices),
        pdfTemplateId: `${designTemplate}` || "3", // Default template ID
        addAgentInCc: true,
        sendDirectToAgent: sendDirectToAgent,
        directAgentEmailData: {
          subject: agentEmailSubject,
          body: agentEmailBody,
        },
        scheduleDate: selectedDateTime,
        scheduleTime: selectedDateTime,
        emailTemplateId: sendDirectToAgent ? null : emailTemplateData.templateId,
        followUp: followUp,
        wantFollowUp: followUpSwitch,
      }
      console.log("payload", payload)
      
      const response = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/workflow`, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      })

      return response.data
    } catch (error) {
      console.error("Error submitting workflow:", error)
      throw error
    }
  }

  // Usage in your component:
  const handleSubmitWorkflow = async () => {
    setLoading(true)
    try {
      await submitWorkflow({
        workflowName,
        buyerData,
        agentData,
        designPrices,
        emailTemplateData,
        selectedDateTime,
        followUp,
        followUpSwitch,
      })

      toast({
        title: "Success",
        description: "Workflow created successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create workflow",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }
  if (agentsLoading || buyersLoading || emailTemplatesLoading || designsLoading) {
    return (
      <>
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
      </>
    )
  }

  return (
    <>
      <div className="p-5 pb-0">
        <h1 className=" text-2xl font-bold">Create Workflow</h1>
      </div>
      <div className="grid grid-cols-3 gap-2 p-5">
        <div className="col-span-1">
          <Label>Workflow Name</Label>
          <Input onChange={(e: any) => setWorkflowName(e.target.value)} type="text" placeholder="Workflow Name" />
        </div>
      </div>
      <div className="flex items-center justify-between px-5">
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-xl font-bold">Select Designs</h1>
          {designPrices.size > 0 && (
            <Badge onClick={emptyDesignMap}>
              Selected Designs: {designPrices.size} <X size={16} className="ml-2" />
            </Badge>
          )}
        </div>
      </div>
      <div className="mt-2 flex w-full items-center justify-between gap-2 px-5">
        <div className="flex w-2/5 items-center justify-start gap-2">
          <Input
            onChange={(e: any) => setSearchTerm(e.target.value)}
            type="text"
            placeholder="Search for design name"
          />
          <Button onClick={() => refetchDesign()} variant={"secondary"}>
            <Search />
          </Button>
        </div>
        <Dialog>
          <DialogTrigger>
            <Button variant="default">{designTemplate === "" ? "Select Sample Design" : `Selected: style_${designTemplate}`}</Button>
          </DialogTrigger>
          <DialogContent className="h-4/5 min-w-[1000px]">
            <ScrollArea className="h-4/5">
              <div className="flex justify-start items-start gap-4">
                <DialogTrigger>
                  <Image onClick={()=> setDesignTemplate("3")} width={300} height={300} src={style_3} alt="style_3" className="cursor-pointer rounded-md hover:opacity-80 transition-opacity"/>
                </DialogTrigger>
                <DialogTrigger>
                  <Image onClick={()=> setDesignTemplate("1")} width={300} height={300} src={style_1} alt="style_1" className="cursor-pointer rounded-md hover:opacity-80 transition-opacity"/>
                </DialogTrigger>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
      <ScrollArea className="h-96 p-5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Select</TableHead>
              <TableHead>Design Name</TableHead>
              <TableHead>Quality</TableHead>
              <TableHead>Ground Color</TableHead>
              <TableHead>Border Color</TableHead>
              <TableHead>Shape</TableHead>
              <TableHead>Size (W x L)</TableHead>
              <TableHead>Woolen Yarn</TableHead>
              <TableHead>Cotton Yarn</TableHead>
              <TableHead>Image</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.pages.map((page) => {
              return page.designs.map((des: any) => (
                <TableRow key={des._id}>
                  <TableCell className="w-[50px]">
                    <Checkbox
                      checked={designPrices.has(des._id)}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          setDesignPrices((prev) => {
                            const updated = new Map(prev)
                            updated.delete(des._id)
                            return updated
                          })
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell>{des.designNo}</TableCell>
                  <TableCell>{des.quality}</TableCell>
                  <TableCell>{des.groundcolor}</TableCell>
                  <TableCell>{des.bordercolor}</TableCell>
                  <TableCell className="capitalize">{des.carpetshape}</TableCell>
                  <TableCell>
                    {des.carpetsize.width} x {des.carpetsize.height}
                  </TableCell>
                  <TableCell>{des.woolenyarn}</TableCell>
                  <TableCell>{des.cottonyarn}</TableCell>
                  <TableCell>
                    <Link href={des.carpetPic}>View</Link>
                  </TableCell>
                  <TableCell>
                    <Popover>
                      <PopoverTrigger className="w-full">
                        <Button variant="outline" className="w-full">
                          {designPrices.has(des._id)
                            ? `${designPrices.get(des._id)?.currency} ${designPrices.get(des._id)
                                ?.price} / ${designPrices.get(des._id)?.unit}`
                            : "Set Price Details"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 p-4">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <Label htmlFor="currency" className="w-1/3">
                              Currency
                            </Label>
                            <Select
                              value={tempData.currency}
                              onValueChange={(value) => setTempData((prev) => ({ ...prev, currency: value }))}
                            >
                              <SelectTrigger id="currency" className="w-full">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="USD">
                                  <DollarSign size={16} />
                                </SelectItem>
                                <SelectItem value="EUR">
                                  <Euro size={16} />
                                </SelectItem>
                                <SelectItem value="INR">
                                  <IndianRupee size={16} />
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex items-center gap-3">
                            <Label htmlFor="rate" className="w-1/3">
                              Rate
                            </Label>
                            <Input
                              id="rate"
                              type="number"
                              placeholder="Enter rate"
                              className="w-full"
                              min={0}
                              step={0.01}
                              onKeyDown={(e) => {
                                // Allow only numbers, one decimal point, and control keys
                                if (
                                  !/[0-9]/.test(e.key) && // Numbers
                                  e.key !== "." && // Decimal point
                                  e.key !== "Backspace" && // Allow backspace
                                  e.key !== "Delete" && // Allow delete
                                  e.key !== "ArrowLeft" && // Allow left arrow
                                  e.key !== "ArrowRight" && // Allow right arrow
                                  e.key !== "Tab" // Allow tab navigation
                                ) {
                                  e.preventDefault()
                                }

                                // Prevent entering multiple decimals
                                if (e.key === "." && e.currentTarget.value.includes(".")) {
                                  e.preventDefault()
                                }
                              }}
                              onChange={(e) =>
                                setTempData((prev) => ({
                                  ...prev,
                                  price: parseFloat(e.target.value),
                                }))
                              }
                            />
                          </div>

                          <div className="flex items-center gap-3">
                            <Label htmlFor="unit" className="w-1/3">
                              Unit
                            </Label>
                            <Select
                              value={tempData.unit}
                              onValueChange={(value) => setTempData((prev) => ({ ...prev, unit: value }))}
                            >
                              <SelectTrigger id="unit" className="w-full">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="ft">Feet (ft)</SelectItem>
                                <SelectItem value="m">Meter (m)</SelectItem>
                                <SelectItem value="in">Inch (in)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="text-center">
                            <Button
                              variant="default"
                              className="w-full"
                              onClick={() => {
                                handleDesignDetails(tempData.currency, tempData.price, tempData.unit, des._id)
                              }}
                            >
                              Save
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              ))
            })}
          </TableBody>
        </Table>
        <div className="flex w-full items-center justify-center">
          {hasNextPage && (
            <Button variant={"secondary"} onClick={() => fetchNextPage()}>
              Load More
            </Button>
          )}
        </div>
      </ScrollArea>
      <h3 className="px-5 text-2xl">Choose whom to send</h3>
      <Tabs defaultValue="buyer" className="w-full p-5">
        <TabsList className="w-full">
          <TabsTrigger onClick={()=> handleTabChange("buyer")} className="w-full" value="buyer">
            Send to Buyer
          </TabsTrigger>
          <TabsTrigger onClick={()=> handleTabChange("agent")} className="w-full" value="agent">
            Send to Agents
          </TabsTrigger>
        </TabsList>
        <TabsContent value="buyer">
          <h3 className="pt-4 text-2xl">Select Buyer to send Email</h3>
          <p className="py-2 text-muted-foreground">
            Selected agent will recieve same email of thier respective buyer.
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead>Buyer Emails</TableHead>
                <TableHead>Agent Emails</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {buyers.map((buyer: any) => (
                <TableRow key={buyer._id}>
                  <TableCell className="font-medium">{buyer.companyName}</TableCell>
                  <TableCell>
                    {buyer.email.map((email: any, idx: number) => (
                      <div key={`${buyer._id}${idx}`} className="flex items-center gap-2">
                        <Checkbox
                          onCheckedChange={() => {
                            handleBuyerEmailSelectMap(buyer._id, email)
                          }}
                        />
                        <span>{email}</span>
                      </div>
                    ))}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      {buyer.agentIds.map((agent: any) => (
                        <div key={agent._id} className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              disabled={!buyerData.has(buyer._id)}
                              checked={agentData.get(buyer._id)?.get(agent._id)?.includes(agent.email) || false}
                              onCheckedChange={() => handleAgentEmailSelectMap(buyer._id, agent._id, agent.email)}
                            />
                            <span>{agent.email}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Card className="mt-4 bg-secondary/30 p-3">
            <CardTitle>
              <span className="text-2xl">Configure Template & Schedule</span>
            </CardTitle>
            <CardDescription>
              Selected email template will be used to send email to buyer at scheduled time
            </CardDescription>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <Label>Select Email Template</Label>
                <EmailTemplateDialog
                  btnName="Select Email Template"
                  emailTemplateData={emailTemplateData}
                  setEmailTemplateData={setEmailTemplateData}
                  emailTemplates={emailTemplates}
                />
              </div>
              <div className="col-span-1">
                <Label>Schedule Date/Time</Label>
                <DateTimePicker onDateTimeChange={handleDateTimeChange} />
              </div>
            </div>
          </Card>
          <Card className="mt-4 bg-secondary/30 p-3">
            <CardTitle className="flex items-center justify-start gap-4">
              <span className="text-2xl">Follow Up</span>
              <Switch checked={followUpSwitch} onCheckedChange={handleSwitchChange} />
            </CardTitle>
            {followUpSwitch ? (
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-8">
                <div className="col-span-1 flex flex-col gap-1">
                  <Label className="mb-2">If Email is not opened</Label>
                  <DateTimePicker
                    onDateTimeChange={(formattedDateTime) => handleFollowDateTime(formattedDateTime, "mail_not_seen")}
                  />
                  <EmailTemplateDialog
                    btnName="Unseen Email Template"
                    emailTemplateData={{
                      tempName: followUp.find((item) => item.type === "mail_not_seen")?.tempName!,
                      templateId: followUp.find((item) => item.type === "mail_not_seen")?.templateId!,
                    }}
                    setEmailTemplateData={(templateData: any) =>
                      setFollowUp((prev) =>
                        prev.map((item) => (item.type === "mail_not_seen" ? { ...item, ...templateData } : item))
                      )
                    }
                    emailTemplates={emailTemplates}
                  />
                </div>
                <div className="col-span-1 flex flex-col gap-1">
                  <Label className="mb-2">If Email is opened</Label>
                  <DateTimePicker
                    onDateTimeChange={(formattedDateTime) => handleFollowDateTime(formattedDateTime, "mail_seen")}
                  />
                  <EmailTemplateDialog
                    btnName="Seen Email Template"
                    emailTemplateData={{
                      tempName: followUp.find((item) => item.type === "mail_seen")?.tempName!,
                      templateId: followUp.find((item) => item.type === "mail_seen")?.templateId!,
                    }}
                    setEmailTemplateData={(templateData: any) =>
                      setFollowUp((prev) =>
                        prev.map((item) => (item.type === "mail_seen" ? { ...item, ...templateData } : item))
                      )
                    }
                    emailTemplates={emailTemplates}
                  />
                </div>
                <div className="col-span-1 flex flex-col gap-1">
                  <Label className="mb-2">If Email is seen but PDF is not opened</Label>
                  <DateTimePicker
                    onDateTimeChange={(formattedDateTime) =>
                      handleFollowDateTime(formattedDateTime, "attach_not_opened")
                    }
                  />
                  <EmailTemplateDialog
                    btnName="Unseen Pdf Email Template"
                    emailTemplateData={{
                      tempName: followUp.find((item) => item.type === "attach_not_opened")?.tempName!,
                      templateId: followUp.find((item) => item.type === "attach_not_opened")?.templateId!,
                    }}
                    setEmailTemplateData={(templateData: any) =>
                      setFollowUp((prev) =>
                        prev.map((item) => (item.type === "attach_not_opened" ? { ...item, ...templateData } : item))
                      )
                    }
                    emailTemplates={emailTemplates}
                  />
                </div>
                <div className="col-span-1 flex flex-col gap-1">
                  <Label className="mb-2">If Email & PDF is seen but send no Response</Label>
                  <DateTimePicker
                    onDateTimeChange={(formattedDateTime) => handleFollowDateTime(formattedDateTime, "attach_opened")}
                  />
                  <EmailTemplateDialog
                    btnName="Seen Pdf Email Template"
                    emailTemplateData={{
                      tempName: followUp.find((item) => item.type === "attach_opened")?.tempName!,
                      templateId: followUp.find((item) => item.type === "attach_opened")?.templateId!,
                    }}
                    setEmailTemplateData={(templateData: any) =>
                      setFollowUp((prev) =>
                        prev.map((item) => (item.type === "attach_opened" ? { ...item, ...templateData } : item))
                      )
                    }
                    emailTemplates={emailTemplates}
                  />
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">
                You can automate follow on the basis of status of the emails you send{" "}
              </p>
            )}
          </Card>
        </TabsContent>
        <TabsContent value="agent">
          <h3 className="py-4 text-xl">Select Agents to send Email</h3>
          <Table>
            <TableCaption>A list of your agents.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Select</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>District</TableHead>
                <TableHead>State</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map((agent: any) => (
                <TableRow key={agent._id}>
                  <TableCell>
                    <Checkbox onCheckedChange={()=> handleCheckChangeAgent(agent._id, agent.email)} />
                  </TableCell>
                  <TableCell className="font-medium">{agent.name}</TableCell>
                  <TableCell>{agent.email}</TableCell>
                  <TableCell>{agent.phone}</TableCell>
                  <TableCell>{agent.district}</TableCell>
                  <TableCell>{agent.state}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="grid grid-cols-2">
            <div className="col-span-1 my-2">
              <Label>Schedule Date/Time</Label>
              <DateTimePicker onDateTimeChange={handleDateTimeChange} />
            </div>
          </div>
          <div className="my-3">
            <Label>Type Email Subject</Label>
            <Input value={agentEmailSubject} onChange={(e)=> setAgentEmailSubject(e.target.value)} type="text" placeholder="Type Email Subject" />
          </div>
          <div className="my-2">
            <Label>Type Email Body</Label>
            <ReactQuill
              theme="snow"
              value={agentEmailBody}
              onChange={(value)=> setAgentEmailBody(value)}
              placeholder="Write your email content here..."
              modules={quillModules}
            />
          </div>
        </TabsContent>
      </Tabs>
      <Dialog>
        <DialogTrigger>
          <Button className="ml-5">{loading ? <><Loader className="animate animate-spin" /> <p>Saving..</p> </> : "Save Workflow"}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you Sure ?</DialogTitle>
            <DialogDescription>
              Review once again the workflow because it <strong>cannot be undone.</strong>
            </DialogDescription>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Are you sure ?
                </DialogTitle>
                <DialogDescription>
                  This action can't be undone. Make sure to review all selection before continuing.
                </DialogDescription>
              </DialogHeader>
              <Button variant="secondary" onClick={handlePreview}>{loadingPdf ? <><Loader className="animate animate-spin" /> <p>Previewing...</p> </> : "Preview Brochure"}</Button>
              <Button onClick={handleSubmitWorkflow}>{loading ? <><Loader className="animate animate-spin" /> <p>Saving..</p> </> : "Save Workflow"}</Button>
            </DialogContent>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}
