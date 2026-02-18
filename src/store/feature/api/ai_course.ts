import { API_BASE_URL } from "@/lib/api-client";
import { getAuthTokenCookie } from "@/lib/auth";
import { apiPost } from "@/lib/api-client";

export type GenerateCourseMetadataResponse = {
  title?: string;
  description?: string;
  audience?: string;
  goal?: string;
  fileIds?: string[];
  summarizedExtractedText?: string;
  sessionId?: string;
  [key: string]: unknown;
};

export type GenerateCourseMetadataArgs = {
  files?: File[];
  text?: string;
  urls?: string;
};

export type GenerateCourseOutlineArgs = {
  metadata: {
    title: string;
    description?: string;
    audience?: string;
    goal?: string;
    fileIds?: string[];
    text?: string;
    summarizedExtractedText?: string;
    urls?: string[];
  };
  sessionId?: string;
  optional?: {
    desiredLessons?: number;
    tone?: string;
    language?: string;
    courseType?: string;
  };
};

export type GenerateCourseOutlineResponse = {
  title?: string;
  description?: string;
  lessons?: Array<{
    title: string;
    description: string;
  }>;
  sessionId?: string;
  [key: string]: unknown;
};

export async function createAiCourseCreationApi(
  args: GenerateCourseMetadataArgs
): Promise<GenerateCourseMetadataResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const form = new FormData();

  // Append files - multiple entries with same key are interpreted as array by most backends
  if (args.files && args.files.length > 0) {
    args.files.forEach((file) => {
      form.append("files", file);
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

export async function generateCourseOutlineApi(
  args: GenerateCourseOutlineArgs
): Promise<GenerateCourseOutlineResponse> {
  return apiPost<GenerateCourseOutlineResponse>("/course/outline", args);
}

export type GenerateFullCourseArgs = {
  metadata: {
    title: string;
    description?: string;
    audience?: string;
    goal?: string;
    fileIds?: string[];
    text?: string;
    summarizedExtractedText?: string;
    urls?: string[];
  };
  outline: {
    lessons: Array<{
      title: string;
      description: string;
    }>;
  };
  sessionId?: string;
  questionsPerLesson?: number;
  generateImages?: boolean;
};

export type GenerateFullCourseResponse = {
  id?: string;
  courseId?: string;
  [key: string]: unknown;
};

export async function generateFullCourseApi(
  args: GenerateFullCourseArgs
): Promise<GenerateFullCourseResponse> {
  return apiPost<GenerateFullCourseResponse>("/course/full-course", args);
}
