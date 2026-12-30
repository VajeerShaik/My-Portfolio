import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { generateId } from "@/lib/utils";

export type UploadBucket = "portfolio-media" | "portfolio-resumes";

export interface UploadResult {
  url: string;
  fileName: string;
  fileSize: number;
  storageType: "supabase" | "local";
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Uploads a file to Supabase Storage when configured, or encodes a
 * local Data URL when running in Local Browser Preview mode.
 */
export async function uploadPortfolioFile(
  file: File,
  folder: string,
  bucket: UploadBucket = "portfolio-media"
): Promise<UploadResult> {
  const maxBytes = bucket === "portfolio-resumes" ? 15 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    const maxMb = bucket === "portfolio-resumes" ? 15 : 10;
    throw new Error(`File exceeds the ${maxMb} MB upload limit.`);
  }

  if (isSupabaseConfigured && supabase) {
    const safeName = sanitizeFileName(file.name);
    const filePath = `${folder}/${Date.now()}-${generateId().slice(0, 8)}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined,
      });

    if (uploadError) {
      throw new Error(uploadError.message || "Storage upload failed.");
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    if (!data?.publicUrl) {
      throw new Error("Could not retrieve public URL for uploaded file.");
    }

    return {
      url: data.publicUrl,
      fileName: file.name,
      fileSize: file.size,
      storageType: "supabase",
    };
  }

  // Local Preview Mode fallback (warn user if file is large for localStorage)
  if (file.size > 2.2 * 1024 * 1024) {
    throw new Error(
      "Local preview mode supports files up to 2 MB. Connect Supabase Storage for full 10-15 MB cloud uploads."
    );
  }

  const dataUrl = await readFileAsDataUrl(file);
  return {
    url: dataUrl,
    fileName: file.name,
    fileSize: file.size,
    storageType: "local",
  };
}
