import { readFileSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ComponentProps } from "react";

type Size = { width: number; height: number };

const sizeCache = new Map<string, Size | null>();

// Reads intrinsic dimensions from PNG, JPEG and WebP headers, so article images
// served from /public get explicit width/height (no layout shift) and can be
// resized/re-encoded by next/image instead of shipping multi-megabyte originals.
function readSize(file: Buffer): Size | null {
  if (file.readUInt32BE(0) === 0x89504e47) {
    return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
  }
  if (file.toString("ascii", 0, 4) === "RIFF" && file.toString("ascii", 8, 12) === "WEBP") {
    const chunk = file.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      return { width: 1 + file.readUIntLE(24, 3), height: 1 + file.readUIntLE(27, 3) };
    }
    if (chunk === "VP8L") {
      const bits = file.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
    if (chunk === "VP8 ") {
      return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff };
    }
    return null;
  }
  if (file[0] === 0xff && file[1] === 0xd8) {
    let offset = 2;
    while (offset < file.length) {
      if (file[offset] !== 0xff) return null;
      const marker = file[offset + 1];
      const length = file.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: file.readUInt16BE(offset + 5), width: file.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }
  return null;
}

function localImageSize(src: string): Size | null {
  if (sizeCache.has(src)) return sizeCache.get(src)!;
  let size: Size | null = null;
  try {
    const publicDir = path.join(process.cwd(), "public");
    const file = path.join(publicDir, decodeURIComponent(src.split(/[?#]/)[0]));
    if (file.startsWith(publicDir)) size = readSize(readFileSync(file));
  } catch {
    size = null;
  }
  sizeCache.set(src, size);
  return size;
}

const articleImageSizes = "(max-width: 800px) calc(100vw - 40px), 760px";

export function MdxImage({
  src,
  alt = "",
  width,
  height,
  priority,
  ...props
}: ComponentProps<"img"> & { priority?: boolean }) {
  if (typeof src !== "string") return null;
  const local = src.startsWith("/") && !src.startsWith("//");
  const size = local ? localImageSize(src) : null;

  if (!size) {
    return (
      // Remote or unknown images keep a native element, but never block rendering.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...props}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size.width}
      height={size.height}
      sizes={articleImageSizes}
      priority={priority}
      className={props.className}
      title={props.title}
    />
  );
}
