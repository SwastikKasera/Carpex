"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Loader } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "../ui/badge";
import { useRouter } from "next/navigation";

type Interval = "month" | "year";

export function toHumanPrice(price: number, decimals: number = 2) {
  return Number(price).toFixed(decimals);
}
const demoPrices = [
  {
    id: "price_1",
    name: "Essential",
    description: "A basic plan for startups and individual users",
    features: [
      "Create 250 AI Generated Design",
      "Email Analytics",
      "1 Click Brochure Creation",
      "Automated Followup",
      "Send Automated Invitation",
      "3 Brochure Styles",
      "Priority support",
      "Report Generation",
      "Gmail Integration",
      "25 GB Asset Storage",
    ],
    monthlyPrice: 4000,
    yearlyPrice: 48000,
    isMostPopular: false,
  },
  {
    id: "price_2",
    name: "Growth",
    description: "A premium plan for growing businesses",
    features: [
      "Create 400 AI Generated Design",
      "Email Analytics",
      "1 Click Brochure Creation",
      "Automated Followup",
      "Send Automated Invitation",
      "5 Brochure Styles",
      "Priority support",
      "Report Generation",
      "Gmail Integration",
      "50 GB Asset Storage",
      "1 Custom Brochure Style",
      "Manage Buyer Preference",
    ],
    monthlyPrice: 5500,
    yearlyPrice: 66000,
    isMostPopular: true,
  },
  {
    id: "price_5",
    name: "Enterprise",
    description:
      "An enterprise plan with advanced features for large organizations",
    features: [
      "Create 700 AI Generated Design",
      "Email Analytics",
      "1 Click Brochure Creation",
      "Automated Followup",
      "Send Automated Invitation",
      "15 Brochure Styles",
      "Priority support",
      "Report Generation",
      "Gmail Integration",
      "100 GB Asset Storage",
      "3 Custom Brochure Style",
      "Manage Buyer Preference",
    ],
    monthlyPrice: 7500,
    yearlyPrice: 90000,
    isMostPopular: false,
  },
];

export function PricingSection() {
  const [interval, setInterval] = useState<Interval>("month");
  const [isLoading, setIsLoading] = useState(false);
  const [id, setId] = useState<string | null>(null);
  const router = useRouter()
  const handleOpenCal = ()=>{
    router.push("https://cal.com/prudy-ai/30min")
  }

  return (
    <section id="pricing">
      <div className="mx-auto flex max-w-screen-xl flex-col gap-8 px-4 py-14 md:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <h4 className="text-5xl font-bold tracking-tight text-black dark:text-white">
            Pricing
          </h4>
        </div>

        <div className="flex w-full items-center justify-center space-x-2">
          <span>Month</span>
          <Switch
            id="interval"
            onCheckedChange={(checked) => {
              setInterval(checked ? "year" : "month");
            }}
          />
          <span>Annual</span>
          {/* <span className="inline-block whitespace-nowrap rounded-full bg-black px-2.5 py-1 text-[11px] font-semibold uppercase leading-5 tracking-wide text-white dark:bg-white dark:text-black">
            2 MONTHS FREE ✨
          </span> */}
        </div>

        <div className="mx-auto grid w-full flex-col justify-center gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {demoPrices.map((price, idx) => (
            <div
              key={price.id}
              className={cn(
                "relative bg-secondary/60 flex max-w-[400px] flex-col gap-8 overflow-hidden rounded-2xl border p-4 text-black dark:text-white",
                {
                  "border-2 border-[var(--color-one)] dark:border-[var(--color-one)]":
                    price.isMostPopular,
                },
              )}
            >
              <div className="flex items-center">
                <div className="ml-4">
                  <h2 className="text-lg font-semibold leading-7">
                    {price.name}
                  </h2>
                  <p className="h-12 text-sm leading-5 text-black/70 dark:text-white">
                    {price.description}
                  </p>
                  <Badge className="bg-foreground hover:bg-foreground/80 text-background">Billed Annually</Badge>
                  <Badge variant="secondary" className="bg-[#ffd772] ml-2 text-black hover:bg-[#ffd772]">
                  40 % Off
                </Badge>
                </div>
              </div>

              <motion.div
                key={`${price.id}-${interval}`}
                initial="initial"
                animate="animate"
                variants={{
                  initial: {
                    opacity: 0,
                    y: 12,
                  },
                  animate: {
                    opacity: 1,
                    y: 0,
                  },
                }}
                transition={{
                  duration: 0.4,
                  delay: 0.1 + idx * 0.05,
                  ease: [0.21, 0.47, 0.32, 0.98],
                }}
                className="flex flex-row gap-1"
              >
                <span className="text-4xl font-bold text-black dark:text-white">
                    &#8377;
                  {interval === "year"
                    ? toHumanPrice(price.yearlyPrice, 0)
                    : toHumanPrice(price.monthlyPrice, 0)}
                  <span className="text-xs"> /{interval}</span>
                </span>
              </motion.div>

              <Button
                className={cn(
                  "group relative w-full gap-2 overflow-hidden text-lg font-semibold tracking-tighter",
                  "transform-gpu ring-offset-current transition-all duration-300 ease-out hover:ring-2 hover:ring-primary hover:ring-offset-2",
                )}
                disabled={isLoading}
                onClick={handleOpenCal}
              >
                <span className="absolute right-0 -mt-12 h-32 w-8 translate-x-12 rotate-12 transform-gpu bg-white opacity-10 transition-all duration-1000 ease-out group-hover:-translate-x-96 dark:bg-black" />
                {(!isLoading || (isLoading && id !== price.id)) && (
                  <p>Book Free Demo</p>
                )}

                {isLoading && id === price.id && <p>Loading</p>}
                {isLoading && id === price.id && (
                  <Loader className="mr-2 size-4 animate-spin" />
                )}
              </Button>

              <hr className="m-0 h-px w-full border-none bg-gradient-to-r from-neutral-200/0 via-neutral-500/30 to-neutral-200/0" />
              {price.features && price.features.length > 0 && (
                <ul className="flex flex-col gap-2 font-normal">
                  {price.features.map((feature: any, idx: any) => (
                    <li
                      key={idx}
                      className="flex items-center gap-3 text-sm font-medium text-black dark:text-white"
                    >
                      <Check strokeWidth={3} />
                      <span className="flex text-base">{feature}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
