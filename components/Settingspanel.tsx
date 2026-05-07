"use client";

import { motion } from "framer-motion";
import type { ConversionSettings, OutputFormat } from "@/types/image";
import { FORMAT_OPTIONS } from "@/types/image";

interface SettingsPanelProps {
  settings: ConversionSettings;
  onChange: (s: ConversionSettings) => void;
}

export default function SettingsPanel({
  settings,
  onChange,
}: SettingsPanelProps) {
  const set = <K extends keyof ConversionSettings>(
    key: K,
    val: ConversionSettings[K],
  ) => onChange({ ...settings, [key]: val });

  const qualityPct = `${settings.quality}%`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl p-6 md:p-8"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="flex items-center gap-3 mb-7">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
          style={{
            background: "rgba(184,255,60,0.12)",
            border: "1px solid rgba(184,255,60,0.2)",
          }}
        >
          ⚙️
        </div>
        <span className="font-mono text-[11px] text-white/40 uppercase tracking-widest">
          Conversion Settings
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Format */}
        <div>
          <Label>Output Format</Label>
          <div className="relative">
            <select
              value={settings.format}
              onChange={(e) => set("format", e.target.value as OutputFormat)}
              className="w-full appearance-none rounded-xl px-4 py-3 text-sm font-medium text-white pr-10
                cursor-pointer focus:outline-none transition-colors"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                fontFamily: "'Manrope', sans-serif",
              }}
            >
              {FORMAT_OPTIONS.map((o) => (
                <option
                  key={o.value}
                  value={o.value}
                  style={{ background: "#111" }}
                >
                  {o.label}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/30 text-xs">
              ▼
            </div>
          </div>
        </div>

        {/* Quality */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Quality (JPEG / WEBP)</Label>
            <span
              className="font-mono text-sm font-medium"
              style={{ color: "#b8ff3c" }}
            >
              {qualityPct}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            value={settings.quality}
            onChange={(e) => set("quality", Number(e.target.value))}
            className="w-full"
            style={{
              background: `linear-gradient(to right, #b8ff3c 0%, #b8ff3c ${qualityPct}, rgba(255,255,255,0.1) ${qualityPct}, rgba(255,255,255,0.1) 100%)`,
            }}
          />
          <div className="flex justify-between mt-1">
            <span className="font-mono text-[10px] text-white/25">Smaller</span>
            <span className="font-mono text-[10px] text-white/25">
              Best Quality
            </span>
          </div>
        </div>

        {/* Max Width */}
        <div>
          <Label>Max Width (px)</Label>
          <NumberInput
            value={settings.maxWidth}
            placeholder="e.g. 1920"
            onChange={(v) => set("maxWidth", v)}
          />
        </div>

        {/* Max Height */}
        <div>
          <Label>Max Height (px)</Label>
          <NumberInput
            value={settings.maxHeight}
            placeholder="e.g. 1080"
            onChange={(v) => set("maxHeight", v)}
          />
        </div>
      </div>

      {/* Keep ratio */}
      <label
        className="flex items-center gap-3 mt-6 cursor-pointer group"
        style={{ userSelect: "none" }}
      >
        <div
          onClick={() => set("keepAspectRatio", !settings.keepAspectRatio)}
          className="relative w-11 h-6 rounded-full transition-all duration-200 shrink-0"
          style={{
            background: settings.keepAspectRatio
              ? "rgba(184,255,60,0.9)"
              : "rgba(255,255,255,0.1)",
            border: settings.keepAspectRatio
              ? "1px solid rgba(184,255,60,0.5)"
              : "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <motion.div
            className="absolute top-0.5 w-5 h-5 rounded-full"
            animate={{ x: settings.keepAspectRatio ? 20 : 2 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            style={{
              background: settings.keepAspectRatio ? "#080809" : "#888",
            }}
          />
        </div>
        <span className="text-sm text-white/50 group-hover:text-white/70 transition-colors">
          Maintain aspect ratio when resizing
        </span>
      </label>
    </motion.div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] uppercase tracking-widest text-white/35 mb-2">
      {children}
    </p>
  );
}

function NumberInput({
  value,
  placeholder,
  onChange,
}: {
  value: number | null;
  placeholder: string;
  onChange: (v: number | null) => void;
}) {
  return (
    <input
      type="number"
      min={1}
      max={8000}
      placeholder={placeholder}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        fontFamily: "'DM Mono', monospace",
      }}
      onFocus={(e) =>
        (e.currentTarget.style.border = "1px solid rgba(184,255,60,0.45)")
      }
      onBlur={(e) =>
        (e.currentTarget.style.border = "1px solid rgba(255,255,255,0.1)")
      }
    />
  );
}
