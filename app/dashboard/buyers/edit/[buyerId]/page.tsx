"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MultipleSelector from "@/components/ui/multiple-selector";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { ChevronLeft, Loader, Plus, Search, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";

export default function Page({params}:{params:{buyerId:string}}) {
  const [agentDetails, setAgentDetails] = useState([]);
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const [formData, setFormData] = useState({
    orgId,
    companyName: "",
    contactPerson:"",
    email: [],
    phone: "",
    country: "",
    address: "",
    agentIds: [],
  });
  const [newEmail, setNewEmail] = useState(""); // To track the new email input
  const [buyerSearchOption, setBuyerSearchOption] = useState([]);
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }

  const handleInputChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddEmail = () => {
    // @ts-ignore
    if (formData.email.includes(newEmail.trim())) {
      toast({
        title: "Email is already added",
      });
      return;
    }
    if (newEmail.trim() !== "") {
      setFormData({
        ...formData,
        // @ts-ignore
        email: [...formData.email, newEmail],
      });
      setNewEmail(""); // Clear the input field
    }
  };

  const handleRemoveEmail = (index: number) => {
    const updatedEmails = formData.email.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      email: updatedEmails,
    });
  };

  useEffect(() => {
    const fetchBuyers = async () => {
      try {
        setPageLoading(true);
        const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent/all`, {
          params: {
            orgId: formData.orgId,
          },
        });
        const buyer = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer`, {
            params: {
              orgId,
              buyerId:params.buyerId
            },
        });
        const {contactPerson, companyName, address, phone, country, agentIds, email} = buyer.data.buyer
        setFormData({
            address,
            agentIds,
            companyName,
            contactPerson,
            country,
            email,
            orgId,
            phone
        })
        if (resp.status === 200) {
          setAgentDetails(resp.data.agents);
          setBuyerSearchOption(
            resp.data.agents.map((agent: any) => {
              return {
                label: `${agent.name} - ${agent.email}`,
                value: `${agent._id}`,
              };
            })
          );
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
  }, []);

  const handleSubmitForm = async () => {
    try {
      setLoading(true);
      const resp = await axios.put(`${process.env.NEXT_PUBLIC_URL}/api/buyer`, { ...formData, orgId: orgId, _id:params.buyerId });
      toast({
        title: "Success",
        description:"Buyer updated successfully"
      });
    } catch (error:any) {
      toast({
        title: "Error",
        description:"Something went wrong while updating buyer",
        variant:"destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBuyerChange = (list: any) => {
    const agentIds = list.map((val: any) => val.value);
    setFormData({
      ...formData,
      agentIds,
    });
  };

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
          <h1 className="text-2xl font-bold ">Update Buyer Details</h1>
        </div>
        <div className="grid w-full grid-cols-3 gap-4 p-5">
          <div className="col-span-1">
            <Label>Company Name</Label>
            <Input value={formData.companyName} onChange={handleInputChange} name="companyName" type="text" placeholder="Company Name" />
          </div>
          <div className="col-span-1">
            <Label>Buyer Email</Label>
            <div className="flex gap-2">
              <Input
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                name="newEmail"
                type="email"
                placeholder="Enter email"
              />
              <Button type="button" className="px-3" onClick={handleAddEmail}>
                <Plus />
              </Button>
            </div>
            <div className="mt-2">
              {formData.email.map((email, index) => (
                <div className="mt-2 flex flex-wrap gap-2" key={index} onClick={() => handleRemoveEmail(index)}>
                  <Badge>{email} <Trash className="w-4 h-4 text-red-500" /></Badge>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-1">
            <Label>Buyer Phone</Label>
            <Input value={formData.phone} onChange={handleInputChange} name="phone" type="tel" placeholder="Phone" />
          </div>
          <div className="col-span-1">
            <Label>Buyer Country</Label>
            <Input value={formData.country} onChange={handleInputChange} name="country" type="text" placeholder="Country" />
          </div>
          <div className="col-span-1">
            <Label>Contact Person</Label>
            <Input value={formData.contactPerson} onChange={handleInputChange} name="contactPerson" type="text" placeholder="contact persom" />
          </div>
          <div className="col-span-1">
            <Label>Buyer Address</Label>
            <Input value={formData.address} onChange={handleInputChange} name="address" type="text" placeholder="Buyer Address" />
          </div>
          <div className="col-span-3">
            <Label>Agent List</Label>
            <MultipleSelector

              onChange={(value) => handleBuyerChange(value)}
              placeholder="Search agents"
            //   @ts-ignore
              value={buyerSearchOption.filter((option) => formData.agentIds.includes(option.value))}
              options={buyerSearchOption}
              emptyIndicator={
                <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                  No agent found
                </p>
              }
            />
          </div>
          <div className="flex justify-end items-end col-span-3">
            {loading ? (
              <Button className="w-20" disabled={loading}>
                <Loader /> Updating..
              </Button>
            ) : (
              <Button className="w-20" onClick={handleSubmitForm}>
                Update
              </Button>
            )}
          </div>
        </div>
      </>
    );
  }
}