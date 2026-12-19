export const PLAYER_DOSSIERS = {
  himass: {
    id: 'himass',
    name: 'Himass',
    team: 'PUBG VN All-Stars',
    caseCode: 'FP-2026-HM-01',
    allegation: 'Unverified macro/overlay alert flagged during Match 8 replay review.',
    issuedPenaltyMatches: 4,
    baselinePrecedentMatches: 1,
    priorOffenses: 0,
    evidenceCount: 3,
    slaDurationHours: 48,
  },
  tanvuu: {
    id: 'tanvuu',
    name: 'TanVuu',
    team: 'PUBG VN All-Stars',
    caseCode: 'FP-2026-TV-02',
    allegation: 'Voice comms desync warning escalated to competitive suspension.',
    issuedPenaltyMatches: 6,
    baselinePrecedentMatches: 2,
    priorOffenses: 0,
    evidenceCount: 4,
    slaDurationHours: 72,
  },
};

export function computeDisproportionalityMatrix(dossier) {
  if (!dossier) return null;
  const baseline = Math.max(dossier.baselinePrecedentMatches, 1);
  const ratio = Number((dossier.issuedPenaltyMatches / baseline).toFixed(2));
  const severityTier =
    ratio >= 3 ? 'High Disproportionality' : ratio >= 1.5 ? 'Elevated Review' : 'Proportional';
  const recommendation =
    ratio >= 3
      ? 'Expedite tribunal stay and reduce pending independent replay audit'
      : 'Schedule standard panel hearing';

  return {
    baselineMatches: dossier.baselinePrecedentMatches,
    issuedMatches: dossier.issuedPenaltyMatches,
    disproportionalityRatio: `${ratio}x`,
    severityTier,
    recommendation,
  };
}
