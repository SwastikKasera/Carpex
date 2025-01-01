"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import MultipleSelector from "@/components/ui/multiple-selector"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"
import Cookies from "js-cookie"
import { ChevronLeft, Loader, Search } from "lucide-react"
import { useRouter } from "next/navigation"

export default function Page() {
  const [buyerDetails, setBuyerDetails] = useState([])
  const [formData, setFormData] = useState({
    orgId: "6748b23a924072f609f97197",
    name: "",
    email: "",
    phone: "",
    state: "",
    district: "",
    address: "",
    buyerIds: [],
  })
  const [buyerSearchOption, setBuyerSearchOption] = useState([])
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const router = useRouter()

  const handleInputChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    console.log(formData)
  }
  useEffect(() => {
    const fetchBuyers = async () => {
      try {
        setPageLoading(true)
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
          params: {
            orgId: formData.orgId,
          },
        })
        if (resp.status === 200) {
          setBuyerDetails(resp.data.buyers)
          setBuyerSearchOption(
            resp.data.buyers.map((buyer: any) => {
              return {
                label: `${buyer.companyName} - ${buyer.email.join(", ")}`,
                value: `${buyer._id}`,
              }
            })
          )
        }
      } catch (error) {
        toast({
          title: "Error in fetching buyers list",
        })
      } finally {
        setPageLoading(false)
      }
    }
    fetchBuyers()
  }, [])

  const handleSubmitForm = async () => {
    const token = Cookies.get("token")
    try {
      setLoading(true)
      const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/agent`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (resp.status === 200) {
        toast({
          title: resp.data.message,
        })
      } else {
        toast({
          title: resp.data.message,
        })
      }
    } catch (error) {
      toast({
        title: "Server error in creating agent",
      })
    }
  }
  const handleBuyerChange = (list: any) => {
    console.log(list)
    const buyerIds = list.map((val: any) => {
      return val.value
    })
    setFormData({
      ...formData,
      buyerIds,
    })
    console.log(formData)
  }

  if (pageLoading === true) {
    return (
      <>
        <p>Loading.....</p>
      </>
    )
  } else {
    return (
      <>
        <div className="p-5 pb-0">
          <div>
            <Button onClick={()=> router.push("/dashboard")} variant="secondary"><ChevronLeft/> Back</Button>
          </div>
          <h1 className="text-2xl font-bold mt-3">Create Agent</h1>
        </div>
        <div className="grid w-full grid-cols-3 gap-4 p-5">
          <div className="col-span-1">
            <Label>Agent Name</Label>
            <Input onChange={handleInputChange} name="name" type="text" placeholder="Agent Name" />
          </div>
          <div className="col-span-1">
            <Label>Agent Email</Label>
            <Input onChange={handleInputChange} name="email" type="email" placeholder="Email" />
          </div>
          <div className="col-span-1">
            <Label>Agent Phone</Label>
            <Input onChange={handleInputChange} name="phone" type="tel" placeholder="Phone" />
          </div>
          <div className="col-span-1">
            <Label>Agent State</Label>
            <Input onChange={handleInputChange} name="state" type="text" placeholder="State" />
          </div>
          <div className="col-span-1">
            <Label>Agent District</Label>
            <Input onChange={handleInputChange} name="district" type="text" placeholder="District" />
          </div>
          <div className="col-span-1">
            <Label>Agent Address</Label>
            <Input onChange={handleInputChange} name="address" type="text" placeholder="Agent Address" />
          </div>
          <div className="col-span-3">
            <Label>Buyers List</Label>
            <MultipleSelector
              onChange={(value) => {
                handleBuyerChange(value)
              }}
              placeholder="Search buyers"
              options={buyerSearchOption}
              emptyIndicator={
                <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">No buyers found</p>
              }
            />
          </div>
          <div className="flex justify-end items-end col-span-3">{loading ? <Button className="w-20" disabled={loading}><Loader/> Saving</Button> : <Button className="w-20" onClick={handleSubmitForm}>Save</Button>}</div>
        </div>
      </>
    )
  }
}
