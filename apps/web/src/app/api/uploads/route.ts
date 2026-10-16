import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { randomUUID } from "crypto";
import { UploadApiOptions, UploadApiResponse } from "cloudinary";
import {
  AVATAR_IMAGE_TRANSFORMATION,
  UPLOAD_COVER_IMAGE,
} from "@/constants/api/uploadImageProperties";
const imageTransformationDetector: Record<string, UploadApiOptions> = {
  cover: UPLOAD_COVER_IMAGE,
  avatar: AVATAR_IMAGE_TRANSFORMATION,
};
export async function POST(req: Request) {
  try {
    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const imageTransformation =
      imageTransformationDetector[req.headers.get("x-type-image") ?? "cover"];
    const uniqueName = `uploads/${Date.now()}-${randomUUID()}`;
    const uploadResult: UploadApiResponse | undefined = await new Promise(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            public_id: uniqueName,
            ...imageTransformation,
          },
          (error: Error | undefined, result: UploadApiResponse | undefined) => {
            if (error) reject(error);
            else resolve(result);
          },
        );
        uploadStream.end(buffer);
      },
    );
    return NextResponse.json(uploadResult, { status: 200 });
  } catch (error) {
    console.log(error);
  }
}
