"use client";
import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { LiquidGlass } from "./LiquidGlass";

// Apple-like spring configurations
const appleSpring = {
  type: "spring",
  mass: 0.4,
  damping: 15,
  stiffness: 300,
  restDelta: 0.001,
  restSpeed: 0.001,
};

const appleWobbleSpring = {
  type: "spring",
  mass: 0.6,
  damping: 12,
  stiffness: 400,
  restDelta: 0.001,
  restSpeed: 0.001,
};

const appleBounceSpring = {
  type: "spring",
  mass: 0.3,
  damping: 20,
  stiffness: 500,
  restDelta: 0.001,
  restSpeed: 0.001,
};

// Custom easing curves inspired by Apple's design

const appleEaseOut = [0.16, 1, 0.3, 1];

export const MenuItem = ({
  setActive,
  active,
  item,
  children,
  isCurrentSection,
}: {
  setActive: (item: string) => void;
  active: string | null;
  item: string;
  children?: React.ReactNode;
  isCurrentSection?: boolean;
  childSections?: string[];
}) => {
  return (
    <div onKeyDown={e=>{if(e.key==="Escape")setActive("");}} onMouseEnter={() => setActive(item)} className="relative">
      <motion.button type="button" aria-expanded={active===item} onClick={()=>setActive(active===item?"":item)}
        initial={{ scale: 1 }}
        whileHover={{
          scale: 1.05,
          transition: appleBounceSpring,
        }}
        whileTap={{
          scale: 0.95,
          transition: { duration: 0.1 },
        }}
        animate={{
          color: isCurrentSection ? "var(--ocean-aqua)" : "var(--ocean-ice)",
          fontWeight: isCurrentSection ? 700 : 400,
        }}
        transition={appleSpring}
        className="cursor-pointer relative"
      >
        {/* Subtle glow effect for active items */}
        {isCurrentSection && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.3, scale: 1 }}
            transition={appleWobbleSpring}
            className="absolute inset-0 bg-ocean-aqua rounded-lg blur-sm -z-10"
          />
        )}

        {/* Text with subtle bounce on hover */}
        <motion.span
          className="relative z-10"
          whileHover={{
            y: -1,
            transition: appleBounceSpring,
          }}
        >
          {item}
        </motion.span>
      </motion.button>


      {active === item && (
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.85,
            y: 10,
            rotateX: -15,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            rotateX: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.9,
            y: -5,
            transition: { duration: 0.2, ease: appleEaseOut },
          }}
          transition={appleWobbleSpring}
          style={{ transformPerspective: 1000 }}
        >
          <div className="absolute top-[calc(100%+0.5rem)] left-1/2 transform -translate-x-1/2 pt-2">
            {/* Backdrop with enhanced blur - no animation delay */}
            <motion.div
              layoutId="active"
              className="bg-ocean-deep/95 rounded-2xl overflow-hidden border border-ocean-aqua/20 shadow-2xl relative"
            >
              {/* Subtle inner glow - no delay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={appleSpring}
                className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl"
              />

              {/* Content with minimal delay */}
              <motion.div
                layout
                className="w-max h-full p-4 relative z-10"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={appleSpring}
              >
                {children}
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export const Menu = ({
  setActive,
  children,
}: {
  setActive: (item: string | null) => void;
  children: React.ReactNode;
}) => {
  return (
    <LiquidGlass
      width={800}
      height={56}
      borderRadius={12}
      intensity={0.45}
      className="border border-ocean-aqua/20 bg-ocean-deep/55"
    >
      <motion.nav
        onMouseLeave={() => setActive(null)}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={appleWobbleSpring}
        whileHover={{
          scale: 1.02,
          y: -2,
          transition: appleBounceSpring,
        }}
        className="relative z-50 flex justify-evenly space-x-4 px-8 py-3 rounded-full
                 transition-all duration-500 ease-out"
      >
        {/* Enhanced background glow - no delay */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={appleSpring}
          className="absolute inset-0 rounded-full"
        />

        {/* Content */}
        <div className="relative z-10 flex justify-evenly space-x-4 w-full">
          {children}
        </div>
      </motion.nav>
    </LiquidGlass>
  );
};

export const HoveredLink = ({
  children,
  className,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  [key: string]: React.ReactNode | string | undefined;
}) => {
  return (
    <motion.div
      whileHover={{
        scale: 1.05,
        y: -1,
        transition: appleBounceSpring,
      }}
      whileTap={{
        scale: 0.95,
        transition: { duration: 0.1 },
      }}
    >
      <Link
        href={""}
        {...rest}
        className={cn(
          "transition-all duration-300 relative inline-block",
          className
        )}
      >
        {/* Hover underline effect - only show for non-active items */}
        <motion.span className="relative">
          {children}
          {!className?.includes("text-ocean-aqua") && (
            <motion.div
              className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-ocean-aqua to-ocean-cyan rounded-full"
              initial={{ width: 0, opacity: 0 }}
              whileHover={{
                width: "100%",
                opacity: 1,
                transition: appleBounceSpring,
              }}
            />
          )}
        </motion.span>
      </Link>
    </motion.div>
  );
};
