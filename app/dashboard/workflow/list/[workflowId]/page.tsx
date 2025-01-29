"use client"

import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { DollarSign, Euro, IndianRupee, Loader } from "lucide-react"
import { useEffect, useState } from "react"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function Page({ params }: { params: { workflowId: string } }) {
  const [pageLoading, setPageLoading] = useState(true)
  const [workflowData, setWorkflowData] = useState([])
  const { toast } = useToast()
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  useEffect(() => {
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    const getWorkflow = async () => {
      try {
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/workflow`, {
          params: {
            orgId,
            workflowId: params.workflowId,
          },
        })
        if (resp.status === 200) {
          setWorkflowData(resp.data.one_workflow)
        } else {
          toast({
            title: "Error",
            description: "Workflow status code error",
            variant: "destructive",
          })
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.msg,
          variant: "destructive",
        })
      } finally {
        setPageLoading(false)
      }
    }
    getWorkflow()
  }, [])

  const handleCurrencyChange = (curr: string) => {
    if (curr === "USD") {
      return <DollarSign size={14} />
    }
    if (curr === "EUR") {
      return <Euro size={14} />
    }
    if (curr === "INR") {
      return <IndianRupee size={14} />
    }
  }
  if (pageLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  } else {
    return (
      <>
        <div className="p-5 pb-0">
          <h1 className=" text-2xl font-bold">Workflow</h1>
        </div>
        <div className="p-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Agent Name</TableHead>
                <TableHead>Agent Email</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* @ts-ignore */}
              {workflowData.buyerData.map((wb: any, idx:number) => (
                <TableRow key={idx}>
                  <TableCell>{wb.buyerId.companyName}</TableCell>
                  <TableCell className="flex gap-2">
                    {wb.buyerEmail.map((em: string, idx: number) => (
                      <Badge variant={"secondary"} key={idx}>{em}</Badge>
                    ))}
                  </TableCell>
                  <TableCell>{wb.buyerId.country}</TableCell>
                  <TableCell>{wb.agentId.name}</TableCell>
                  <TableCell className="flex gap-2">
                    {wb.agentEmail.map((em: string, idx: number) => (
                      <Badge variant={"secondary"} key={idx}>{em}</Badge>
                    ))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div></div>
        </div>
        <div className="p-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Design Name</TableHead>
                <TableHead>Ground Color</TableHead>
                <TableHead>Border Color</TableHead>
                <TableHead>Cotton Yarn</TableHead>
                <TableHead>Woolen Yarn</TableHead>
                <TableHead>Shape</TableHead>
                <TableHead>Size ( W x L )</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Carpet Image</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* @ts-ignore */}
              {workflowData.designData.map((wd: any, idx:number) => (
                <TableRow key={idx}>
                  <TableCell>{wd.designId.designNo}</TableCell>
                  <TableCell>{wd.designId.groundcolor}</TableCell>
                  <TableCell>{wd.designId.bordercolor}</TableCell>
                  <TableCell>{wd.designId.cottonyarn}</TableCell>
                  <TableCell>{wd.designId.woolenyarn}</TableCell>
                  <TableCell className="capitalize">{wd.designId.carpetshape}</TableCell>
                  <TableCell>
                    {wd.designId.carpetsize.width} x {wd.designId.carpetsize.height} {wd.designUnit}
                  </TableCell>
                  <TableCell className="flex items-center justify-start gap-1">
                    {handleCurrencyChange(wd.designPriceCurrency)} {wd.designPrice}
                  </TableCell>
                  <TableCell><Link className="hover:underline" href={wd.designId.carpetPic}>View</Link></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </>
    )
  }
}
