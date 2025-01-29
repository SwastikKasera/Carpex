"use client"

import React, { useState, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import axios from "axios"
import { useToast } from "@/hooks/use-toast"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { useQuery } from "@tanstack/react-query"
import { FileText, Loader } from "lucide-react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { format } from "date-fns"
import * as XLSX from "xlsx"
import moment from "moment-timezone"
import { useRouter } from "next/navigation"

export default function BuyerReportPage() {
  const [searchText, setSearchText] = useState("")
  const [selectedBuyerId, setSelectedBuyerId] = useState("")
  const [dates, setDates] = useState({ startDate: new Date(), endDate: new Date() })
  const [searchLoading, setSearchLoading] = useState(false)
  const [data, setData] = useState(null)
  const { toast } = useToast()
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const fetchBuyers = async () => {
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
      params: { orgId },
    })
    if (resp.status === 200) {
      return resp.data.buyers
    }
  }

  const {
    data: buyers,
    isLoading,
    isError,
  } = useQuery({
    queryFn: fetchBuyers,
    queryKey: ["buyers"],
  })

  // Filter buyers based on search text
  const filteredBuyers = useMemo(() => {
    if (!buyers) return []
    const searchLower = searchText.toLowerCase()
    return buyers.filter(
      (buyer: any) =>
        buyer.companyName.toLowerCase().includes(searchLower) ||
        buyer.email.some((email: string) => email.toLowerCase().includes(searchLower))
    )
  }, [buyers, searchText])

  const handleBuyerSelect = useCallback((buyerId: string) => {
    setSelectedBuyerId(buyerId)
  }, [])

  const handleDateChange = ({ startDate, endDate }: { startDate: any; endDate: any }) => {
    setDates({
      startDate: startDate || new Date(),
      endDate: endDate || new Date(),
    })
  }

  const handleSearch = async () => {
    if (!selectedBuyerId) {
      toast({
        title: "Error",
        description: "Please select a buyer first",
        variant: "destructive",
      })
      return
    }

    try {
      setSearchLoading(true)
      const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
      const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/report/search-buyer`, {
        params: {
          orgId,
          buyerId: selectedBuyerId,
          startdate: dates.startDate.toISOString(),
          enddate: dates.endDate.toISOString(),
        },
      })
      if (response.status === 200) {
        setData(response.data)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch report data",
        variant: "destructive",
      })
    } finally {
      setSearchLoading(false)
    }
  }

  function exportCSV(data: any) {
    if (!data || !data.workflows || data.workflows.length === 0) {
      toast({
        title: "Export Error",
        description: "No data found to export CSV",
        variant: "destructive",
      })
      return
    }

    const headers = [
      "Workflow Name",
      "Buyer Company Name",
      "Buyer Email",
      "Country",
      "Design No",
      "Quality",
      "Ground Color",
      "Border Color",
      "Shape",
      "Size (W x L)",
      "Price",
      "Currency",
      "Unit",
    ]

    const rows = data.workflows.flatMap((workflow: any) => {
      return workflow.designData.map((design: any) => {
        const buyer = workflow.buyerData[0]?.buyerId || {}
        return [
          workflow.name || "", // Workflow Name
          buyer.companyName || "", // Buyer Company Name
          (buyer.email || []).join(", ") || "", // Buyer Email
          buyer.country || "", // Country
          design.designId.designNo || "", // Design No
          design.designId.quality || "", // Quality
          design.designId.groundcolor || "", // Ground Color
          design.designId.bordercolor || "", // Border Color
          design.designId.carpetshape || "", // Shape
          `${design.designId.carpetsize.width} X ${design.designId.carpetsize.height}` || "", // Size (W x H)
          design.designPrice || "", // Price
          design.designPriceCurrency || "", // Currency
          design.designUnit || "", // Unit
        ]
      })
    })

    const csvContent = [headers, ...rows].map((row) => row.map((value: any) => `"${value}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })

    // Create an invisible link to download the CSV file
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "Buyer_Report.csv"

    // Trigger the download by programmatically clicking the link
    link.click()
  }

  function exportExcel(data: any) {
    if (!data || !data.workflows || data.workflows.length === 0) {
      toast({
        title: "Export Error",
        description: "No data found to export XLSX",
        variant: "destructive",
      })
      return
    }
    const unitMap: { [key: string]: string } = { m: 'sq.mtr', ft: 'sq.ft', in: 'sq.in' };

    const headers = [
      "Date", // Replaced "Workflow Name" with "Date"
      "Buyer Company Name",
      "Buyer Email",
      "Country",
      "Design No",
      "Quality",
      "Ground Color",
      "Border Color",
      "Shape",
      "Size",
      "Price",
      "Currency",
      "Unit",
    ]

    const rows = data.workflows.flatMap((workflow: any) => {
      return workflow.designData.map((design: any) => {
        const buyer = workflow.buyerData[0]?.buyerId || {}

        // Convert workflow.createdAt to IST using moment.js
        const formattedDate = moment(workflow.createdAt)
          .tz("Asia/Kolkata") // Convert to IST
          .format("DD-MMMM-YYYY") // Format it as desired

        return [
          formattedDate || "", // Date (converted to IST)
          buyer.companyName || "", // Buyer Company Name
          (buyer.email || []).join(", ") || "", // Buyer Email
          buyer.country || "", // Country
          design.designId.designNo || "", // Design No
          design.designId.quality || "", // Quality
          design.designId.groundcolor || "", // Ground Color
          design.designId.bordercolor || "", // Border Color
          design.designId.carpetshape || "", // Shape
          `${design.designId.carpetsize.width} X ${design.designId.carpetsize.height}` || "", // Size (W x H)
          design.designPrice || "", // Price
          design.designPriceCurrency || "", // Currency
          unitMap[design.designUnit?.toLowerCase() as keyof typeof unitMap] || design.designUnit || "", // Unit
        ]
      })
    })

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows])

    // Auto-size columns based on content length
    const colWidth = headers.map((header, colIndex) => {
      let maxLength = header.length // Start with the header length

      // Check each row's value length for this column
      rows.forEach((row: any) => {
        const cell = row[colIndex]
        if (cell && cell.length > maxLength) {
          maxLength = cell.length
        }
      })

      return { wch: maxLength } // Adjust column width (wch: character width)
    })

    // Apply column widths to worksheet
    worksheet["!cols"] = colWidth

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Buyer Report")

    // Generate and download the Excel file
    XLSX.writeFile(workbook, "Buyer_Report.xlsx")
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">
              {selectedBuyerId ? buyers.find((b: any) => b._id === selectedBuyerId)?.companyName : "Select Buyer"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Select Buyer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Search by company name or email..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <ScrollArea className="h-72">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBuyers.map((buyer: any) => (
                      <TableRow key={buyer._id}>
                        <TableCell>{buyer.companyName}</TableCell>
                        <TableCell>{buyer.email.join(", ")}</TableCell>
                        <TableCell>
                          <DialogTrigger>
                            <Button onClick={() => handleBuyerSelect(buyer._id)}>Select</Button>
                          </DialogTrigger>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          </DialogContent>
        </Dialog>

        <DatePickerWithRange onDateChange={handleDateChange} />

        <Button onClick={handleSearch} disabled={searchLoading}>
          {searchLoading ? <Loader className="animate animate-spin" /> : "Search"}
        </Button>
        <Button disabled={data === null} onClick={() => exportExcel(data)}>
          Export XLSX
        </Button>
      </div>

      {/* @ts-ignore */}
      {data?.workflows?.map((workflow: any) => (
        <Card key={workflow._id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="font-semibold">Buyer: {workflow.buyerData[0]?.buyerId?.companyName || "N/A"}</div>
              <div className="text-muted-foreground">Date: {format(new Date(workflow.createdAt), "PPp")}</div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Design No</TableHead>
                  <TableHead>Quality</TableHead>
                  <TableHead>Ground Color</TableHead>
                  <TableHead>Border Color</TableHead>
                  <TableHead>Shape</TableHead>
                  <TableHead>Size (W x L)</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflow.designData.map((design: any) => {
                  if (!design.designId) return null

                  return (
                    <TableRow key={design._id}>
                      <TableCell>{design.designId.designNo || "N/A"}</TableCell>
                      <TableCell className="capitalize">{design.designId.quality || "N/A"}</TableCell>
                      <TableCell className="capitalize">{design.designId.groundcolor || "N/A"}</TableCell>
                      <TableCell className="capitalize">{design.designId.bordercolor || "N/A"}</TableCell>
                      <TableCell className="capitalize">{design.designId.carpetshape || "N/A"}</TableCell>
                      <TableCell>
                        {design.designId.carpetsize.width || 0} X {design.designId.carpetsize.height || 0}
                      </TableCell>
                      <TableCell>
                        {design.designPriceCurrency || "N/A"} {design.designPrice || 0} / {design.designUnit || "N/A"}
                        <sup>2</sup>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
      {data === null && (
        <div className="flex h-screen flex-col items-center justify-center gap-4">
          <FileText className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No Data Found</h2>
          <p className="text-muted-foreground">Try another date range or buyer to get report</p>
        </div>
      )}
    </div>
  )
}
