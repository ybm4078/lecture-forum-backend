import { z } from "zod";

export const inquirySchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
});

export type InquiryInputType = z.infer<typeof inquirySchema>;
