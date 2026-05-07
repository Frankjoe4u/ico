"use client";

import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  hasFiles: boolean;
}

const FORMATS = [
  "PNG",
  "JPG",
  "WEBP",
  "GIF",
  "BMP",
  "TIFF",
  "ICO",
  "AVIF",
  "SVG",
];

export default function DropZone({ onFiles, hasFiles }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (imageFiles.length) onFiles(imageFiles);
    },
    [onFiles],
  );

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) setIsDragging(false);
  };
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <motion.div
      className="relative cursor-pointer"
      onClick={() => inputRef.current?.click()}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      animate={{ scale: isDragging ? 1.015 : 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      {/* Outer border glow */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            className="absolute -inset-px rounded-2xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              background:
                "linear-gradient(135deg, rgba(184,255,60,0.4), rgba(184,255,60,0.1), rgba(184,255,60,0.4))",
              filter: "blur(1px)",
            }}
          />
        )}
      </AnimatePresence>

      <div
        className={`relative rounded-2xl border-2 border-dashed transition-colors duration-200 overflow-hidden
          ${
            isDragging
              ? "border-[#b8ff3c] bg-[rgba(184,255,60,0.05)]"
              : "border-white/10 bg-white/2.5 hover:border-white/20 hover:bg-white/4"
          }`}
        style={{ padding: hasFiles ? "28px 32px" : "64px 32px" }}
      >
        {/* bg mesh */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `radial-gradient(circle at 30% 50%, rgba(184,255,60,0.06) 0%, transparent 60%),
                              radial-gradient(circle at 70% 50%, rgba(100,120,255,0.04) 0%, transparent 60%)`,
          }}
        />

        <div className="relative flex flex-col items-center text-center gap-5">
          {/* Icon */}
          <motion.div
            animate={{ y: isDragging ? -6 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{
                background: "rgba(184,255,60,0.1)",
                border: "1px solid rgba(184,255,60,0.2)",
              }}
            >
              {isDragging ? "📂" : "🖼️"}
            </div>
            {isDragging && (
              <motion.div
                className="absolute -inset-2 rounded-2xl"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0, 0.6, 0], scale: [0.8, 1.3, 1.5] }}
                transition={{ duration: 1, repeat: Infinity }}
                style={{
                  border: "1px solid rgba(184,255,60,0.5)",
                  borderRadius: "18px",
                }}
              />
            )}
          </motion.div>

          {/* Text */}
          {!hasFiles && (
            <div>
              <h2 className="font-display text-4xl md:text-5xl text-white leading-none mb-2">
                DROP YOUR IMAGES
              </h2>
              <p className="font-mono text-xs text-white/40 leading-relaxed">
                or click to browse files · max 50 MB each · multiple supported
              </p>
            </div>
          )}

          {hasFiles && (
            <div>
              <p className="font-display text-2xl text-white/70">
                ADD MORE IMAGES
              </p>
              <p className="font-mono text-xs text-white/30 mt-1">
                drag & drop or click to browse
              </p>
            </div>
          )}

          {/* Format pills */}
          {!hasFiles && (
            <div className="flex flex-wrap justify-center gap-2 mt-1">
              {FORMATS.map((fmt, i) => (
                <motion.span
                  key={fmt}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 + 0.2 }}
                  className="font-mono text-[10px] px-3 py-1 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.4)",
                  }}
                >
                  {fmt}
                </motion.span>
              ))}
            </div>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </motion.div>
  );
}
