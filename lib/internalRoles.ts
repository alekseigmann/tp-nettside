export const INTERNAL_ROLE_VALUES = [
  "Leder",
  "Nestleder",
  "Mentor",
  "IT",
  "IT-sjef",
  "Bedrift",
  "Bedriftsjef",
  "Næringslivssjef",
  "Salg",
  "Planlegging",
  "Økonomi",
  "Økonomiansvarlig",
  "Prosjekt",
  "Prosjektsjef",
  "MF",
  "Markedsføringssjef",
  "HR",
  "HR-sjef",
] as const;

export type InternalRoleValue = (typeof INTERNAL_ROLE_VALUES)[number];
