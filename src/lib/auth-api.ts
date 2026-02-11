import { apiPost } from "@/lib/api-client";

export type SetPasswordRequest = {
    email: string;
    password: string;
};

export async function setPassword(body: SetPasswordRequest) {
    return apiPost("/auth/set-password", body);
}
