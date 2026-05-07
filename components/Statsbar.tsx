"use client";

import { motion } from "framer-motion";
import { formatBytes } from "@/lib/converter";

interface StatsBarProps {
  totalFiles: number;
  totalBefore: number;
  totalAfter: number;
}

export default function StatsBar({
  totalFiles,
  totalBefore,
  totalAfter,
}: StatsBarProps) {
  const saved = totalBefore - totalAfter;
  const savedPct =
    totalBefore > 0 ? Math.round((Math.abs(saved) / totalBefore) * 100) : 0;
  const isPositive = saved >= 0;

  const stats = [
    { label: "Files Processed", value: String(totalFiles) },
    { label: "Original Size", value: formatBytes(totalBefore) },
    { label: "Output Size", value: formatBytes(totalAfter) },
    {
      label: isPositive ? "Space Saved" : "Size Increase",
      value: `${isPositive ? "-" : "+"}${formatBytes(Math.abs(saved))}`,
      sub: `${savedPct}%`,
      accent: isPositive,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl p-6 md:p-8"
      style={{
        background: "rgba(184,255,60,0.04)",
        border: "1px solid rgba(184,255,60,0.15)",
        backdropFilter: "blur(20px)",
      }}
    >
      <p className="font-mono text-[10px] uppercase tracking-widest text-white/30 mb-6">
        📊 Summary
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.4 }}
          >
            <p
              className="font-display text-3xl md:text-4xl leading-none mb-1"
              style={{ color: s.accent ? "#b8ff3c" : "rgba(255,255,255,0.85)" }}
            >
              {s.value}
              {s.sub && (
                <span
                  className="font-mono text-sm ml-2"
                  style={{ color: "#b8ff3c" }}
                >
                  ({s.sub})
                </span>
              )}
            </p>
            <p className="font-mono text-[10px] text-white/30 uppercase tracking-wider">
              {s.label}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
