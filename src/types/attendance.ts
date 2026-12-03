/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GateMember {
  id: string;
  unique_code: string; // e.g. JAMU-STD-01, JAMU-STF-01
  name: string;
  guardian_name?: string | null;
  role: 'student' | 'staff' | string;
  department?: string | null;
  photo_url?: string | null;
  created_at?: string | null;
}

export interface GateLog {
  id: string;
  member_id?: string | null;
  unique_code?: string | null;
  gate_member_id?: string | null;
  status: 'IN' | 'OUT' | string;
  timestamp?: string | null;
  created_at?: string | null;
  log_time?: string | null;
}

export interface AttendanceMember {
  id: string;
  unique_code: string;
  name: string;
  guardian_name: string | null;
  role: 'student' | 'staff';
  department: string | null;
  photo_url: string | null;
  status: 'IN' | 'OUT';
  last_status_change: string | null;
}

export interface AttendanceFetchResult {
  members: AttendanceMember[];
  isSampleData: boolean;
  rlsError: boolean;
  rlsErrorMessage?: string | null;
}
