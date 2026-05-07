import type { ConversionSettings, OutputFormat } from "@/types/image";
import { EXT_MAP } from "@/types/image";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, "");
}

export function getOutputFilename(
  originalName: string,
  format: OutputFormat,
  originalType: string,
): string {
  const base = stripExtension(originalName);
  const targetFmt = format === "same" ? originalType : format;
  const ext = EXT_MAP[targetFmt] ?? "png";
  return `${base}.${ext}`;
}

export async function convertImage(
  file: File,
  settings: ConversionSettings,
): Promise<{ blob: Blob; ext: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      try {
        let w = img.naturalWidth;
        let h = img.naturalHeight;

        const { maxWidth, maxHeight, keepAspectRatio, format, quality } =
          settings;

        // Resize
        if (maxWidth || maxHeight) {
          if (keepAspectRatio) {
            const scaleW = maxWidth ? maxWidth / w : Infinity;
            const scaleH = maxHeight ? maxHeight / h : Infinity;
            const scale = Math.min(scaleW, scaleH, 1);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          } else {
            if (maxWidth) w = Math.min(w, maxWidth);
            if (maxHeight) h = Math.min(h, maxHeight);
          }
        }

        const targetFmt: string =
          format === "same" ? file.type || "image/png" : format;

        // ICO: lock to 32×32
        const cW = targetFmt === "image/x-icon" ? 32 : w;
        const cH = targetFmt === "image/x-icon" ? 32 : h;

        const canvas = document.createElement("canvas");
        canvas.width = cW;
        canvas.height = cH;
        const ctx = canvas.getContext("2d")!;

        // JPEG needs white background (no alpha)
        if (targetFmt === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, cW, cH);
        }

        ctx.drawImage(img, 0, 0, cW, cH);

        // Browsers only natively encode: jpeg, png, webp
        const blobType = ["image/jpeg", "image/png", "image/webp"].includes(
          targetFmt,
        )
          ? targetFmt
          : "image/png";

        const useQuality = ["image/jpeg", "image/webp"].includes(blobType)
          ? quality / 100
          : undefined;

        const ext = EXT_MAP[targetFmt] ?? "png";

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Canvas toBlob failed"));
              return;
            }
            resolve({ blob, ext });
          },
          blobType,
          useQuality,
        );
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}
