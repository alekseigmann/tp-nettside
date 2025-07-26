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

/**
 * Validation schema for profile forms
 */
export const ProfileFormSchema = z.object({
  firstname: z.string().min(1, "Fornavn er påkrevd"),
  surname: z.string().min(1, "Etternavn er påkrevd"),
  email: z.string().email("Ugyldig e-postadresse"),
  year: z.number().int().min(1).max(5),
  profilePictureUrl: z.string().optional(),
});

export type ProfileFormValues = z.infer<typeof ProfileFormSchema>;

export const ProfileUpdateSchema = z.object({
  userId: z.string(),
  firstname: z.string().optional(),
  surname: z.string().optional(),
  email: z.string().email("Ugyldig e-postadresse").optional(),
  year: z.number().int().min(1).max(5).optional(),
  profilePictureUrl: z.string().url("Ugyldig URL format").optional(),
});

export type ProfileUpdateValues = z.infer<typeof ProfileUpdateSchema>;

/**
 * Validation schema for event forms
 */
export const EventFormSchema = z
  .object({
    title: z
      .string()
      .min(1, "Tittel er påkrevd")
      .max(100, "Tittel kan ikke være lengre enn 100 tegn"),
    description: z
      .string()
      .min(1, "Beskrivelse er påkrevd")
      .max(10000, "Beskrivelse kan ikke være lengre enn 10000 tegn"),
    start_time: z
      .date({
        required_error: "Starttidspunkt er påkrevd",
        invalid_type_error: "Ugyldig dato",
      })
      .refine((date) => date > new Date(), {
        message: "Starttidspunkt må være i fremtiden",
      }),
    end_time: z.date({
      required_error: "Sluttidspunkt er påkrevd",
      invalid_type_error: "Ugyldig dato",
    }),
    location: z
      .string()
      .min(1, "Sted er påkrevd")
      .max(100, "Sted kan ikke være lengre enn 100 tegn"),
    restaurant: z
      .string()
      .min(1, "Restaurant er påkrevd")
      .max(100, "Restaurantnavn kan ikke være lengre enn 100 tegn"),
    company: z.number({
      required_error: "Bedrift er påkrevd",
      invalid_type_error: "Velg en bedrift",
    }),
    company_full_name: z.string(),
    responsible: z.string().optional(),
    responsible_full_name: z.string().optional(),
    active: z.boolean().default(false),
    registration_type: z.enum(["pools", "open"]).default("pools"),
    total_capacity: z.number().positive().nullable().optional(),
    pools: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z.string().nullable().optional(),
          capacity: z.number().int().positive().nullable(),
          activation_date: z.date().nullable(),
          permissions: z.array(
            z.object({
              group_id: z.number(),
              year_restriction: z.number().int().min(1).max(5),
            })
          ),
        })
      )
      .default([]),
  })
  .refine(
    (data) => {
      if (
        data.end_time &&
        data.start_time &&
        data.end_time <= data.start_time
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Sluttidspunkt må være etter starttidspunkt",
      path: ["end_time"],
    }
  )
  .superRefine((data, ctx) => {
    if (data.registration_type === "open") {
      if (!data.total_capacity || data.total_capacity <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Total kapasitet må være et positivt tall.",
          path: ["total_capacity"],
        });
      }
      if (data.pools.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Pools må være tomme for arrangementer som er åpne for alle.",
          path: ["pools"],
        });
      }
    } else if (data.registration_type === "pools") {
      if (data.pools.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Du må opprette minst én påmeldingsgruppe.",
          path: ["pools"],
        });
      }
      if (data.total_capacity) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Total kapasitet skal ikke settes for pool-baserte arrangementer.",
          path: ["total_capacity"],
        });
      }
    }
  });

export type EventFormValues = z.infer<typeof EventFormSchema>;

// Create a schema for event updates with all fields optional
export const EventUpdateSchema = z
  .object({
    id: z.number(),
    data: z
      .object({
        title: z.string().optional(),
        description: z.string().optional(),
        start_time: z.date().optional(),
        end_time: z.date().optional(),
        location: z.string().optional(),
        company: z.number().optional(),
        company_full_name: z.string().optional(),
        responsible: z.string().optional(),
        responsible_full_name: z.string().optional(),
        active: z.boolean().optional(),
        registration_type: z.enum(["pools", "open"]).optional(),
        total_capacity: z.number().positive().nullable().optional(),
        pools: z
          .array(
            z.object({
              id: z.string().optional(),
              name: z.string().nullable().optional(),
              capacity: z.number().int().positive().nullable(),
              activation_date: z.date().nullable(),
              permissions: z.array(
                z.object({
                  group_id: z.number(),
                  year_restriction: z.number().int().min(1).max(5),
                })
              ),
            })
          )
          .optional(),
      })
      .refine(
        (data) => {
          if (
            data.end_time &&
            data.start_time &&
            data.end_time <= data.start_time
          ) {
            return false;
          }
          return true;
        },
        {
          message: "Sluttidspunkt må være etter starttidspunkt",
          path: ["end_time"],
        }
      )
      .superRefine((data, ctx) => {
        if (data.registration_type === "open") {
          if (data.total_capacity === undefined && data.pools) {
            // Not necessarily an error if we are only updating other fields
            return;
          }

          if (
            data.total_capacity !== undefined &&
            data.total_capacity === null
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Total kapasitet kan ikke være null.",
              path: ["total_capacity"],
            });
          }

          if (data.pools && data.pools.length > 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message:
                "Pools må være tomme for arrangementer som er åpne for alle.",
              path: ["pools"],
            });
          }
        } else if (data.registration_type === "pools") {
          if (data.pools && data.pools.length === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Du må opprette minst én påmeldingsgruppe.",
              path: ["pools"],
            });
          }
          if (data.total_capacity) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message:
                "Total kapasitet skal ikke settes for pool-baserte arrangementer.",
              path: ["total_capacity"],
            });
          }
        }
      }),
  })
  .refine(
    (data) => {
      // Allow partial updates without requiring all fields
      return true;
    },
    {
      message: "Invalid update data",
    }
  );

export type EventUpdateValues = z.infer<typeof EventUpdateSchema>;

/**
 * Validation schema for pool forms
 */
export const PoolFormSchema = z.object({
  name: z.string().optional(),
  capacity: z.number().int().positive().optional(),
  activation_date: z.date().optional(),
  permission_group: z.number().optional(),
  year_restriction: z.number().int().min(1).max(5).optional(),
});

export type PoolFormValues = z.infer<typeof PoolFormSchema>;

/**
 * Validation schema for registration forms
 */
export const RegistrationFormSchema = z.object({
  pool: z.string().optional(),
});

export type RegistrationFormValues = z.infer<typeof RegistrationFormSchema>;

/**
 * Validation schema for job ad forms
 */
export const JobadFormSchema = z.object({
  header: z
    .string()
    .min(1, "Tittel er påkrevd")
    .max(100, "Tittel kan ikke være lengre enn 100 tegn"),
  description: z
    .string()
    .min(1, "Beskrivelse er påkrevd")
    .max(10000, "Beskrivelse kan ikke være lengre enn 10000 tegn"),
  position: z
    .string()
    .min(1, "Stillingstype er påkrevd")
    .max(100, "Stillingstype kan ikke være lengre enn 100 tegn"),
  location: z
    .string()
    .min(1, "Sted er påkrevd")
    .max(100, "Sted kan ikke være lengre enn 100 tegn"),
  deadline: z
    .date({
      required_error: "Søknadsfrist er påkrevd",
      invalid_type_error: "Ugyldig dato",
    })
    .refine((date) => date > new Date(), {
      message: "Søknadsfrist må være i fremtiden",
    }),
  company: z.number({
    required_error: "Bedrift er påkrevd",
    invalid_type_error: "Velg en bedrift",
  }),
  contact_info: z
    .string()
    .max(200, "Kontaktinformasjon kan ikke være lengre enn 200 tegn")
    .optional(),
  search_url: z
    .string()
    .url("Ugyldig URL format. Inkluder http:// eller https://")
    .optional()
    .or(z.literal("")),
  industry: z
    .array(z.string())
    .min(1, "Velg minst én bransje")
    .max(5, "Du kan ikke velge mer enn 5 bransjer"),
  year_level: z
    .array(z.number())
    .min(1, "Velg minst ett årstrinn")
    .max(5, "Du kan ikke velge mer enn 5 årstrinn"),
});

export type JobadFormValues = z.infer<typeof JobadFormSchema>;

/**
 * Validation schema for contact forms
 */
export const ContactFormSchema = z.object({
  name: z
    .string()
    .min(1, "Navn er påkrevd")
    .max(100, "Navn kan ikke være lengre enn 100 tegn"),
  email: z.string().min(1, "E-post er påkrevd").email("Ugyldig e-postadresse"),
  message: z
    .string()
    .min(10, "Meldingen må være minst 10 tegn")
    .max(1000, "Meldingen kan ikke være lengre enn 1000 tegn"),
});

export type ContactFormValues = z.infer<typeof ContactFormSchema>;

/**
 * Validation schema for company contact person forms
 */
export const CompanyContactPersonSchema = z.object({
  name: z
    .string()
    .min(1, "Navn er påkrevd")
    .max(100, "Navn kan ikke være lengre enn 100 tegn"),
  email: z.string().min(1, "E-post er påkrevd").email("Ugyldig e-postadresse"),
  phone: z
    .string()
    .length(8, { message: "Telefonnummer må ha lengde 8" })
    .regex(/^[0-9]+$/, { message: "Telefonnummer kan bare inneholde tall" }),
});

export type CompanyContactPersonValues = z.infer<
  typeof CompanyContactPersonSchema
>;

/**
 * Validation schema for penalty forms
 */
export const PenaltySchema = z.object({
  user: z.string().uuid(),
  source_event: z.number(),
  reason: z.string().nullable(),
  weight: z.number().int().positive().default(1).nullable(),
  Event: z
    .object({
      id: z.number().optional(),
      title: z.string().nullable().optional(),
      start_time: z.string().nullable().optional(),
    })
    .optional(),
});

export type Penalty = z.infer<typeof PenaltySchema>;

export const PenaltyFormSchema = z.object({
  source_event: z.string().min(1, "Arrangement er påkrevd"),
  reason: z.string().min(1, "Årsak er påkrevd"),
  weight: z.string().min(1, "Vekt er påkrevd"),
});

export type PenaltyFormValues = z.infer<typeof PenaltyFormSchema>;

export const PenaltyUpdateSchema = z.object({
  user: z.string().uuid(),
  source_event: z.number(),
  reason: z.string().nullable().optional(),
  weight: z.number().int().positive().optional(),
});

export type PenaltyUpdateValues = z.infer<typeof PenaltyUpdateSchema>;

/**
 * Event schema for penalties
 */
export const EventSchema = z.object({
  id: z.number().optional(),
  title: z.string().nullable().optional(),
  start_time: z.string().nullable().optional(),
});

export type Event = z.infer<typeof EventSchema>;
