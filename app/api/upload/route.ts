import { randomBytes } from "crypto";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

const MAX_BYTES = 8 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }
  const ext = EXTENSIONS[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Use a JPG, PNG, or WEBP image." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image is larger than 8 MB." }, { status: 400 });
  }

  const pathname = `customer-uploads/${randomBytes(12).toString("hex")}.${ext}`;
  const blob = await put(pathname, file, { access: "public", contentType: file.type });
  return NextResponse.json({ url: blob.url });
}
