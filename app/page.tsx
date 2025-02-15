"use client"
import Hero from "@/components/landing/hero"
import { PricingSection } from "@/components/landing/pricing-section"
import { cn } from "@/lib/utils"
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Spotlight } from "@/components/ui/spotlight"
import { Check, File, Keyboard, LucideIcon } from "lucide-react"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { InteractiveGridPattern } from "@/components/ui/interactive-grid-pattern"
import { Button } from "@/components/ui/button"
import { SparklesText } from "@/components/ui/sparkles-text"
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button"
import { Calendar, Mail, PieChart, Shield, Sparkles, UserCheck, Send } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { VelocityScroll } from "@/components/ui/scroll-based-velocity"
import logo from "../assets/logo.svg"
import icon_logo from "@/assets/icon_logo.png"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const items = [
  {
    title: "AI Powered Design Generation",
    description: "Leverage AI to instantly create modern, customized carpet designs with precision.",
    icon: <Sparkles className="h-16 w-16 text-neutral-500" />,
  },
  {
    title: "Automatic Email Sending & Scheduling",
    description: "Automate your email campaigns and schedules, saving you time and effort.",
    icon: <Mail className="h-16 w-16 text-neutral-500" />,
  },
  {
    title: "Automated Follow-up to Buyers",
    description: "Ensure consistent communication with automated follow-up reminders and emails.",
    icon: <Send className="h-16 w-16 text-neutral-500" />,
  },
  {
    title: "Email Analytics to track buyers",
    description:
      "Track buyer engagement with detailed email analytics. Gain actionable insights on opens, clicks, and responses.",
    icon: <PieChart className="h-16 w-16 text-neutral-500" />,
  },
  {
    title: "Send Invitations in One Click",
    description: "Quickly create and send event invitations with just a click.",
    icon: <UserCheck className="h-16 w-16 text-neutral-500" />,
  },
  {
    title: "Zero Fear of Losing Your Data",
    description: "Keep your data safe and accessible at all times with robust backup systems.",
    icon: <Shield className="h-16 w-16 text-neutral-500" />,
  },
  {
    title: "Generate Reports as per Buyers & Designs",
    description: "Easily generate tailored reports for buyers and designs with advanced filters.",
    icon: <Calendar className="h-16 w-16 text-neutral-500" />,
  },
]

export default function Web() {
  const router = useRouter()
  const handleOpenCal = () => {
    router.push("https://cal.com/prudy-ai/30min")
  }
  return (
    <>
      <ScrollProgress />
      <div className="bg-secondary/60">
        <header className="font-md bg-primary-foreground text-black">
          <div className="container mx-auto flex flex-col flex-wrap justify-between items-center p-5 md:flex-row">
            <a href="/" className="title-font mb-4 flex items-center font-medium text-gray-900 md:mb-0">
              <Image width={50} height={50} src={icon_logo} alt="LOGO" />
              <h2 className="text-3xl font-semibold ml-2">Prudy.ai</h2>
            </a>
            <div className="flex justify-end items-center gap-2 font-semibold">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <Link href="/terms-of-service">Terms of Service</Link>
            </div>
          </div>
        </header>
        <Hero />
        <VelocityScroll numRows={1}>
          <span className="text-emerald-300">Automation.</span> <span className="text-violet-300">AI.</span>{" "}
          <span className="text-lime-300">Design.</span> <span className="text-cyan-300">Workflow.</span>{" "}
          <span className="text-orange-300">Email Analytics.</span>
        </VelocityScroll>
        <div className="p-10">
          <h2 className="mb-6 text-center text-5xl font-bold">Features</h2>
          <p className="mb-10 text-center text-lg">
            Say goodbye to manual processes and inefficiencies. Our solution simplifies design creation,
            <br /> email management, follow-ups, and analytics, all in one platform.
          </p>
          <BentoGrid className="mx-auto max-w-5xl">
            {items.map((item, i) => (
              <BentoGridItem
                key={i}
                title={item.title}
                description={item.description}
                // header={item.header}
                icon={item.icon}
                className={i === 3 || i === 6 ? "md:col-span-2" : ""}
              />
            ))}
          </BentoGrid>
        </div>
        <div className="mt-10">
          <h2 className="text-center text-5xl">
            Designs <strong>Generated</strong> by Prudy.ai
          </h2>
          <p className="mt-4 text-center">
            Prudy.ai's AI revolutionizes carpet design, generating unique, market-ready patterns by analyzing trends and
            color palettes. <br /> Empowering designers with innovative, commercially viable creations in seconds.
          </p>
          <div className="grid grid-cols-1 gap-3 p-6 md:grid-cols-3">
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641890/image_1_tdg6sw.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641900/Screenshot_2025-01-23_at_19-41-14_Grok___X_cegx0g.png`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641895/image_2_fh2mxu.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641887/image_3_uw3v2e.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641882/image_4_xdr4nm.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641865/1882020468355375104_nzpsxg.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641863/1882426404978970624_b3uhve.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641903/image_ptbfdy.jpg`}
              alt="carpet_design_1"
            />
            <Image
              className="col-span-1 rounded-lg"
              width={500}
              height={500}
              src={`https://res.cloudinary.com/dmqr8vdej/image/upload/v1737641797/image_5_uhrgs2.jpg`}
              alt="carpet_design_1"
            />
          </div>
        </div>
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 text-center text-4xl font-bold">
              Before & After PrudyAI
            </h2>

            <Card className="mb-12">
              <CardHeader>
                <CardTitle className="text-3xl">Traditional Process vs. PrudyAI</CardTitle>
                <CardDescription className="text-lg">
                  A direct comparison of how carpet manufacturers work now versus how they can work after adopting
                  PrudyAI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table className="text-base">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Aspect</TableHead>
                      <TableHead>Current Scenario (Without PrudyAI)</TableHead>
                      <TableHead>After Using PrudyAI</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Design Uniqueness</TableCell>
                      <TableCell>Repeated, similar-looking designs due to limited ideas</TableCell>
                      <TableCell>Fresh, AI-generated unique patterns tailored to your brand</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Time to Find Inspiration</TableCell>
                      <TableCell>Hours of scrolling Google, catalogs, and old designs</TableCell>
                      <TableCell>AI generates new designs instantly, no need to search</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Design Creation Time</TableCell>
                      <TableCell>3-5 hours per design, often involving a designer</TableCell>
                      <TableCell>10-15 minutes per design with AI</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>International Standards</TableCell>
                      <TableCell>Designs may lack global appeal and modern trends</TableCell>
                      <TableCell>AI learns from global trends, creating high-standard designs</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Brochure (PPT) Creation</TableCell>
                      <TableCell>Manually creating PPTs, PDFs, adding details, and formatting</TableCell>
                      <TableCell>Auto-generated professional brochures in seconds</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Buyer Outreach</TableCell>
                      <TableCell>Manually sending emails and WhatsApp messages</TableCell>
                      <TableCell>Automated email sending, tracking, and follow-ups</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Lead Conversion</TableCell>
                      <TableCell>Slow response times lead to lost buyers</TableCell>
                      <TableCell>Smart follow-ups increase response rates and conversions</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Revenue Potential</TableCell>
                      <TableCell>Limited due to slow process and missed buyers</TableCell>
                      <TableCell>2X-3X revenue growth with faster, smarter operations</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Business Impact: How PrudyAI Increases Revenue & Efficiency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-8 md:grid-cols-2">
                  <div>
                    <h3 className="mb-4 text-xl font-semibold text-red-600">🔴 Before PrudyAI:</h3>
                    <ul className="list-disc space-y-2 pl-5">
                      <li>3-5 hours per design → Wasted time & effort</li>
                      <li>Repetitive designs → Less buyer interest</li>
                      <li>Slow buyer communication → Lost leads & lower conversions</li>
                      <li>Missed international trends → Losing out on high-value markets</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-4 text-xl font-semibold text-green-600">🟢 After PrudyAI:</h3>
                    <ul className="list-disc space-y-2 pl-5">
                      <li>10X faster design creation → Save time & focus on selling</li>
                      <li>Unique AI-powered designs → Stand out in the market</li>
                      <li>Automated follow-ups → Higher buyer engagement</li>
                      <li>Professional brochures in seconds → Instant sharing, more conversions</li>
                      <li>2X-3X revenue growth → More sales, less manual work</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
        <PricingSection />
        <section className="grid grid-cols-1 gap-4 px-8 md:grid-cols-2">
          <Card className="w-full max-w-2xl p-6">
            <CardHeader className="flex-row items-start justify-between space-y-0 p-0">
              <h2 className="text-2xl md:text-3xl">
                Basic{" "}
                <Badge variant="secondary" className="bg-[#ffd772] text-lg font-bold text-black hover:bg-[#ffd772]">
                  40 % Off
                </Badge>
              </h2>
              <div className="text-right">
                <div className="">
                  <del className="text-2xl font-bold text-red-500">₹ 50,000</del>
                  <p className="text-4xl font-bold text-[#8ab312]">₹ 30,000</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="mt-6 p-0">
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>
                    Create <strong>200 Designs</strong>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>12 Months Validity</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>High Resolution Designs</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>Commercial Usage Designs</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>Design History</span>
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="col-span-1 w-full max-w-2xl p-6">
            <CardHeader className="col-span-1 flex-row items-start justify-between space-y-0 p-0">
              <h2 className="text-2xl md:text-3xl">
                Professional{" "}
                <Badge variant="secondary" className="bg-[#ffd772] text-lg font-bold text-black hover:bg-[#ffd772]">
                  40 % Off
                </Badge>
              </h2>
              <div className="text-right">
                <div className="">
                  <del className="text-2xl font-bold text-red-500">₹ 75,000</del>
                  <p className="text-4xl font-bold text-[#8ab312]">₹ 45,000</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="mt-6 p-0">
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>
                    Create <strong>300 Designs</strong>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>12 Months Validity</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>High Resolution Designs</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>Commercial Usage Designs</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab312]">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span>Design History</span>
                </li>
              </ul>
              <div className="mt-6 flex justify-end">
                <Badge variant="secondary" className="bg-[#ffd772] font-medium text-black hover:bg-[#ffd772]">
                  Most Popular
                </Badge>
              </div>
            </CardContent>
          </Card>
        </section>
        <section className="flex w-full justify-center py-16">
          <div className="container">
            <div className="flex w-full flex-col gap-16 overflow-hidden rounded-lg border bg-primary-foreground p-8 md:rounded-xl lg:flex-row lg:items-center lg:p-16">
              <div className="flex-1">
                <h3 className="mb-3 flex items-end justify-start gap-3 text-2xl font-semibold text-black md:mb-4 md:text-4xl lg:mb-6">
                  <SparklesText text="Revolutionize" /> Your Workflow Today
                </h3>
                <p className="font-semibold text-primary lg:text-lg">
                  Empower your team with cutting-edge automation tools for design, communication, and analytics.
                  Simplify your processes, boost efficiency, and focus on growing your business effortlessly.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <InteractiveHoverButton onClick={handleOpenCal}>Schedule Demo</InteractiveHoverButton>
              </div>
            </div>
          </div>
        </section>

        <section className="relative flex w-full flex-col items-center justify-center gap-10 py-24">
          <InteractiveGridPattern />
          <div>
            <h2 className="text-center text-5xl font-bold">Testimonials</h2>
          </div>
          <div className="container">
            <div className="flex flex-col items-center text-center">
              <p className="mb-16 max-w-4xl px-8 font-medium lg:text-3xl">
                &ldquo;I absolutely love how Prudy.ai saves me both time and money. It effortlessly creates design
                brochures, sends them to buyers, handles follow-ups, and even tracks email activity. Truly
                impressive!&rdquo;
              </p>
              <div className="flex items-center gap-2 md:gap-4">
                <Avatar className="size-12 md:size-16">
                  <AvatarImage src="https://shadcnblocks.com/images/block/avatar-1.webp" />
                  <AvatarFallback>Nayar Carpets</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className="text-sm font-medium md:text-base">Nayar Carpets</p>
                  <p className="text-sm text-muted-foreground md:text-base">Founder</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <footer className="bg-primary-foreground font-bold">
          <div className="container mx-auto flex flex-col items-center justify-between px-5 py-5 sm:flex-row">
            <a
              href="/"
              className="title-font flex items-center justify-center font-medium text-foreground md:justify-start"
            >
              <div className="flex justify-start items-center">
                <Image width={50} height={50} src={icon_logo} alt="LOGO" />
                <h2 className="text-3xl text-black font-semibold ml-2">Prudy.ai</h2>
              </div>
              <span className="ml-3 text-black">&copy; Copyright - All rights reserved</span>
            </a>
            <p className="text-black">help@prudyai.com</p>
          </div>
        </footer>
      </div>
    </>
  )
}
