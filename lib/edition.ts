export const editions = ["personal", "enterprise"] as const;

export type Edition = (typeof editions)[number];

export function isEdition(value: unknown): value is Edition {
  return value === "personal" || value === "enterprise";
}

export function editionLabel(edition: Edition) {
  return edition === "enterprise" ? "企业版" : "个人版";
}

export function homeFor(_edition: Edition) {
  return "/";
}
