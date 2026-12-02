/** Accepts only real pictures, judged by their first bytes. SVG is refused: it can carry script. */
export function imageType(bytes: Uint8Array): { ext: string; mime: string } | null {
  const hex = (from: number, to: number) => Buffer.from(bytes.subarray(from, to)).toString("hex");
  if (hex(0, 3) === "ffd8ff") return { ext: "jpg", mime: "image/jpeg" };
  if (hex(0, 8) === "89504e470d0a1a0a") return { ext: "png", mime: "image/png" };
  if (hex(0, 4) === "47494638") return { ext: "gif", mime: "image/gif" };
  if (hex(0, 4) === "52494646" && hex(8, 12) === "57454250") return { ext: "webp", mime: "image/webp" };
  return null;
}
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
