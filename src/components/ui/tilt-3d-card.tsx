"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
}

export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 18,
  glareOpacity = 0.22,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spring = { stiffness: 200, damping: 18, mass: 0.5 };
  const smoothX = useSpring(mouseX, spring);
  const smoothY = useSpring(mouseY, spring);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const glareX = useTransform(smoothX, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ["0%", "100%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="[perspective:900px] h-full"
    >
      <motion.div
        initial={{ opacity: 0, rotateX: 20, y: 28 }}
        whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ scale: 1.03, z: 20 }}
        className={`relative h-full ${className}`}
      >
        {/* 3D Extruded Backplate Shadow */}
        <div
          style={{ transform: "translateZ(-24px)" }}
          className="pointer-events-none absolute inset-2 rounded-[inherit] bg-gradient-to-br from-blue-600/20 via-indigo-500/15 to-purple-600/20 blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Dynamic 3D Spotlight Glare */}
        <motion.div
          style={{
            background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,${glareOpacity}), transparent 58%)`,
            transform: "translateZ(2px)",
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
        />

        {children}
      </motion.div>
    </div>
  );
}
