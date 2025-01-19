import connectDB from "@/db/connection";
import { Organization } from "@/db/schema/OrganizationSchema";

export default async function UpdateStorage(orgId:string, fizeSizeInByte: number){
    const status = {
        error:"",
        success:""
    }
    try {
        await connectDB()
        // @ts-ignore
        const orgData = await Organization.findById({_id:orgId})
        
        if(fizeSizeInByte + orgData.usedStorage > orgData.totalStorage){
            status.error = "Can't Upload File, Storage Gets Full"
        }else {
            // @ts-ignore
            await Organization.findByIdAndUpdate({_id:orgId}, {usedStorage: fizeSizeInByte + orgData.usedStorage})
            status.success = "Storage Updated Success"
        }
        console.log("storage updated")
    } catch (error:any) {
        status.error = error.message
    } finally {
        return status
    }
}