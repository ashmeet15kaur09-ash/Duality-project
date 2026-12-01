import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDistance(km: number): string {
  if (km < 0.1) {
    return `${Math.max(5, Math.round(km * 1000))} m`;
  }
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export function formatOverlapDuration(months: number): string {
  if (months <= 0) return 'Brief window';
  if (months < 1) return 'Less than a month';
  if (months === 1) return '1 month';
  if (months < 12) return `${Math.round(months)} months`;
  const years = Math.floor(months / 12);
  const rem = Math.round(months % 12);
  if (rem === 0) return years === 1 ? '1 year' : `${years} years`;
  return `${years} yr${years > 1 ? 's' : ''} ${rem} mo`;
}

export function formatDateRange(
  start: string | null | undefined,
  end: string | null | undefined,
  isOngoing?: boolean
): string {
  const s = start?.trim() || 'Unknown';
  if (isOngoing) return `${s} – Present`;
  const e = end?.trim();
  if (!e || e === s) return s;
  return `${s} – ${e}`;
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export function generateInviteCode(username: string): string {
  const clean = username.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'THREAD';
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RED-${clean}-${suffix}`;
}
