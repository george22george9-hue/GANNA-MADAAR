export type Gender = "female" | "male";

/** Return feminine or masculine Arabic text based on user gender */
export function gText(
  gender: Gender | string | undefined,
  femaleText: string,
  maleText: string
): string {
  return gender === "male" ? maleText : femaleText;
}
