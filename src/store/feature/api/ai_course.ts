import { apiPost } from "@/lib/api-client";
import { getAuthTokenCookie } from "@/lib/auth";

export async function createAiCourseCreationApi() {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const res = await apiPost(`/course/metadata`, null);
}
