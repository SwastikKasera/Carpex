"use client"
import axios from "axios"
import { useEffect, useState } from "react"

export default function Page (){

    const [buyerData, setBuyerData] = useState([{
        buyerEmail: [""],
        buyerId: "",
        agentId: "",
        agentEmail: [""]
    }])
    const [followUp, setFollowUp] = useState([{
        type: "",
        emailTemplateId: "",
        timeStamp: ""
    }])
    const [designs, setDesigns] = useState([{
        designId: "",
        designPrice: 0,
        designPriceCurrency: "",
        designUnit: ""
    }])
    const [workflowData, setWorkflowData] = useState({
        orgId: "",
        name: "",
        buyerData: buyerData,
        designData: designs,
        pdfTemplateId: "",
        addAgentInCc: false,
        sendDirectToAgent: false,
        directAgentEmailData: {
            subject: "",
            body: ""
        },
        scheduleDate: "",
        scheduleTime: "",
        emailTemplateId: "",
        followUp: [],
        wantFollowUp: false,
    })
    useEffect(()=>{
        const getAllData = async () => {
            const agentData = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/agent/all`, {
                params:{
                    orgId: "6748b23a924072f609f97197"
                }
            })
            const buyerData = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/buyer/all`, {
                params:{
                    orgId: "6748b23a924072f609f97197"
                }
            })
            const emailTemplateData = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
                params:{
                    orgId: "6748b23a924072f609f97197"
                }
            })
            const designData = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/email-template/all`, {
                params:{
                    orgId: "6748b23a924072f609f97197"
                }
            })
        }
    },[])
    return (
        <>
        <div className="p-5 pb-0">
          <h1 className=" text-2xl font-bold">Create Workflow</h1>
        </div>
        </>
    )
}