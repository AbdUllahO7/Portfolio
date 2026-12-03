"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

interface Scroll3DSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  tiltAngle?: number;
}

export function Scroll3DSection({
  children,
  className = "",
  id,
  tiltAngle = 8,
}: Scroll3DSectionProps) {
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 22,
    mass: 0.4,
  });

  const rotateX = useTransform(
    smoothProgress,
    [0, 0.28, 0.72, 1],
    [tiltAngle, 0, 0, -tiltAngle * 0.7]
  );
  const scale = useTransform(
    smoothProgress,
    [0, 0.25, 0.75, 1],
    [0.94, 1, 1, 0.96]
  );
  const y = useTransform(smoothProgress, [0, 0.28, 0.72, 1], [45, 0, 0, -25]);
  const opacity = useTransform(
    smoothProgress,
    [0, 0.18, 0.85, 1],
    [0.35, 1, 1, 0.55]
  );

  return (
    <section
      ref={ref}
      id={id}
      className={`[perspective:1200px] ${className}`}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}

export function Scroll3DProgressAndOrbs() {
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 24,
  });
  const orbRotateY = useTransform(scrollYProgress, [0, 1], [0, 540]);
  const orbRotateX = useTransform(scrollYProgress, [0, 1], [0, 360]);
  const orbY = useTransform(scrollYProgress, [0, 1], ["10vh", "75vh"]);

  return (
    <>
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX: smoothScaleX, transformOrigin: "0% 50%" }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 z-[60] pointer-events-none"
      />

      {/* Ambient Scroll-Driven Floating 3D Wireframe Cube */}
      <div className="fixed end-6 bottom-8 z-30 hidden xl:block pointer-events-none [perspective:600px] opacity-60">
        <motion.div
          style={{
            rotateX: orbRotateX,
            rotateY: orbRotateY,
            y: orbY,
            transformStyle: "preserve-3d",
          }}
          className="relative w-12 h-12 -mt-[65vh]"
        >
          {[
            "rotateY(0deg) translateZ(24px)",
            "rotateY(180deg) translateZ(24px)",
            "rotateY(90deg) translateZ(24px)",
            "rotateY(-90deg) translateZ(24px)",
            "rotateX(90deg) translateZ(24px)",
            "rotateX(-90deg) translateZ(24px)",
          ].map((transform, i) => (
            <div
              key={i}
              style={{ transform }}
              className="absolute inset-0 rounded-lg border border-blue-500/40 dark:border-cyan-400/35 bg-blue-500/5 backdrop-blur-[1px]"
            />
          ))}
        </motion.div>
      </div>
    </>
  );
}
