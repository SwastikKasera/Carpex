"use client";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import axios from "axios";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import moment from "moment";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { useRouter } from "next/navigation";

function Page() {
  const {toast} = useToast()
  const [dateTime, setDateTime] = useState({
    date:"",
    time:""
  })
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const [emailTemplateData, setEmailTemplateData] = useState({
    tempName: "",
    templateId: "",
  });
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [selectedDateTime, setSelectedDateTime] = useState("");
  const [buyers, setBuyers] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState({});

  useEffect(() => {
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    const fetchData = async () => {
      const emailTemplates = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
        params: {
          orgId,
          type: "invitation",
        },
      });
      setEmailTemplates(emailTemplates.data.emailTemplates);

      const buyers = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
        params: {
          orgId,
        },
      });
      setBuyers(buyers.data.buyers);
    };
    fetchData();
  }, []);

  const toggleEmailSelection = (buyerId: string, email: string) => {
    setSelectedEmails((prev) => {
      // @ts-ignore
      const buyerEmails = prev[buyerId] || [];
      if (buyerEmails.includes(email)) {
        // Remove email if already selected
        return {
          ...prev,
          [buyerId]: buyerEmails.filter((e: string) => e !== email),
        };
      } else {
        // Add email to the selection
        return {
          ...prev,
          [buyerId]: [...buyerEmails, email],
        };
      }
    });
  };

  const handleSubmit = async () => {
    const invitationName = document.querySelector<HTMLInputElement>('input[name="invitationName"]')?.value;

    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    console.log("asdasdas", selectedDateTime)
    // @ts-ignore
    const date = new Date(selectedDateTime);
    // Format date as YYYY-MM-DD
    const scheduleDate = date.toISOString().split('T')[0];
    // Format time as HH:mm:ss
    const scheduleTime = date.toTimeString().split(' ')[0];
    // console.log("asdasdas", scheduleDateX, scheduleTimeX)

    if (!invitationName || !emailTemplateData.templateId) {
      toast({
        title: "Error",
        description: "Please fill in all the required fields.",
        variant: "destructive"
      })
      return;
    }

    // Prepare the invitationList
    const invitationList = Object.entries(selectedEmails).map(([buyerId, buyerEmails]) => ({
      buyerId,
      // @ts-ignore
      buyerEmail: buyerEmails, // Selected emails for each buyer
    }));

    if (invitationList.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one buyer email.",
        variant: "destructive"
      })
      return;
    }

    // Create the payload
    const payload = {
      invitationName,
      invitationEmailTemplateId: emailTemplateData.templateId,
      invitationList,
      scheduleDate,
      scheduleTime,
      timestamp:selectedDateTime,
      orgId,
    };

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/invitation`, payload);
      toast({
        title: "Invitation Created",
        description: "Invitation created successfully!",
      })
      console.log("Response:", response.data);
    } catch (error:any) {
      console.error("Error:", error.response?.data || error.message);
      toast({
        title: "Error",
        description: error.response?.data.error || error.message,
        variant: "destructive"
      })
    }
  };

  const handleDateTimeChange = (formattedDateTime: { date: string; time: string }) => {
    const { date, time } = formattedDateTime;
  
    // Combine date and time into a single string
    const localDateTime = `${date} ${time}`;
    console.log("localDateTime", localDateTime)
    const format = "DD-MM-YYYY HH:mm";
    const utcDate = moment(localDateTime, format).utcOffset("+05:30").utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ");
  
    
    console.log("UTC Date-Time:", utcDate);
  
    // Do something with the UTC date-time
    setSelectedDateTime(utcDate);
  };
  return (
    <>
      <div className="p-5 pb-0">
        <h1 className="text-2xl font-bold">Create New Invitation</h1>
      </div>
      <div className="grid w-full grid-cols-3 gap-4 p-5">
        <div className="col-span-1">
          <Label>Invitation Name</Label>
          <Input type="text" name="invitationName" placeholder="Invitation Name" />
        </div>
        <div className="col-span-1">
          <Label>Select Email Template</Label>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                {emailTemplateData.templateId !== "" ? `${emailTemplateData.tempName}` : "Select Email Template"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Select Template</DialogTitle>
                <DialogDescription>Choose one template which you want to use for this invitation.</DialogDescription>
              </DialogHeader>
              <div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Template Name</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {emailTemplates.map((template: any) => (
                      <TableRow key={template._id}>
                        <TableCell>{template.name}</TableCell>
                        <TableCell>{template.subject}</TableCell>
                        <TableCell className="text-right">
                          <DialogTrigger>
                            <Button
                              variant="secondary"
                              onClick={() => setEmailTemplateData({ templateId: template._id, tempName: template.name })}
                            >
                              Select
                            </Button>
                          </DialogTrigger>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <div className="col-span-1">
          <Label>Schedule Date/Time</Label>
          <DateTimePicker onDateTimeChange={handleDateTimeChange} />
        </div>
      </div>
      <div className="px-5">
        <Label>Select Buyers</Label>
        <ScrollArea className="h-72">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead>Emails</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {buyers.map((buyer: any) => (
                <TableRow key={buyer._id}>
                  <TableCell>{buyer.companyName}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-2">
                      {buyer.email.map((email: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Checkbox
                            // @ts-ignore
                            checked={selectedEmails[buyer._id]?.includes(email) || false}
                            onCheckedChange={() => toggleEmailSelection(buyer._id, email)}
                          />
                          <span>{email}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
      <div className="p-5">
        <Button onClick={handleSubmit}>Submit</Button>
      </div>
    </>
  );
}

export default Page;