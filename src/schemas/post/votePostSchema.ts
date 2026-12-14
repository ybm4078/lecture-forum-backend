import { z } from "zod";

export const votePostSchema = z.object({
    option: z.union([z.literal(1), z.literal(2)]),

});

export type votePostInputType = z.infer<typeof votePostSchema>;
