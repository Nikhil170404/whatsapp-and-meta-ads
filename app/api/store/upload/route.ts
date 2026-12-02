import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { fail, withStore } from "@/lib/store/route";
import { MAX_IMAGE_BYTES, imageType } from "@/lib/store/upload";

const BUCKET = "store-media";

export const POST = (req: Request) =>
  withStore(async (store, db) => {
    const file = (await req.formData().catch(() => null))?.get("file");
    if (!(file instanceof File)) return fail("Choose a picture.");
    if (file.size > MAX_IMAGE_BYTES) return fail("The picture must be smaller than 4 MB.", 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = imageType(bytes);
    if (!type) return fail("Use a JPG, PNG, WebP or GIF picture.", 415);
    const path = `${store.id}/${randomUUID()}.${type.ext}`;
    const put = () => db.storage.from(BUCKET).upload(path, bytes, { contentType: type.mime, cacheControl: "31536000" });
    let { error } = await put();
    if (error && /bucket not found/i.test(error.message)) {
      await db.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_IMAGE_BYTES });
      ({ error } = await put());
    }
    if (error) return fail("The picture could not be saved. Try again.", 502);
    return NextResponse.json({ url: db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl }, { status: 201 });
  });
