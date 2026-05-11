import { z } from "zod";

export const PasswordSchema = z.object({
  newPassword: z.string()
    .min(8, { message: "Must contain at least 8 characters." })
    .max(20, { message: "Must be less than or equal to 20 characters." })
    .regex(/[A-Z]/, { message: "Must contain at least one uppercase letter." })
    .regex(/[a-z]/, { message: "Must contain at least one lowercase letter." })
    .regex(/[0-9]/, { message: "Must contain at least one number." })
    .regex(/[^A-Za-z0-9]/, { message: "Must contain at least one special character." }),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export type PasswordFormInputs = z.infer<typeof PasswordSchema>;
