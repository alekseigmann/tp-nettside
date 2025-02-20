import { z } from "zod";

export const GroupSchema = z.object({
  id: z.number().int(),
  parent_group: z.number().int(),
  name: z.string(),
  contact_email: z.string().nullable(),
});

export const CreateGroupSchema = z.object({
  parent_group_name: z.string().nullable(),
  name: z.string(),
  contact_email: z.string().nullable(),
});
