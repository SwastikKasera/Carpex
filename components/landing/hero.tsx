import { Star } from "lucide-react"
import React from "react"

import { Avatar, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { InteractiveHoverButton } from "../ui/interactive-hover-button"
import { AnimatedGradientText } from "../ui/animated-gradient-text"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { AuroraText } from "../ui/aurora-text"
import hero_img from "@/assets/hero_img.png"
import { Spotlight } from "../ui/spotlight"
import Image from "next/image"
import { TextAnimate } from "../ui/text-animate"

const Hero = () => {
  return (
    <>
    <section className="pb-32 pt-20 z-10">
      <div className="w-full text-center">
        <div className="mx-auto flex max-w-screen-lg flex-col gap-6">
          <AnimatedGradientText>
            🎉 <hr className="mx-2 h-4 w-px shrink-0 bg-gray-300" />{" "}
            <span
              className={cn(
                `inline animate-gradient bg-gradient-to-r from-[#ffaa40] via-[#9c40ff] to-[#ffaa40] bg-[length:var(--bg-size)_100%] bg-clip-text text-transparent`
              )}
            >
              Introducing Prudy.ai
            </span>
            <ChevronRight className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
          </AnimatedGradientText>
          <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="white" />
            <h1 className="text-3xl font-extrabold lg:text-6xl">
              Workflow <AuroraText>Automation</AuroraText> for Carpet Companies
            </h1>
          <p className="text-balance text-white lg:text-lg">
            Are you tired of manually keeping track of designs, emails, and follow-ups? Do you struggle to create
            personalized pitches and presentations for your clients?
          </p>
        </div>
        <InteractiveHoverButton className="bg-white text-primary border-white mt-4">Schedule Demo</InteractiveHoverButton>
        <div className="p-5 w-full flex justify-center">
          <Image className="rounded-xl border border-neutral-400" src={hero_img} alt="Hero_img" />
        </div>
      </div>
    </section>
    </>
  )
}

export default Hero
