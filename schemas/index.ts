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

export const StudentSchema = z.object({
  id: z.string(),
  firstname: z.string().optional(),
  surname: z.string().optional(),
  email: z.string().email().optional(),
  year: z.number().min(1).max(5).optional(),
  created_at: z.string().optional(),
});

export const StudentRegistrationSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstname: z.string().min(1),
  surname: z.string().min(1),
  year: z.number().min(1).max(5),
  programId: z.number(),
  specializationId: z.number().optional(),
});
