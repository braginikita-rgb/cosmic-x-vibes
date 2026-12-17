import { z } from "zod";

export const presaleQueueSchema = z.object({
  artist: z.literal("rocket-lildrughill"),
  email: z.string().trim().email().max(254),
  lang: z.enum(["ru", "en"]),
});

export type PresaleQueueInput = z.infer<typeof presaleQueueSchema>;
