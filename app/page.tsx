"use client"
import Hero from "@/components/landing/hero"
import { PricingSection } from "@/components/landing/pricing-section"
import { cn } from "@/lib/utils"
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid"
import { BellIcon, CalendarIcon, FileTextIcon, GlobeIcon, InputIcon } from "@radix-ui/react-icons"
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
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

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
          <div className="container mx-auto flex flex-col flex-wrap items-center p-5 md:flex-row">
            <a href="/" className="title-font mb-4 flex items-center font-medium text-gray-900 md:mb-0">
              <Image width={150} height={50} src={logo} alt="LOGO" />
            </a>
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
        <PricingSection />
        <section className="grid md:grid-cols-2 grid-cols-1 gap-4 px-8">
          <Card className="w-full max-w-2xl p-6">
            <CardHeader className="flex-row items-start justify-between space-y-0 p-0">
              <h2 className="font-serif md:text-3xl text-2xl">Basic</h2>
              <div className="text-right">
                <div className="text-4xl font-bold text-[#8ab312]">₹ 50,000</div>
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
                  <span>6 Months Validity</span>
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
              <h2 className="font-serif md:text-3xl text-2xl">Professional</h2>
              <div className="text-right">
                <div className="text-4xl font-bold text-[#8ab312]">₹ 75,000</div>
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
                  <span>6 Months Validity</span>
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
              <Image width={150} height={50} src={logo} alt="LOGO" />
              <span className="ml-3 text-black">&copy; Copyright - All rights reserved</span>
            </a>
            <p className="text-black">getprudyai@gmail.com</p>
          </div>
        </footer>
      </div>
    </>
  )
}
