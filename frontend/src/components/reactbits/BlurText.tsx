"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** ReactBits-style word-by-word blur-in reveal. */
export function BlurText({
  text,
  className,
  delay = 0.05,
  startDelay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
  startDelay?: number;
}) {
  const words = text.split(" ");

  return (
    <span className={cn("inline", className)}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.5, delay: startDelay + index * delay, ease: "easeOut" }}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}
