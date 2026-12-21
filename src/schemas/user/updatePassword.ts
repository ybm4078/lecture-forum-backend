import { z } from "zod";

export const updatePasswordSchema = z.object({
    prevPassword: z.string().min(6),
    nextPassword: z.string().min(6),
});

export type UpdatePasswordInputType = z.infer<typeof updatePasswordSchema>;
