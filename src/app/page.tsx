// app/page.tsx
'use client'
import { FeaturesSectionDemo } from "@/components/FeaturesSectionDemo";
import { BackgroundLines } from "@/components/ui/background-lines";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import Hero3D from "@/components/sections/Hero3D";
import { HeroScrollInto } from "@/components/ui/hero-scroll-into";
import { Scroll3DSection, Scroll3DProgressAndOrbs } from "@/components/ui/scroll-3d-section";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { TimelineSection } from "@/components/ui/timeline";
import { FloatingDock } from "@/components/ui/floating-dock";
import SkillsSection from "@/components/skills-section";

import { getItems } from "@/constants/hoverEffectData";
import { getTestimonials } from "@/constants/testimonialsData";

import ServicesSection from "@/components/sections/ServicesSection";
import TechStackSection from "@/components/sections/TechStackSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import CaseStudiesSection from "@/components/sections/CaseStudiesSection";
import ProcessSection from "@/components/sections/ProcessSection";
import StatisticsSection from "@/components/sections/StatisticsSection";
import ContactFormSection from "@/components/sections/ContactFormSection";
import { links } from "@/constants/links";
import Header from "@/components/Header";

import { useTranslation } from "react-i18next";

export default function Home() {
  const { t , i18n } = useTranslation();
  const items = getItems(t);
  const testimonials = getTestimonials(t)
  return (
    <main className="w-full min-h-screen bg-white dark:bg-black transition-colors duration-300">
      <Header />
      <Scroll3DProgressAndOrbs />

      <div className="bg-white dark:bg-slate-900 transition-colors duration-300 relative">
        {/* Hero Section — pinned "scroll into" intro. The animated lines are
            passed as the background slot so they stay inside the pinned stage
            and get the slower background parallax + fade. */}
        <section className="relative z-10" id="home">
          <HeroScrollInto
            background={
              <BackgroundLines className="bg-transparent h-full w-full md:h-full">
                <></>
              </BackgroundLines>
            }
          >
            <Hero3D />
          </HeroScrollInto>
        </section>

        <div className="container mx-auto relative z-10">
          {/* About Section */}
          <Scroll3DSection id="about" className="relative" tiltAngle={6}>
            <HoverEffect 
              items={items}
              className="w-full"
            />
          </Scroll3DSection>

          {/* Services Section (Original) */}
          <Scroll3DSection className="mt-[80px] relative" id="services" tiltAngle={7}>
            <FeaturesSectionDemo key={i18n.language} />
          </Scroll3DSection>

          {/* Additional Services Section */}
          <Scroll3DSection id="services-detailed" className="relative" tiltAngle={8}>
            <ServicesSection key={i18n.language}/>
          </Scroll3DSection>

          {/* Technology Stack Section */}
          <Scroll3DSection id="tech-stack" className="relative" tiltAngle={8}>
            <TechStackSection key={i18n.language}/>
          </Scroll3DSection>

          {/* Work Experience Section */}
          <Scroll3DSection id="experience" className="relative" tiltAngle={5}>
            <ExperienceSection key={i18n.language}/>
          </Scroll3DSection>

          {/* Case Studies Section */}
          <Scroll3DSection id="case-studies" className="relative" tiltAngle={6}>
            <CaseStudiesSection key={i18n.language}/>
          </Scroll3DSection>

          {/* Timeline Section */}
          <Scroll3DSection id="timeline" tiltAngle={5}>
            <TimelineSection key={i18n.language}/>
          </Scroll3DSection>

          {/* Work Process Section */}
          <Scroll3DSection id="process" className="relative" tiltAngle={8}>
            <ProcessSection key={i18n.language}/>
          </Scroll3DSection>

          {/* Statistics Section */}
          <Scroll3DSection id="statistics" className="relative" tiltAngle={8}>
            <StatisticsSection />
          </Scroll3DSection>

          {/* Testimonials Section */}
          <Scroll3DSection id="testimonials" className="rounded-md flex flex-col antialiased items-center justify-center relative overflow-hidden" tiltAngle={6}>
            <InfiniteMovingCards
              items={testimonials}
              direction="left"
              speed="fast"
              key={i18n.language}
            />
          </Scroll3DSection>

          {/* Skills Section */}
          <Scroll3DSection id="skills" className="relative flex flex-col overflow-hidden" tiltAngle={6}>
            <SkillsSection/>
          </Scroll3DSection>

          {/* Contact Form Section */}
          <Scroll3DSection id="contact" className="relative" tiltAngle={7}>
            <ContactFormSection/>
          </Scroll3DSection>

          {/* Social Links */}
          <section id="links" className="relative flex items-center justify-center h-[15rem] w-full">
            <FloatingDock
              mobileClassName="translate-y-20" // only for demo, remove for production
              items={links}
            />
          </section>
        </div>
      </div>
    </main>
  );
}