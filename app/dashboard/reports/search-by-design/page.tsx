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
import { Badge } from "@/components/ui/badge"

export default function Page() {
  const [searchText, setSearchText] = useState("")
  const [selectedDesign, setSelectedDesign] = useState({ designId: null, designNo: null });
  const [dates, setDates] = useState({ startDate: new Date(), endDate: new Date() })
  const [searchLoading, setSearchLoading] = useState(false)
  const [data, setData] = useState(null)
  const { toast } = useToast()

  const fetchDesigns = async () => {
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/design/all`, {
      params: { orgId },
    })
    if (resp.status === 200) {
      return resp.data.designs
    }
  }

  const {
    data: designs,
    isLoading,
    isError,
  } = useQuery({
    queryFn: fetchDesigns,
    queryKey: ["designs"],
  })

  const filteredDesigns = useMemo(() => {
    if (!designs) return []
    
    const searchLower = searchText.toLowerCase()
    return designs.filter((design: any) => 
      // Search across multiple fields
      design.designNo?.toLowerCase().includes(searchLower) ||
      design.quality?.toLowerCase().includes(searchLower) ||
      design.carpetshape?.toLowerCase().includes(searchLower) ||
      `${design.carpetsize.width} X ${design.carpetsize.height}`.toLowerCase().includes(searchLower)
    )
  }, [designs, searchText])

  const handleDesignSelect = (designId:string, designNo:string) => {
    // @ts-ignore
    setSelectedDesign({ designId, designNo });
  };

  const handleDateChange = ({ startDate, endDate }: { startDate: any; endDate: any }) => {
    setDates({
      startDate: startDate || new Date(),
      endDate: endDate || new Date(),
    })
  }

  const handleSearch = async () => {
    if (!selectedDesign.designNo) {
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
      const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/report/search-design`, {
        params: {
          orgId,
          designNo: selectedDesign.designNo,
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

  function exportCSV(data:any) {
    if (!data || !data.workflows || data.workflows.length === 0) {
      toast({
        title:"Export Error",
        description:"No data found to export CSV",
        variant:"destructive"
      })
      return;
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
      "Size (W x H)",
      "Price",
      "Currency",
      "Unit"
    ];
  
    const rows = data.workflows.flatMap((workflow:any) => {
      return workflow.designData.map((design:any) => {
        const buyer = workflow.buyerData[0]?.buyerId || {};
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
          design.designUnit || "" // Unit
        ];
      });
    });
  
    const csvContent = [headers, ...rows]
      .map((row) => row.map((value:any) => `"${value}"`).join(","))
      .join("\n");
  
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  
    // Create an invisible link to download the CSV file
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Buyer_Report.csv";
  
    // Trigger the download by programmatically clicking the link
    link.click();
  }

  
  

  function exportExcel(data:any) {
    const workbook = XLSX.utils.book_new();
  
    // Flattening data for export
    const exportData:any = [];
  
    data.results.forEach((workflow:any) => {
        workflow.designs.forEach((design:any) => {
            workflow.buyers.forEach((buyer:any) => {
                // Create an entry for each buyer with the associated design details
                exportData.push({
                    Date: format(workflow.scheduledDate, "PPp"),
                    DesignNo: design.designNo,
                    Quality: design.quality,
                    Price: `${design.price} ${design.currency}`,
                    Unit: design.unit,
                    GroundColor: design.specifications.groundColor,
                    BorderColor: design.specifications.borderColor,
                    Shape: design.specifications.shape,
                    Width: design.specifications.size.width,
                    Height: design.specifications.size.height,
                    WoolenYarn: design.specifications.woolenYarn,
                    CottonYarn: design.specifications.cottonYarn,
                    BuyerCompany: buyer.companyName,
                    BuyerContactPerson: buyer.contactPerson,
                    BuyerEmails: buyer.email.join(', '), // Combine multiple emails into one string
                    BuyerAgents: buyer.agents.map((agent:any) => `${agent.name} (${agent.email})`).join(', '), // Combine agent details
                });
            });
        });
    });
  
    // Create the sheet from the data
    const exportSheet = XLSX.utils.json_to_sheet(exportData);
  
    // Auto-adjust column widths based on the content
    const maxColumnLengths = {};

    // Loop through each row to determine the maximum length for each column
    exportData.forEach((row:any) => {
        Object.keys(row).forEach(key => {
            const cellValue = row[key] || '';
            // @ts-ignore
            maxColumnLengths[key] = Math.max(maxColumnLengths[key] || 0, cellValue.toString().length);
        });
    });
    
    // Apply the maximum column widths to the sheet
    exportSheet['!cols'] = Object.keys(maxColumnLengths).map(key => ({
        // @ts-ignore
        width: maxColumnLengths[key] + 2 // Add a little extra padding
    }));

    // Append the sheet to the workbook
    XLSX.utils.book_append_sheet(workbook, exportSheet, 'Designs and Buyers');
  
    // Write the workbook to a file
    const filename = 'ExportedDesignsAndBuyers.xlsx';
    XLSX.writeFile(workbook, filename);
    console.log(`Excel file exported successfully as ${filename}`);
}

  function getCurrencySymbol(currencyCode: "USD" | "EUR" | "INR"): string {
    const currencySymbols: Record<"USD" | "EUR" | "INR", string> = {
      USD: "$",
      EUR: "€",
      INR: "₹",
    };
  
    return currencySymbols[currencyCode];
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
            <Button variant="outline">{ selectedDesign.designNo || "Select Design"}</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Select Design</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Search designs..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <ScrollArea className="h-72">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Design No.</TableHead>
                      <TableHead>Quality</TableHead>
                      <TableHead>Shape</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Ground Color</TableHead>
                      <TableHead>Border Color</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDesigns.map((design: any) => (
                      <TableRow key={design._id}>
                        <TableCell>{design.designNo}</TableCell>
                        <TableCell className="capitalize">{design.quality}</TableCell>
                        <TableCell className="capitalize">{design.carpetshape}</TableCell>
                        <TableCell>{design.carpetsize.width} X {design.carpetsize.height}</TableCell>
                        <TableCell>{design.groundcolor}</TableCell>
                        <TableCell>{design.bordercolor}</TableCell>
                        <TableCell>
                          <DialogTrigger>
                          <Button onClick={() => handleDesignSelect(design.id, design.designNo)}>
                            Select
                            </Button>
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
        <Button disabled={data === null} onClick={() => exportExcel(data)}>Export XLSX</Button>
      </div>

      {/* @ts-ignore */}
      {data?.results?.map((workflow: any) => (
        <Card key={workflow._id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="font-semibold">Design No: {workflow.designs[0].designNo} <Badge className="text-sm" variant="secondary">Price: {getCurrencySymbol(workflow.designs[0].currency)} {workflow.designs[0].price} / {workflow.designs[0].unit}<sup>2</sup></Badge></div>
              <div className="text-muted-foreground">Date: {format(new Date(workflow.scheduledDate), "PPp")}</div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Buyer Company</TableHead>
                  <TableHead>Buyer Contact Person</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Agent Name</TableHead>
                  <TableHead>Agent Email</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflow.buyers.map((buyer: any, idx:number) => (
                  <TableRow key={idx}>
                    <TableCell className="capitalize">{buyer.companyName}</TableCell>
                    <TableCell className="capitalize">{buyer.contactPerson}</TableCell>
                    <TableCell>{buyer.email.join(", ")}</TableCell>
                    {buyer.agents.map((agent:any)=>(
                        <>
                        <TableCell>{agent.name || "-"}</TableCell>
                        <TableCell>{agent.email || "-"}</TableCell>
                        </>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
      {data === null && (
        <div className="flex h-screen items-center justify-center flex-col gap-4">
          <FileText className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No Data Found</h2>
          <p className="text-muted-foreground">Try another date range or design number to get report</p>
        </div>
      )}
    </div>
  )
}
