import type { RiskProfile } from "@/lib/types";

export function calculateSecurityScore(profile: RiskProfile): number {
  const baseScore = 100;
  const weakPasswordPenalty = profile.weakPasswords * 10;
  const darkWebPenalty = profile.darkWebLeaks * 20;

  return Math.max(0, baseScore - weakPasswordPenalty - darkWebPenalty);
}
