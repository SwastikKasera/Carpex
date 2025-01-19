import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "./ui/button"

interface EmailTemplateProps {
  emailTemplates: any
  emailTemplateData: {
    tempName: string
    templateId: string
  }
  setEmailTemplateData: any
  btnName: string
}
export default function EmailTemplateDialog({
  emailTemplates,
  emailTemplateData,
  setEmailTemplateData,
  btnName,
}: EmailTemplateProps) {
  return (
    <>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            {emailTemplateData.templateId !== "" ? `${emailTemplateData.tempName}` : `${btnName}`}
          </Button>
        </DialogTrigger>
        <DialogContent className="h-4/5 min-w-[1000px]">
          <DialogHeader>
            <DialogTitle>Select Template</DialogTitle>
            <DialogDescription>Choose one template which you want to use for this invitation.</DialogDescription>
          </DialogHeader>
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
        </DialogContent>
      </Dialog>
    </>
  )
}
