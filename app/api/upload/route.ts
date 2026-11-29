import { randomBytes } from "crypto";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { PRODUCT_PHOTO_PREFIX } from "@/lib/photos";

const MAX_BYTES = 8 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  const kind = form.get("kind");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }
  // Product photos are for the owner's catalogue only. Customer uploads stay open.
  const isProductPhoto = kind === "product";
  if (isProductPhoto && !(await isAdmin())) {
    return NextResponse.json({ error: "Log in to the admin to upload product photos." }, { status: 401 });
  }
  const ext = EXTENSIONS[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Use a JPG, PNG, or WEBP image." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image is larger than 8 MB." }, { status: 400 });
  }

  const folder = isProductPhoto ? PRODUCT_PHOTO_PREFIX : "customer-uploads/";
  const pathname = `${folder}${randomBytes(12).toString("hex")}.${ext}`;
  const blob = await put(pathname, file, { access: "public", contentType: file.type });
  return NextResponse.json({ url: blob.url });
}
