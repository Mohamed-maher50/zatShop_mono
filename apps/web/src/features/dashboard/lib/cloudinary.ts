export interface CloudinaryUploadResult {
  url: string;
  public_id: string;
  secure_url: string;
}

export async function uploadToCloudinary(
  file: File,
): Promise<CloudinaryUploadResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "unsigned_preset",
  );

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!cloudName) {
    throw new Error("Cloudinary cloud name is not configured");
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to upload image to Cloudinary");
  }

  return response.json();
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  // Note: Deletion requires server-side API with signature
  // For now, this is a placeholder that would call your backend API
  console.log("Delete image:", publicId);
}
