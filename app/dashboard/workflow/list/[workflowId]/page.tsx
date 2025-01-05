"use client"

import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { useEffect, useState } from "react"

export default function Page ({params}:{params:{workflowId: string}}){

    const [pageLoading, setPageLoading] = useState(true)
    const [workflowData, setWorkflowData] = useState()
    const {toast} = useToast()
    useEffect(()=>{
        const getWorkflow = async ()=>{
            try {
                const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/workflow`, {
                    params:{
                        orgId:"6748b23a924072f609f97197",
                        workflowId: params.workflowId
                    }
                })
                if(resp.status === 200){
                    setWorkflowData(resp.data.one_workflow)
                } else{
                    toast({
                        title:"Error",
                        description: "Workflow status code error",
                        variant:"destructive"
                    })
                }
            } catch (error:any) {
                toast({
                    title:"Error",
                    description:error.msg,
                    variant:"destructive"
                })
            } finally {
                setPageLoading(false)
            }
        }
        getWorkflow()
    },[])
    return (
        <>
        </>
    )
}