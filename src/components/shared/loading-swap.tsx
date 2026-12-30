"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "cn";

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

export function LoadingSwap({
  loading,
  skeleton,
  children,
  className,
}: {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn("grid min-w-0", className)}>
      <div className="min-w-0 [grid-area:1/1]">{loading ? null : children}</div>
      <AnimatePresence>
        {loading ? (
          <motion.div
            key="loading"
            aria-hidden="true"
            className="z-10 min-w-0 bg-background [grid-area:1/1]"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.18,
              ease: EASE_OUT_SOFT,
            }}
          >
            {skeleton}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
