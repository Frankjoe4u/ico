export type ConversionStatus = "idle" | "processing" | "done" | "error";

export type OutputFormat =
  | "same"
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/bmp"
  | "image/tiff"
  | "image/x-icon"
  | "image/avif";

export interface ImageEntry {
  id: string;
  file: File;
  previewUrl: string;
  status: ConversionStatus;
  resultBlob?: Blob;
  resultUrl?: string;
  resultName?: string;
  outputSize?: number;
  error?: string;
}

export interface ConversionSettings {
  format: OutputFormat;
  quality: number; // 1–100
  maxWidth: number | null;
  maxHeight: number | null;
  keepAspectRatio: boolean;
}

export const FORMAT_OPTIONS: {
  label: string;
  value: OutputFormat;
  ext: string;
}[] = [
  { label: "Keep Original", value: "same", ext: "" },
  { label: "JPEG", value: "image/jpeg", ext: "jpg" },
  { label: "PNG", value: "image/png", ext: "png" },
  { label: "WEBP", value: "image/webp", ext: "webp" },
  { label: "GIF", value: "image/gif", ext: "gif" },
  { label: "BMP", value: "image/bmp", ext: "bmp" },
  { label: "TIFF", value: "image/tiff", ext: "tiff" },
  { label: "ICO (32×32)", value: "image/x-icon", ext: "ico" },
];

export const EXT_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/tiff": "tiff",
  "image/x-icon": "ico",
};
