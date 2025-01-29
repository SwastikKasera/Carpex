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

export default function Page({ params }: { params: { agentId: string } }) {
  const [buyerDetails, setBuyerDetails] = useState([])
  const router = useRouter()
  
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const [formData, setFormData] = useState({
    orgId: "",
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

  const handleInputChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    console.log(formData)
  }
  useEffect(() => {
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null;
    const fetchBuyers = async () => {
      try {
        setPageLoading(true);
        // Fetch agent data
        const agent = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent`, {
          params: {
            orgId,
            agentId: params.agentId,
          },
        });
  
        if (agent.status === 200) {
          const { name, email, address, state, district, phone, buyerIds } = agent.data.agent;
          setFormData({
            orgId:"",
            address,
            name,
            email,
            state,
            phone,
            district,
            buyerIds,
          });
  
          // Fetch buyers list
          const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
            params: {
              orgId,
            },
          });
  
          if (resp.status === 200) {
            const buyers = resp.data.buyers;
            setBuyerDetails(buyers);
  
            const options = buyers.map((buyer:any) => ({
              label: `${buyer.companyName} - ${buyer.email.join(", ")}`,
              value: buyer._id,
            }));
            setBuyerSearchOption(options);
  
            // Preselect buyers in the MultipleSelector based on buyerIds
            const preselectedBuyers = options.filter((option:any) =>
              buyerIds.includes(option.value)
            );
            setFormData((prevFormData) => ({
              ...prevFormData,
              buyerIds: preselectedBuyers.map((buyer:any) => buyer.value),
            }));
          }
        }
      } catch (error) {
        toast({
          title: "Error in fetching buyers list",
        });
      } finally {
        setPageLoading(false);
      }
    };
    fetchBuyers();
  }, [params.agentId]);

  const handleSubmitForm = async () => {
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
    try {
      setLoading(true)
      const resp = await axios.put(`${process.env.NEXT_PUBLIC_URL}/api/agent`, { ...formData, orgId: orgId, _id:params.agentId })
      if (resp.status === 200) {
        toast({
          title: "Success",
          description: resp.data.msg
        })
      } else {
        toast({
          title: "Error",
          description: resp.data.msg,
          variant:"destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Server Error",
        description: "Server error in creating agent",
        variant:"destructive"
      })
    } finally {
      setLoading(false)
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
          <h1 className="text-2xl font-bold ">Update Agent</h1>
        </div>
        <div className="grid w-full grid-cols-3 gap-4 p-5">
          <div className="col-span-1">
            <Label>Agent Name</Label>
            <Input value={formData.name} onChange={handleInputChange} name="name" type="text" placeholder="Agent Name" />
          </div>
          <div className="col-span-1">
            <Label>Agent Email</Label>
            <Input value={formData.email} onChange={handleInputChange} name="email" type="email" placeholder="Email" />
          </div>
          <div className="col-span-1">
            <Label>Agent Phone</Label>
            <Input value={formData.phone} onChange={handleInputChange} name="phone" type="tel" placeholder="Phone" />
          </div>
          <div className="col-span-1">
            <Label>Agent State</Label>
            <Input value={formData.state} onChange={handleInputChange} name="state" type="text" placeholder="State" />
          </div>
          <div className="col-span-1">
            <Label>Agent District</Label>
            <Input value={formData.district} onChange={handleInputChange} name="district" type="text" placeholder="District" />
          </div>
          <div className="col-span-1">
            <Label>Agent Address</Label>
            <Input value={formData.address} onChange={handleInputChange} name="address" type="text" placeholder="Agent Address" />
          </div>
          <div className="col-span-3">
            <Label>Buyers List</Label>
            <MultipleSelector
                onChange={(value) => {
                    handleBuyerChange(value);
                }}
                placeholder="Search buyers"
                options={buyerSearchOption}
                // @ts-ignore
                value={buyerSearchOption.filter((option) => formData.buyerIds.includes(option.value))}
                emptyIndicator={
                    <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">No buyers found</p>
                }
                />
          </div>
          <div className="col-span-3 flex items-end justify-end">
            {loading ? (
              <Button className="w-20" disabled={loading}>
                <Loader className="animate animate-spin" /> Updating..
              </Button>
            ) : (
              <Button className="w-20" onClick={handleSubmitForm}>
                Update
              </Button>
            )}
          </div>
        </div>
      </>
    )
  }
}
