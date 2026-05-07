"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DropZone from "./Dropzone";
import SettingsPanel from "./Settingspanel";
import FileCard from "./Filecard";
import StatsBar from "./Statsbar";
import Background from "./Background";
import type { ImageEntry, ConversionSettings } from "@/types/image";
import { convertImage, getOutputFilename } from "@/lib/converter";

const DEFAULT_SETTINGS: ConversionSettings = {
  format: "same",
  quality: 85,
  maxWidth: null,
  maxHeight: null,
  keepAspectRatio: true,
};

export default function ImageTool() {
  const [entries, setEntries] = useState<ImageEntry[]>([]);
  const [settings, setSettings] =
    useState<ConversionSettings>(DEFAULT_SETTINGS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [statData, setStatData] = useState({ files: 0, before: 0, after: 0 });

  const addFiles = useCallback((files: File[]) => {
    const newEntries: ImageEntry[] = files.map((f) => ({
      id: Math.random().toString(36).slice(2),
      file: f,
      previewUrl: URL.createObjectURL(f),
      status: "idle",
    }));
    setEntries((prev) => [...prev, ...newEntries]);
    setShowStats(false);
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => {
      const entry = prev.find((e) => e.id === id);
      if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
      if (entry?.resultUrl) URL.revokeObjectURL(entry.resultUrl);
      return prev.filter((e) => e.id !== id);
    });
    setShowStats(false);
  }, []);

  const clearAll = useCallback(() => {
    setEntries((prev) => {
      prev.forEach((e) => {
        if (e.previewUrl) URL.revokeObjectURL(e.previewUrl);
        if (e.resultUrl) URL.revokeObjectURL(e.resultUrl);
      });
      return [];
    });
    setShowStats(false);
    setProgress(0);
  }, []);

  const processAll = async () => {
    if (isProcessing || !entries.length) return;
    setIsProcessing(true);
    setShowStats(false);
    setProgress(0);

    // Reset all to idle
    setEntries((prev) =>
      prev.map((e) => ({
        ...e,
        status: "idle",
        resultBlob: undefined,
        resultUrl: undefined,
      })),
    );

    let totalBefore = 0;
    let totalAfter = 0;
    let doneCount = 0;

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];

      // Mark processing
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entry.id ? { ...e, status: "processing" } : e,
        ),
      );

      try {
        const { blob, ext } = await convertImage(entry.file, settings);
        const resultUrl = URL.createObjectURL(blob);
        const resultName = getOutputFilename(
          entry.file.name,
          settings.format,
          entry.file.type,
        );

        setEntries((prev) =>
          prev.map((e) =>
            e.id === entry.id
              ? {
                  ...e,
                  status: "done",
                  resultBlob: blob,
                  resultUrl,
                  resultName,
                  outputSize: blob.size,
                }
              : e,
          ),
        );

        totalBefore += entry.file.size;
        totalAfter += blob.size;
        doneCount++;
      } catch (err) {
        setEntries((prev) =>
          prev.map((e) =>
            e.id === entry.id
              ? { ...e, status: "error", error: "Conversion failed" }
              : e,
          ),
        );
      }

      setProgress(Math.round(((i + 1) / entries.length) * 100));
    }

    setIsProcessing(false);
    if (doneCount > 0) {
      setStatData({ files: doneCount, before: totalBefore, after: totalAfter });
      setShowStats(true);
    }
  };

  const hasFiles = entries.length > 0;
  const allDone = hasFiles && entries.every((e) => e.status === "done");
  const donCount = entries.filter((e) => e.status === "done").length;

  return (
    <div className="relative min-h-screen bg-grid overflow-hidden">
      {/* Aurora orb: lime top-left */}
      <div
        className="glow-blob float-a"
        style={{
          width: 700,
          height: 700,
          top: "-200px",
          left: "-200px",
          opacity: 0.22,
          background: "radial-gradient(ellipse, #b8ff3c 0%, transparent 65%)",
        }}
      />
      {/* Aurora orb: violet top-right */}
      <div
        className="glow-blob float-b"
        style={{
          width: 600,
          height: 600,
          top: "-150px",
          right: "-150px",
          opacity: 0.18,
          background: "radial-gradient(ellipse, #7c5cff 0%, transparent 65%)",
        }}
      />
      {/* Aurora orb: cyan center */}
      <div
        className="glow-blob float-c"
        style={{
          width: 500,
          height: 500,
          top: "30%",
          left: "50%",
          marginLeft: "-250px",
          opacity: 0.1,
          background: "radial-gradient(ellipse, #00c8ff 0%, transparent 65%)",
        }}
      />
      {/* Aurora orb: orange bottom-left */}
      <div
        className="glow-blob float-d"
        style={{
          width: 450,
          height: 450,
          bottom: "-100px",
          left: "10%",
          opacity: 0.13,
          background: "radial-gradient(ellipse, #ff8c42 0%, transparent 65%)",
        }}
      />
      {/* Aurora orb: purple bottom-right */}
      <div
        className="glow-blob float-a"
        style={{
          width: 500,
          height: 500,
          bottom: "-120px",
          right: "-80px",
          opacity: 0.15,
          background: "radial-gradient(ellipse, #b040ff 0%, transparent 65%)",
        }}
      />
      {/* Aurora orb: lime mid-right */}
      <div
        className="glow-blob float-b"
        style={{
          width: 340,
          height: 340,
          top: "55%",
          right: "5%",
          opacity: 0.08,
          background: "radial-gradient(ellipse, #b8ff3c 0%, transparent 65%)",
        }}
      />

      {/* Scanning shimmer line */}
      <div className="shimmer-line" />

      <div
        className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-16 pb-24"
        style={{ zIndex: 10 }}
      >
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: "#b8ff3c",
                    boxShadow: "0 0 8px #b8ff3c",
                  }}
                />
                <span className="font-mono text-[10px] text-white/30 uppercase tracking-[0.2em]">
                  Browser-native · Zero uploads
                </span>
              </div>
              <h1 className="font-display text-7xl md:text-8xl text-white leading-none tracking-wide">
                TUK<span style={{ color: "#b8ff3c" }}>O</span>
              </h1>
              <p className="font-mono text-xs text-white/30 mt-3 leading-relaxed">
                Compress & convert images to any format.
                <br />
                Everything runs locally in your browser.
              </p>
            </div>

            <div
              className="hidden md:flex flex-col items-end gap-1 mt-2"
              style={{ fontFamily: "'DM Mono', monospace" }}
            >
              {["→ JPEG", "→ PNG", "→ WEBP", "→ ICO"].map((f, i) => (
                <motion.span
                  key={f}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  className="text-[11px] text-white/20"
                >
                  {f}
                </motion.span>
              ))}
            </div>
          </div>
        </motion.header>

        {/* Drop zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <DropZone onFiles={addFiles} hasFiles={hasFiles} />
        </motion.div>

        {/* Settings */}
        <AnimatePresence>
          {hasFiles && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6 overflow-hidden"
            >
              <SettingsPanel settings={settings} onChange={setSettings} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* File list */}
        <AnimatePresence>
          {hasFiles && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mb-6"
            >
              {/* List header */}
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/30">
                  📁 Files ({entries.length})
                </span>
                <button
                  onClick={clearAll}
                  className="font-mono text-[10px] text-white/25 hover:text-red-400 transition-colors uppercase tracking-wider"
                >
                  Clear all
                </button>
              </div>

              {/* Progress bar */}
              <AnimatePresence>
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0 }}
                    className="mb-4 rounded-full overflow-hidden"
                    style={{ height: 3, background: "rgba(255,255,255,0.07)" }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: "linear-gradient(90deg, #b8ff3c, #5c6bff)",
                      }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-2">
                <AnimatePresence mode="popLayout">
                  {entries.map((entry, i) => (
                    <FileCard
                      key={entry.id}
                      entry={entry}
                      index={i}
                      onRemove={removeEntry}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <AnimatePresence>
          {hasFiles && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35 }}
              className="flex gap-3 flex-wrap mb-8"
            >
              <motion.button
                onClick={processAll}
                disabled={isProcessing}
                whileHover={{
                  scale: isProcessing ? 1 : 1.02,
                  y: isProcessing ? 0 : -2,
                }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 min-w-45 flex items-center justify-center gap-2.5 py-4 px-6
                  rounded-xl font-display text-xl tracking-wider transition-all duration-200 relative overflow-hidden"
                style={{
                  background: isProcessing ? "rgba(184,255,60,0.3)" : "#b8ff3c",
                  color: "#080809",
                  boxShadow: isProcessing
                    ? "none"
                    : "0 0 32px rgba(184,255,60,0.3)",
                }}
              >
                {isProcessing && (
                  <motion.div
                    className="absolute inset-0"
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)",
                    }}
                  />
                )}
                {isProcessing ? (
                  <>
                    <motion.div
                      className="w-4 h-4 rounded-full border-2 border-[#080809] border-t-transparent"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                    Processing {progress}%
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 1l1.8 5.5H16l-4.9 3.6 1.9 5.5L8 12l-5 3.6 1.9-5.5L1 6.5h6.2L8 1z"
                        fill="currentColor"
                      />
                    </svg>
                    {allDone ? "RE-PROCESS ALL" : "COMPRESS & CONVERT"}
                  </>
                )}
              </motion.button>

              {/* Download all */}
              <AnimatePresence>
                {donCount > 0 && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => {
                      entries
                        .filter(
                          (e) =>
                            e.status === "done" && e.resultUrl && e.resultName,
                        )
                        .forEach((e) => {
                          const a = document.createElement("a");
                          a.href = e.resultUrl!;
                          a.download = e.resultName!;
                          a.click();
                        });
                    }}
                    className="flex items-center gap-2 py-4 px-5 rounded-xl font-display text-lg
                      tracking-wider transition-all duration-150"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.6)",
                    }}
                    whileHover={{
                      background: "rgba(255,255,255,0.09)",
                      color: "rgba(255,255,255,0.9)",
                    }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M7 1v9M4 7l3 3 3-3M1 12h12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    SAVE {donCount > 1 ? `ALL (${donCount})` : "FILE"}
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats */}
        <AnimatePresence>
          {showStats && (
            <StatsBar
              totalFiles={statData.files}
              totalBefore={statData.before}
              totalAfter={statData.after}
            />
          )}
        </AnimatePresence>

        {/* Empty state hint */}
        <AnimatePresence>
          {!hasFiles && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-10 flex flex-col items-center gap-4"
            >
              <div className="grid grid-cols-3 gap-3 w-full max-w-xs opacity-40">
                {["🗜️ Compress", "🔄 Convert", "📐 Resize"].map((item) => (
                  <div
                    key={item}
                    className="rounded-xl p-3 text-center text-xs font-mono text-white/50"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10px] text-white/20 text-center">
                100% private · no server uploads · instant processing
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
