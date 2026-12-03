"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import emailjs from "@emailjs/browser";
import {
  Download,
  ArrowDown,
  Sparkles,
  Layers,
  Cpu,
  Radio,
  Code2,
  FolderGit2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/context/LanguageContext";
import {
  HeroScrollLayer,
  useHeroScrollInto,
} from "@/components/ui/hero-scroll-into";

// Perspective floor grid, shared by the sharp and pre-blurred copies.
const GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.18) 1px, transparent 1px)",
  backgroundSize: "48px 48px",
  transform: "perspective(600px) rotateX(62deg) scale(1.6)",
  transformOrigin: "bottom center",
  maskImage: "linear-gradient(to top, black 20%, transparent 95%)",
  WebkitMaskImage: "linear-gradient(to top, black 20%, transparent 95%)",
};

export default function Hero3D() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const isRTL = language === "ar";
  const direction = isRTL ? "rtl" : "ltr";

  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: ownScroll } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });
  // Inside <HeroScrollInto> the stage is pinned (sticky), so measuring it
  // directly is unreliable. Use the provider's exit progress instead, which
  // only starts once the intro push-in has finished.
  const heroScrollCtx = useHeroScrollInto();
  const heroScroll = heroScrollCtx?.exitProgress ?? ownScroll;

  // Decorative grid "blur": cross-fade a sharp copy into a pre-blurred copy.
  // The blur is painted once, so only opacity animates (no per-frame filter).
  const introFallback = useMotionValue(0);
  const intro = heroScrollCtx?.progress ?? introFallback;
  const gridSharpOpacity = useTransform(intro, [0, 1], [1, 0]);
  const gridBlurOpacity = useTransform(intro, [0, 1], [0, 1]);

  // Kept gentle: a strong tilt on top of the intro push-in feels exaggerated
  // and makes the nested 3D layers re-rasterize soft on mobile.
  const scrollTiltX = useTransform(heroScroll, [0, 1], [0, -8]);
  const scrollStageY = useTransform(heroScroll, [0, 1], [0, 40]);
  const scrollStageScale = useTransform(heroScroll, [0, 1], [1, 0.95]);
  const scrollStageOpacity = useTransform(heroScroll, [0, 0.85, 1], [1, 0.85, 0.25]);

  // Mouse-driven 3D tilt values (-0.5 to 0.5)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 140, damping: 18, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [18, -18]);
  const glareX = useTransform(smoothX, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ["0%", "100%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleDownloadCV = async () => {
    try {
      await emailjs.send(
        "service_rxiv2xp",
        "template_ojbh4e4",
        {
          from_name: "Portfolio System",
          from_email: "system@portfolio.com",
          company: "Portfolio Website",
          subject: "Resume Download Alert!",
          message:
            "A user has just downloaded your CV (Abdullah_Alhasan_CV.pdf) from your portfolio website.",
          project_type: "System Alert",
          to_email: "abdallahalhasan2@gmail.com",
        },
        "vdCt1pWIL72qWQ-6t"
      );
    } catch (error) {
      console.error("Failed to send CV download notification:", error);
    }
  };

  const exploreLabel =
    language === "ar"
      ? "استكشف المشاريع"
      : language === "tr"
        ? "Projeleri İncele"
        : "Explore Projects";

  const badgeLabel =
    language === "ar"
      ? "مهندس برمجيات متكامل • أنظمة مؤسسية ومزادات حية"
      : language === "tr"
        ? "Full Stack Mühendisi • Kurumsal Sistemler"
        : "Full Stack Engineer • Enterprise & Real-Time Systems";

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      dir={direction}
      className="relative min-h-[100svh] h-full w-full overflow-hidden flex items-center pt-28 pb-16 px-4 md:px-8"
    >
      {/* 3D Perspective Grid Floor & Ambient Glows (slow background depth) */}
      <HeroScrollLayer
        depth="background"
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 start-1/4 w-[28rem] h-[28rem] rounded-full bg-blue-500/15 dark:bg-blue-600/15 blur-[110px]" />
        <div className="absolute bottom-0 end-1/4 w-[26rem] h-[26rem] rounded-full bg-purple-500/15 dark:bg-purple-600/15 blur-[110px]" />
        <div className="absolute inset-x-0 bottom-0 h-72 opacity-30 dark:opacity-20">
          {/* Sharp grid fades out while a pre-blurred copy fades in. */}
          <motion.div
            className="absolute inset-0"
            style={{ ...GRID_STYLE, opacity: gridSharpOpacity }}
          />
          <motion.div
            className="absolute inset-0 blur-[3px]"
            style={{ ...GRID_STYLE, opacity: gridBlurOpacity }}
          />
        </div>
      </HeroScrollLayer>

      <div className="container mx-auto max-w-7xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left / Start Column: Typography & Actions (settles into focus) */}
          <HeroScrollLayer
            depth="content"
            className={`lg:col-span-6 ${
              isRTL ? "text-right" : "text-left"
            } space-y-6`}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 dark:bg-blue-500/10 backdrop-blur-md"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs md:text-sm font-medium text-blue-700 dark:text-blue-300">
                {badgeLabel}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-gray-900 dark:text-white ${
                isRTL ? "font-arabic" : ""
              }`}
            >
              <span className="block text-xl sm:text-2xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                {t("hero.greeting")}
              </span>
              <span className="block bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                {t("hero.name")}
              </span>
              <span className="block text-xl sm:text-3xl mt-3 font-bold text-gray-700 dark:text-gray-200">
                {t("hero.title")}
              </span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="space-y-3"
            >
              <p
                className={`text-base sm:text-lg font-medium text-gray-700 dark:text-gray-200 max-w-xl ${
                  isRTL ? "font-arabic" : ""
                }`}
              >
                {t("hero.subtitle")}
              </p>
              <p
                className={`text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-xl leading-relaxed ${
                  isRTL ? "font-arabic" : ""
                }`}
              >
                {t("hero.description")}
              </p>
            </motion.div>

            {/* Quick Tech Pills */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-wrap gap-2 pt-1"
            >
              {[
                "React 19 / Next.js",
                "TypeScript",
                "Laravel / NestJS",
                "SignalR Real-Time",
                "React Native / Flutter",
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 backdrop-blur-sm"
                >
                  {tech}
                </span>
              ))}
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <a
                href="/assets/Abdullah_Alhasan_CV.pdf"
                onClick={handleDownloadCV}
                download="Abdullah_Alhasan_CV.pdf"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5"
              >
                <Download className="w-4 h-4" />
                {t("hero.downloadCV")}
              </a>

              <a
                href="#case-studies"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold border border-gray-300 dark:border-white/15 bg-white/70 dark:bg-white/5 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5"
              >
                <FolderGit2 className="w-4 h-4 text-blue-500" />
                {exploreLabel}
              </a>
            </motion.div>
          </HeroScrollLayer>

          {/* Right / End Column: Interactive 3D Layered Stage (closest layer) */}
          <HeroScrollLayer depth="foreground" className="lg:col-span-6">
          <motion.div
            style={{
              rotateX: scrollTiltX,
              y: scrollStageY,
              scale: scrollStageScale,
              opacity: scrollStageOpacity,
              transformStyle: "preserve-3d",
            }}
            className="w-full flex items-center justify-center [perspective:1200px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotateX: 8 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }}
              className="relative w-full max-w-[520px] h-[420px] sm:h-[470px] cursor-grab active:cursor-grabbing"
            >
              {/* Back 3D Glow Aura */}
              <div
                style={{ transform: "translateZ(-60px)" }}
                className="absolute inset-4 rounded-3xl bg-gradient-to-tr from-blue-600/35 via-indigo-500/30 to-purple-600/35 blur-2xl pointer-events-none"
              />

              {/* 3D Orbiting Ring */}
              <motion.div
                style={{ transform: "translateZ(-20px) rotateX(72deg)" }}
                animate={{ rotateZ: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute -inset-6 rounded-full border border-dashed border-blue-500/30 dark:border-blue-400/25"
              />
              <motion.div
                style={{ transform: "translateZ(-10px) rotateX(68deg) rotateY(20deg)" }}
                animate={{ rotateZ: -360 }}
                transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute -inset-12 rounded-full border border-purple-500/20 dark:border-purple-400/20"
              />

              {/* Real 6-Face Rotating 3D Tech Cube */}
              <div
                style={{ transform: "translateZ(105px)" }}
                className="hidden sm:block absolute -top-6 -start-6 w-20 h-20 [perspective:600px] z-30 pointer-events-none"
              >
                <motion.div
                  animate={{ rotateX: [0, 360], rotateY: [0, 360] }}
                  transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative w-full h-full"
                >
                  {[
                    { label: "Next.js", transform: "rotateY(0deg) translateZ(36px)", bg: "from-blue-600/90 to-indigo-700/90" },
                    { label: "React 19", transform: "rotateY(180deg) translateZ(36px)", bg: "from-cyan-500/90 to-blue-600/90" },
                    { label: "TS", transform: "rotateY(90deg) translateZ(36px)", bg: "from-indigo-600/90 to-purple-700/90" },
                    { label: "Laravel", transform: "rotateY(-90deg) translateZ(36px)", bg: "from-rose-500/90 to-orange-600/90" },
                    { label: "SignalR", transform: "rotateX(90deg) translateZ(36px)", bg: "from-emerald-500/90 to-teal-600/90" },
                    { label: "NestJS", transform: "rotateX(-90deg) translateZ(36px)", bg: "from-purple-600/90 to-pink-600/90" },
                  ].map((face) => (
                    <div
                      key={face.label}
                      style={{ transform: face.transform }}
                      className={`absolute inset-0 rounded-xl bg-gradient-to-br ${face.bg} border border-white/30 backdrop-blur-md flex items-center justify-center text-[11px] font-bold text-white shadow-lg`}
                    >
                      {face.label}
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Main Center 3D Glass Card (Code & Architecture) */}
              <div
                style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}
                className="absolute inset-x-4 top-8 bottom-8 rounded-2xl border border-gray-200/80 dark:border-white/15 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl shadow-2xl shadow-blue-950/20 overflow-hidden flex flex-col"
              >
                {/* Dynamic Mouse Glare */}
                <motion.div
                  style={{
                    background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.18), transparent 60%)`,
                  }}
                  className="pointer-events-none absolute inset-0 z-20"
                />

                {/* Terminal Window Top Bar */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200/80 dark:border-white/10 bg-gray-100/70 dark:bg-white/5">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-gray-500 dark:text-gray-400">
                    <Code2 className="w-3.5 h-3.5 text-blue-500" />
                    <span>abdullah.architecture.ts</span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    LIVE
                  </span>
                </div>

                {/* Code Body */}
                <div
                  dir="ltr"
                  className="p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-left flex-1 flex flex-col justify-between text-gray-800 dark:text-gray-200"
                >
                  <div className="space-y-1.5">
                    <div>
                      <span className="text-purple-600 dark:text-purple-400">export const</span>{" "}
                      <span className="text-blue-600 dark:text-blue-400">engineer</span>{" "}
                      <span className="text-gray-500">=</span> {"{"}
                    </div>
                    <div className="pl-4">
                      <span className="text-cyan-600 dark:text-cyan-400">name</span>:{" "}
                      <span className="text-emerald-600 dark:text-emerald-400">&quot;Abdullah Alhasan&quot;</span>,
                    </div>
                    <div className="pl-4">
                      <span className="text-cyan-600 dark:text-cyan-400">focus</span>:{" "}
                      <span className="text-emerald-600 dark:text-emerald-400">&quot;Enterprise &amp; Real-Time Web&quot;</span>,
                    </div>
                    <div className="pl-4">
                      <span className="text-cyan-600 dark:text-cyan-400">systems</span>: [
                    </div>
                    <div className="pl-8 text-amber-600 dark:text-amber-300">
                      &quot;17-Module ERP&quot;, &quot;SignalR Auctions&quot;,
                    </div>
                    <div className="pl-8 text-amber-600 dark:text-amber-300">
                      &quot;6-Portal Platform&quot;, &quot;Clinical AI&quot;
                    </div>
                    <div className="pl-4">],</div>
                    <div className="pl-4">
                      <span className="text-cyan-600 dark:text-cyan-400">stack</span>: [
                      <span className="text-blue-600 dark:text-blue-300">&quot;Next.js&quot;</span>,{" "}
                      <span className="text-blue-600 dark:text-blue-300">&quot;React 19&quot;</span>,{" "}
                      <span className="text-blue-600 dark:text-blue-300">&quot;TS&quot;</span>,{" "}
                      <span className="text-blue-600 dark:text-blue-300">&quot;Laravel&quot;</span>]
                    </div>
                    <div>{"};"}</div>
                  </div>

                  {/* Mini Architecture Status Bar */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-200/80 dark:border-white/10">
                    <div className="rounded-lg bg-gray-100/80 dark:bg-white/5 p-2 text-center">
                      <div className="text-sm font-bold text-blue-600 dark:text-blue-400">5+</div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">Production Apps</div>
                    </div>
                    <div className="rounded-lg bg-gray-100/80 dark:bg-white/5 p-2 text-center">
                      <div className="text-sm font-bold text-purple-600 dark:text-purple-400">17+</div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">ERP Modules</div>
                    </div>
                    <div className="rounded-lg bg-gray-100/80 dark:bg-white/5 p-2 text-center">
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Real-Time</div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">SignalR / WS</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating 3D Layer 1: Top-End Project Preview Card */}
              <motion.div
                style={{ transform: "translateZ(85px)" }}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:block absolute -top-3 -end-5 w-48 rounded-xl border border-white/30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-2 shadow-2xl"
              >
                <div className="relative h-24 w-full rounded-lg overflow-hidden mb-1.5">
                  <Image
                    src="/assets/images/dashboard.png"
                    alt="Enterprise Dashboard"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-gray-800 dark:text-gray-100">
                    Admin Dashboards
                  </span>
                  <Layers className="w-3.5 h-3.5 text-blue-500" />
                </div>
              </motion.div>

              {/* Floating 3D Layer 1B: Mid-End Bishola Preview Card */}
              <motion.div
                style={{ transform: "translateZ(95px)" }}
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="hidden sm:block absolute top-1/2 -end-8 w-40 rounded-xl border border-white/25 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-1.5 shadow-2xl"
              >
                <div className="relative h-20 w-full rounded-lg overflow-hidden mb-1">
                  <Image
                    src="/assets/images/bishola.png"
                    alt="Bishola Platform"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="text-[10px] font-bold text-center text-gray-800 dark:text-gray-100">
                  Live Marketplaces
                </div>
              </motion.div>

              {/* Floating 3D Layer 2: Bottom-Start Real-Time Badge */}
              <motion.div
                style={{ transform: "translateZ(80px)" }}
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                className="hidden sm:flex absolute -bottom-2 -start-3 items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3.5 py-2.5 shadow-2xl"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                  <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
                </div>
                <div dir="ltr" className="text-left">
                  <div className="text-xs font-bold text-gray-900 dark:text-white">
                    Live Auctions &amp; ERP
                  </div>
                  <div className="text-[10px] text-gray-500 dark:text-gray-400">
                    SignalR • React Query • Zod
                  </div>
                </div>
              </motion.div>

              {/* Floating 3D Layer 3: Top-Start Tech Chip */}
              <motion.div
                style={{ transform: "translateZ(55px)" }}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                className="hidden sm:flex absolute top-12 -start-5 items-center gap-2 rounded-full border border-purple-500/30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1.5 shadow-xl"
              >
                <Cpu className="w-3.5 h-3.5 text-purple-500" />
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                  Next.js 16 + React 19
                </span>
              </motion.div>

              {/* Floating 3D Layer 4: Bottom-End Sparkle Chip */}
              <motion.div
                style={{ transform: "translateZ(70px)" }}
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
                className="hidden sm:flex absolute bottom-10 -end-4 items-center gap-1.5 rounded-full border border-blue-500/30 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3.5 py-1.5 shadow-xl"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold">Full-Stack Ready</span>
              </motion.div>
            </motion.div>
          </motion.div>
          </HeroScrollLayer>
        </div>

        {/* Scroll Down Indicator */}
        <motion.a
          href="#about"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-10 mx-auto w-fit flex flex-col items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors"
        >
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </motion.a>
      </div>
    </div>
  );
}
