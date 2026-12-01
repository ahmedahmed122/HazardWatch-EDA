import type { UserProfile } from '../types/risk';
import { DEFAULT_DEPARTMENTS } from './riskScoring';

const STORAGE_KEY = 'hazardwatch_local_profile_v1';

interface StoredLocalProfile {
  uid: string;
  displayName: string;
  department: string;
}

function generateLocalMemberId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36).slice(-4);
  return `member_${ts}_${rand}`;
}

export function sanitizeMemberId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length >= 4 ? cleaned : generateLocalMemberId();
}

export function loadLocalProfile(): UserProfile {
  let stored: Partial<StoredLocalProfile> = {};
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        stored = JSON.parse(raw) as Partial<StoredLocalProfile>;
      }
    } catch {
      // ignore storage errors
    }
  }

  const uid = stored.uid ? sanitizeMemberId(stored.uid) : generateLocalMemberId();
  const displayName =
    typeof stored.displayName === 'string' && stored.displayName.trim()
      ? stored.displayName.trim().slice(0, 120)
      : 'Team Member';
  const department =
    typeof stored.department === 'string' && stored.department.trim()
      ? stored.department.trim().slice(0, 120)
      : DEFAULT_DEPARTMENTS[0];

  const profile: UserProfile = {
    uid,
    displayName,
    email: '',
    photoURL: '',
    role: 'admin',
    approved: true,
    department,
    createdAt: new Date(),
  };

  saveLocalProfile({ uid, displayName, department });
  return profile;
}

export function saveLocalProfile(input: {
  uid: string;
  displayName: string;
  department: string;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredLocalProfile = {
      uid: sanitizeMemberId(input.uid),
      displayName: input.displayName.trim().slice(0, 120) || 'Team Member',
      department: input.department.trim().slice(0, 120) || DEFAULT_DEPARTMENTS[0],
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}
