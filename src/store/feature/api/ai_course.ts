import { API_BASE_URL } from "@/lib/api-client";
import { getAuthTokenCookie } from "@/lib/auth";

export type GenerateCourseMetadataResponse = {
  title?: string;
  description?: string;
  audience?: string;
  goal?: string;
  [key: string]: unknown;
};

export type GenerateCourseMetadataArgs = {
  files?: File[];
  text?: string;
  urls?: string;
};

export async function createAiCourseCreationApi(
  args: GenerateCourseMetadataArgs
): Promise<GenerateCourseMetadataResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const form = new FormData();

  // Append files as array
  if (args.files && args.files.length > 0) {
    args.files.forEach((file) => {
      form.append("files[]", file);
    });
  }

  // Append text
  if (args.text) {
    form.append("text", args.text);
  }

  // Append urls
  if (args.urls) {
    form.append("urls", args.urls);
  }

  const res = await fetch(`${API_BASE_URL}/api/course/metadata`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}
