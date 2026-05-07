"use client";

import { motion } from "framer-motion";
import type { ImageEntry } from "@/types/image";
import { formatBytes } from "@/lib/converter";

interface FileCardProps {
  entry: ImageEntry;
  index: number;
  onRemove: (id: string) => void;
}

const STATUS_CONFIG = {
  idle: {
    label: "READY",
    bg: "rgba(255,255,255,0.07)",
    color: "rgba(255,255,255,0.4)",
  },
  processing: {
    label: "WORKING",
    bg: "rgba(184,255,60,0.12)",
    color: "#b8ff3c",
  },
  done: { label: "DONE", bg: "rgba(52,211,153,0.12)", color: "#34d399" },
  error: { label: "ERROR", bg: "rgba(255,77,109,0.12)", color: "#ff4d6d" },
} as const;

export default function FileCard({ entry, index, onRemove }: FileCardProps) {
  const sc = STATUS_CONFIG[entry.status];
  const savedBytes =
    entry.status === "done" && entry.outputSize != null
      ? entry.file.size - entry.outputSize
      : null;
  const savedPct =
    savedBytes != null && entry.file.size > 0
      ? Math.round((savedBytes / entry.file.size) * 100)
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.95 }}
      transition={{
        duration: 0.3,
        delay: index * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative rounded-xl overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.03)",
        border:
          entry.status === "done"
            ? "1px solid rgba(52,211,153,0.2)"
            : entry.status === "processing"
              ? "1px solid rgba(184,255,60,0.2)"
              : "1px solid rgba(255,255,255,0.07)",
        transition: "border-color 0.3s",
      }}
    >
      {/* Processing shimmer */}
      {entry.status === "processing" && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(184,255,60,0.06), transparent)",
          }}
        />
      )}

      <div className="flex items-center gap-4 px-4 py-3">
        {/* Thumbnail */}
        <div
          className="relative shrink-0 w-12 h-12 rounded-lg overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              entry.status === "done" && entry.resultUrl
                ? entry.resultUrl
                : entry.previewUrl
            }
            alt={entry.file.name}
            className="w-full h-full object-cover"
          />
          {entry.status === "processing" && (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: "rgba(8,8,9,0.75)" }}
            >
              <motion.div
                className="w-4 h-4 rounded-full border-2"
                style={{
                  borderColor: "#b8ff3c",
                  borderTopColor: "transparent",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white/80 truncate leading-tight">
            {entry.file.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="font-mono text-[11px] text-white/30">
              {formatBytes(entry.file.size)}
            </span>
            {entry.status === "done" && entry.outputSize != null && (
              <>
                <span className="text-white/20 text-[10px]">→</span>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: "#34d399" }}
                >
                  {formatBytes(entry.outputSize)}
                </span>
                {savedPct !== null && savedPct > 0 && (
                  <span
                    className="font-mono text-[10px] px-1.5 py-0.5 rounded-full"
                    style={{
                      background: "rgba(52,211,153,0.1)",
                      color: "#34d399",
                    }}
                  >
                    -{savedPct}%
                  </span>
                )}
                {savedPct !== null && savedPct < 0 && (
                  <span
                    className="font-mono text-[10px] px-1.5 py-0.5 rounded-full"
                    style={{
                      background: "rgba(255,150,50,0.1)",
                      color: "#ffa040",
                    }}
                  >
                    +{Math.abs(savedPct)}%
                  </span>
                )}
              </>
            )}
            {entry.error && (
              <span className="font-mono text-[11px] text-red-400 truncate max-w-50">
                {entry.error}
              </span>
            )}
          </div>
        </div>

        {/* Status badge */}
        <span
          className="font-mono text-[10px] px-2.5 py-1 rounded-full shrink-0 font-medium tracking-wider"
          style={{ background: sc.bg, color: sc.color }}
        >
          {sc.label}
        </span>

        {/* Download */}
        {entry.status === "done" && entry.resultUrl && entry.resultName && (
          <motion.a
            href={entry.resultUrl}
            download={entry.resultName}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
              transition-all duration-150 no-underline"
            style={{
              background: "rgba(184,255,60,0.1)",
              border: "1px solid rgba(184,255,60,0.25)",
              color: "#b8ff3c",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(184,255,60,0.85)";
              e.currentTarget.style.color = "#080809";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(184,255,60,0.1)";
              e.currentTarget.style.color = "#b8ff3c";
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M6 1v7M3 5.5l3 3 3-3M1 10h10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Save
          </motion.a>
        )}

        {/* Remove */}
        <button
          onClick={() => onRemove(entry.id)}
          className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center
            text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all duration-150"
          style={{ border: "1px solid rgba(255,255,255,0.06)" }}
          aria-label="Remove"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M1 1l8 8M9 1L1 9"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
