"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  eyebrow = "SWE MIT-WPU",
  className = "",
}: PageHeaderProps) {
  const prefersReducedMotion = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariant = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 24,
      filter: prefersReducedMotion ? "none" : "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className={`pt-8 sm:pt-12 pb-4 sm:pb-6 text-center max-w-4xl mx-auto px-4 select-none ${className}`}
    >
      {eyebrow && (
        <motion.div
          variants={itemVariant}
          className="inline-flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.28em] font-medium text-[#6d28d9] mb-3"
        >
          <span className="w-7 h-[1px] bg-gradient-to-r from-transparent to-[#a78bfa]" />
          <span>{eyebrow}</span>
          <span className="w-7 h-[1px] bg-gradient-to-l from-transparent to-[#a78bfa]" />
        </motion.div>
      )}
      <motion.h1
        variants={itemVariant}
        className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#1e1033] leading-tight"
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
      >
        {title}
      </motion.h1>
      {subtitle && (
        <motion.p
          variants={itemVariant}
          className="mt-3 text-sm sm:text-base md:text-lg text-[#6b6385] font-light max-w-2xl mx-auto leading-relaxed"
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}
