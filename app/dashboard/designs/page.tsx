"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { InfoIcon, Loader } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function Page() {
  const { toast } = useToast()
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const [formData, setFormData] = useState({
    orgId,
    designNo: "",
    quality: "",
    groundcolor: "",
    bordercolor: "",
    carpetshape: "",
    carpetsize: {
      width: 0,
      height: 0,
    },
    woolenyarn: "",
    cottonyarn: "",
    carpetPic: null,
    carpetZoomPic: null,
  })

  const [errors, setErrors] = useState({
    designNo: false,
    carpetshape: false,
  });
  const [loading, setLoading] = useState(false)
  const handleInputChange = (e: any) => {
    const { name, value, type, files } = e.target

    if (type === "file") {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }))
    } else if (name === "width" || name === "height") {
      setFormData((prev) => ({
        ...prev,
        carpetsize: {
          ...prev.carpetsize,
          [name]: Number(value),
        },
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const handleTypeChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      carpetshape: value,
    }))
  }

  const handleDesignSubmit = async (e: any) => {
    e.preventDefault()
    setLoading(true)
    const submitData = new FormData()

    Object.keys(formData).forEach((key) => {
      if (key === "carpetsize") {
        submitData.append("width", formData.carpetsize.width.toString())
        submitData.append("height", formData.carpetsize.height.toString())
      } else {
        // @ts-ignore
        submitData.append(key, formData[key])
      }
    })

    setErrors({ designNo: false, carpetshape: false });

    let hasError = false;
    if (/[\./]/.test(formData.designNo)) {
      setErrors((prev) => ({ ...prev, designNo: true }));
      hasError = true;
    }
    if (
      (formData.carpetsize.width === formData.carpetsize.height && formData.carpetshape === "rectangle") ||
      (formData.carpetshape !== "rectangle" && formData.carpetsize.width !== formData.carpetsize.height)
    ) {
      setErrors((prev) => ({ ...prev, carpetshape: true }));
      hasError = true;
    }
  
    if (hasError) return;

    try {
      const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/design`, submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      if(resp.status === 200){
        toast({
          title:resp.data.msg,
        })
      }
    } catch (error: any) {
      toast({
        title: error.msg,
        variant:"destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="p-5 pb-0">
        <h1 className="text-2xl font-bold">Create New Design</h1>
      </div>
      <div className="grid w-full grid-cols-4 gap-4 p-5">
        <div className="col-span-1">
          <Label className={`flex mb-2 justify-start items-center gap-5 ${errors.carpetshape ? "text-red-500" : ""}`}>
            Design Name
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon size={14}/>
              </TooltipTrigger>
              <TooltipContent>
                <p>Design name cannot contain dots (.) and slashes (/)</p>
              </TooltipContent>
            </Tooltip>
          </Label>
          <Input className={errors.designNo ? "border-red-500" : ""} onChange={handleInputChange} name="designNo" type="text" placeholder="Design Name" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Quality</Label>
          <Input onChange={handleInputChange} name="quality" type="text" placeholder="Quality" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Width</Label>
          <Input onChange={handleInputChange} name="width" type="number" placeholder="Width" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Length</Label>
          <Input onChange={handleInputChange} name="height" type="number" placeholder="Length" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Ground Color</Label>
          <Input onChange={handleInputChange} name="groundcolor" type="text" placeholder="Ground Color" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Border Color</Label>
          <Input onChange={handleInputChange} name="bordercolor" type="text" placeholder="Border Color" />
        </div>
        <div className="col-span-1">
          <Label className={`flex mb-2 justify-start items-center gap-5 ${errors.carpetshape ? "text-red-500" : ""}`}>
            Carpet Shape
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon size={14}/>
              </TooltipTrigger>
              <TooltipContent>
                <p>Width and Height must be same for <b>round</b> and <b>square</b> shape</p>
              </TooltipContent>
            </Tooltip>
          </Label>
          <Select onValueChange={handleTypeChange} value={formData.carpetshape}>
            <SelectTrigger className={errors.carpetshape ? "border-red-500" : ""}>
              <SelectValue placeholder="Select Carpet Shape" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="round">Round</SelectItem>
              <SelectItem value="square">Square</SelectItem>
              <SelectItem value="rectangle">Rectangle</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Woolen Yarn</Label>
          <Input onChange={handleInputChange} name="woolenyarn" type="text" placeholder="% of Woolen Yarn" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Cotton Yarn</Label>
          <Input onChange={handleInputChange} name="cottonyarn" type="text" placeholder="% of Cotton Yarn" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Carpet Image</Label>
          <Input onChange={handleInputChange} name="carpetPic" type="file" accept="image/*" />
        </div>
        <div className="col-span-1">
          <Label className="flex mb-2">Carpet Zoomed Image</Label>
          <Input onChange={handleInputChange} name="carpetZoomPic" type="file" accept="image/*" />
        </div>
        <div className="col-span-1 flex justify-start items-end">
          <Button disabled={loading} className="w-full" onClick={handleDesignSubmit}>{loading && <Loader className="animate animate-spin"/>}{loading ? "Submitting" : "Submit"}</Button>
        </div>
      </div>
    </>
  )
}
