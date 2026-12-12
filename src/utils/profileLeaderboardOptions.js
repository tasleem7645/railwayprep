import { RRB_ZONES } from './cutoffCalculator';

/**
 * Shared profile options for the zone / category / gender leaderboard
 * (Batch C). Values match the profiles table check constraints exactly:
 * zone codes come from the existing RRB_ZONES list (minus the ALL entry),
 * category and gender use the stored codes below. `prefer_not_to_say`
 * and null both mean "not shared" and never appear in a filtered ranking.
 */
export const PREFER_NOT_TO_SAY = 'prefer_not_to_say';

export const PROFILE_ZONE_OPTIONS = RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => ({
  value: z.code,
  label: `RRB ${z.name}`,
}));

export const PROFILE_CATEGORY_OPTIONS = [
  { value: 'UR', label: 'UR (General)' },
  { value: 'OBC', label: 'OBC' },
  { value: 'EWS', label: 'EWS' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
];

export const PROFILE_GENDER_OPTIONS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
];

export function zoneLabel(code) {
  if (!code || code === PREFER_NOT_TO_SAY) return null;
  return PROFILE_ZONE_OPTIONS.find((z) => z.value === code)?.label || code;
}

export function isSharedValue(value) {
  return Boolean(value) && value !== PREFER_NOT_TO_SAY;
}
