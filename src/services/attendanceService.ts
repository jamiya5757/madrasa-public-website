/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase } from '../lib/supabase';
import { AttendanceMember, AttendanceFetchResult } from '../types/attendance';

/**
 * Natural numerical sorter for unique codes (e.g. JAMU-STD-01, JAMU-STD-10, JAMU-STD-11, JAMU-STF-01, JAMU-STF-10).
 */
export function compareUniqueCodes(codeA: string, codeB: string): number {
  if (!codeA && !codeB) return 0;
  if (!codeA) return 1;
  if (!codeB) return -1;

  const cleanA = codeA.trim();
  const cleanB = codeB.trim();

  const regex = /^([A-Za-z-]+?)(\d+)$/;
  const matchA = cleanA.match(regex);
  const matchB = cleanB.match(regex);

  if (matchA && matchB) {
    const prefixA = matchA[1].toUpperCase();
    const prefixB = matchB[1].toUpperCase();

    if (prefixA !== prefixB) {
      return prefixA.localeCompare(prefixB);
    }

    const numA = parseInt(matchA[2], 10);
    const numB = parseInt(matchB[2], 10);
    return numA - numB;
  }

  return cleanA.localeCompare(cleanB, 'bn', { numeric: true, sensitivity: 'base' });
}

/**
 * Converts numbers/strings to Bengali digits (e.g., 75 -> ৭৫, 0 -> ০).
 */
export function toBengaliDigits(num: number | string): string {
  if (num === null || num === undefined) return '';
  return String(num).replace(/\d/g, (w) => '০১২৩৪৫৬৭৮৯'[parseInt(w, 10)]);
}

/**
 * Converts ISO/date string to Bengali readable date and time (e.g., "২৫ মে, ২০২৬, সকাল ১০:১৫").
 */
export function formatBengaliDateTime(dateStr?: string | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;

    const toBnDigits = (num: number | string) =>
      String(num).replace(/\d/g, (w) => '০১২৩৪৫۶۷৮۹'[parseInt(w, 10)]);

    const day = d.getDate();
    const monthIdx = d.getMonth();
    const year = d.getFullYear();

    const monthNames = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];

    let hours = d.getHours();
    const minutes = d.getMinutes();
    let period = 'সকাল';

    if (hours >= 12 && hours < 15) {
      period = 'দুপুর';
    } else if (hours >= 15 && hours < 18) {
      period = 'বিকাল';
    } else if (hours >= 18 && hours < 20) {
      period = 'সন্ধ্যা';
    } else if (hours >= 20 || hours < 4) {
      period = 'রাত';
    } else {
      period = 'সকাল';
    }

    const displayHours = hours % 12 === 0 ? 12 : hours % 12;
    const formattedMinutes = minutes < 10 ? `০${toBnDigits(minutes)}` : toBnDigits(minutes);

    return `${toBnDigits(day)} ${monthNames[monthIdx]} ${toBnDigits(year)}, ${period} ${toBnDigits(displayHours)}:${formattedMinutes}`;
  } catch {
    return dateStr;
  }
}

/**
 * Sample fallback members if database tables are not yet populated or configured.
 */
export const SAMPLE_ATTENDANCE_MEMBERS: AttendanceMember[] = [
  {
    id: 'sample-std-01',
    unique_code: 'JAMU-STD-01',
    name: 'আব্দুল্লাহ আল মামুন',
    guardian_name: 'মোহাম্মদ রফিকুল ইসলাম',
    role: 'student',
    department: 'নূরানী বিভাগ (হিফজ)',
    photo_url: null,
    status: 'IN',
    last_status_change: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: 'sample-std-02',
    unique_code: 'JAMU-STD-02',
    name: 'মুহাম্মদ তোফায়েল আহমেদ',
    guardian_name: 'আব্দুল কুদ্দুস',
    role: 'student',
    department: 'নূরানী বিভাগ (প্লে)',
    photo_url: null,
    status: 'OUT',
    last_status_change: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'sample-std-03',
    unique_code: 'JAMU-STD-03',
    name: 'ইসমাইল হোসেন',
    guardian_name: 'আবুল কালাম',
    role: 'student',
    department: 'নাজেরা বিভাগ',
    photo_url: null,
    status: 'IN',
    last_status_change: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
  {
    id: 'sample-std-10',
    unique_code: 'JAMU-STD-10',
    name: 'মাহমুদুল হাসান',
    guardian_name: 'হাজী শফিকুল ইসলাম',
    role: 'student',
    department: 'কিতাব বিভাগ',
    photo_url: null,
    status: 'IN',
    last_status_change: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
  },
  {
    id: 'sample-std-11',
    unique_code: 'JAMU-STD-11',
    name: 'হাফেজ ওবায়দুল্লাহ',
    guardian_name: 'মাওলানা নোমান আহমেদ',
    role: 'student',
    department: 'হিফজুল কুরআন বিভাগ',
    photo_url: null,
    status: 'OUT',
    last_status_change: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'sample-stf-01',
    unique_code: 'JAMU-STF-01',
    name: 'মাওলানা হাফেজ আব্দুর রহমান',
    guardian_name: null,
    role: 'staff',
    department: 'মুহতামিম ও প্রধান শিক্ষক',
    photo_url: null,
    status: 'IN',
    last_status_change: new Date(Date.now() - 1000 * 60 * 400).toISOString(),
  },
  {
    id: 'sample-stf-02',
    unique_code: 'JAMU-STF-02',
    name: 'মাওলানা মোঃ ইব্রাহিম খলিল',
    guardian_name: null,
    role: 'staff',
    department: 'সহকারী শিক্ষক (নূরানী)',
    photo_url: null,
    status: 'OUT',
    last_status_change: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'sample-stf-10',
    unique_code: 'JAMU-STF-10',
    name: 'হাফেজ ক্বারী বিলাল হোসেন',
    guardian_name: null,
    role: 'staff',
    department: 'মুয়াল্লিম (হিফজ বিভাগ)',
    photo_url: null,
    status: 'IN',
    last_status_change: new Date(Date.now() - 1000 * 60 * 250).toISOString(),
  },
  {
    id: 'sample-stf-11',
    unique_code: 'JAMU-STF-11',
    name: 'মোঃ আজহারুল ইসলাম',
    guardian_name: null,
    role: 'staff',
    department: 'অফিস সহকারী ও গেট ইনচার্জ',
    photo_url: null,
    status: 'IN',
    last_status_change: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
];

export const attendanceService = {
  /**
   * Fetches member profiles from public.gate_members and their latest entry/exit records from public.gate_logs.
   */
  async getAttendanceData(): Promise<AttendanceFetchResult> {
    try {
      let rlsError = false;
      let rlsErrorMessage: string | null = null;

      // 1. Fetch gate_members
      const { data: membersData, error: membersErr } = await supabase
        .from('gate_members')
        .select('*');

      if (membersErr) {
        console.warn('Note while fetching gate_members from Supabase:', membersErr.message);
        if (
          membersErr.code === '42501' ||
          membersErr.message?.toLowerCase().includes('policy') ||
          membersErr.message?.toLowerCase().includes('permission') ||
          membersErr.message?.toLowerCase().includes('denied')
        ) {
          rlsError = true;
          rlsErrorMessage = membersErr.message;
        }
      }

      // 2. Fetch gate_logs
      let logsData: any[] = [];
      const { data: rawLogs, error: logsErr } = await supabase
        .from('gate_logs')
        .select('*');

      if (logsErr) {
        console.warn('Note while fetching gate_logs from Supabase:', logsErr.message);
        if (
          logsErr.code === '42501' ||
          logsErr.message?.toLowerCase().includes('policy') ||
          logsErr.message?.toLowerCase().includes('permission') ||
          logsErr.message?.toLowerCase().includes('denied')
        ) {
          rlsError = true;
          rlsErrorMessage = rlsErrorMessage || logsErr.message;
        }
      } else if (rawLogs) {
        logsData = rawLogs;
      }

      // If database has no members or tables don't exist yet, return sample data with appropriate status
      if (!membersData || membersData.length === 0) {
        // Return sorted sample data
        const sortedSample = [...SAMPLE_ATTENDANCE_MEMBERS].sort((a, b) =>
          compareUniqueCodes(a.unique_code, b.unique_code)
        );

        return {
          members: sortedSample,
          isSampleData: true,
          rlsError,
          rlsErrorMessage: rlsError
            ? rlsErrorMessage || 'Supabase RLS policy restricts public SELECT access on gate_members / gate_logs.'
            : null,
        };
      }

      // 3. Map logs to latest log per member
      // Key can be member_id, unique_code, or gate_member_id
      const latestLogMap = new Map<string, any>();

      logsData.forEach((log) => {
        const key = String(
          log.member_id || log.gate_member_id || log.unique_code || log.code || ''
        ).trim();

        if (!key) return;

        const logTimeStr = log.timestamp || log.created_at || log.log_time || log.updated_at || '';
        const logTime = new Date(logTimeStr).getTime() || 0;

        const existing = latestLogMap.get(key);
        if (!existing) {
          latestLogMap.set(key, { ...log, _calculatedTime: logTime });
        } else {
          if (logTime > existing._calculatedTime) {
            latestLogMap.set(key, { ...log, _calculatedTime: logTime });
          }
        }
      });

      // 4. Transform raw members into AttendanceMember
      const members: AttendanceMember[] = membersData.map((m: any) => {
        const idStr = String(m.id || m.unique_code || '').trim();
        const codeStr = String(
          m.unique_code || m.member_code || m.code || m.id || ''
        ).trim();
        const nameStr = m.name || m.full_name || m.member_name || 'নাম নেই';
        const guardianStr = m.guardian_name || m.father_name || m.guardian || null;

        // Role mapping: student vs staff
        let roleType: 'student' | 'staff' = 'student';
        const rawRole = String(m.role || m.type || m.member_type || '').toLowerCase();
        if (
          rawRole.includes('stf') ||
          rawRole.includes('staff') ||
          rawRole.includes('teacher') ||
          rawRole.includes('শিক্ষক') ||
          rawRole.includes('স্টাফ') ||
          codeStr.toUpperCase().startsWith('JAMU-STF')
        ) {
          roleType = 'staff';
        } else if (
          rawRole.includes('std') ||
          rawRole.includes('student') ||
          rawRole.includes('ছাত্র') ||
          codeStr.toUpperCase().startsWith('JAMU-STD')
        ) {
          roleType = 'student';
        }

        const deptStr = m.department || m.designation || m.class_name || m.role_title || null;
        const photoStr = m.photo_url || m.avatar_url || m.image_url || null;

        // Find matching latest log
        const matchedLog =
          latestLogMap.get(idStr) ||
          latestLogMap.get(codeStr) ||
          (m.id ? latestLogMap.get(String(m.id)) : null);

        let status: 'IN' | 'OUT' = 'IN'; // Defaulting to IN / ভেতরে আছেন if no log exists yet
        let lastStatusChange: string | null = null;

        if (matchedLog) {
          const logStatusRaw = String(
            matchedLog.status || matchedLog.action || matchedLog.direction || matchedLog.event_type || ''
          ).toUpperCase();

          if (
            logStatusRaw === 'OUT' ||
            logStatusRaw === 'EXIT' ||
            logStatusRaw === 'OUTSIDE' ||
            logStatusRaw === 'বাইরে'
          ) {
            status = 'OUT';
          } else {
            status = 'IN';
          }

          lastStatusChange =
            matchedLog.timestamp ||
            matchedLog.created_at ||
            matchedLog.log_time ||
            matchedLog.updated_at ||
            null;
        }

        return {
          id: idStr || codeStr,
          unique_code: codeStr,
          name: nameStr,
          guardian_name: guardianStr,
          role: roleType,
          department: deptStr,
          photo_url: photoStr,
          status,
          last_status_change: lastStatusChange,
        };
      });

      // 5. Sort members numerically by unique code
      members.sort((a, b) => compareUniqueCodes(a.unique_code, b.unique_code));

      return {
        members,
        isSampleData: false,
        rlsError,
        rlsErrorMessage,
      };
    } catch (err: any) {
      console.error('Error in attendanceService.getAttendanceData:', err);
      // Fallback to sample data on failure
      const sortedSample = [...SAMPLE_ATTENDANCE_MEMBERS].sort((a, b) =>
        compareUniqueCodes(a.unique_code, b.unique_code)
      );

      return {
        members: sortedSample,
        isSampleData: true,
        rlsError: true,
        rlsErrorMessage: err?.message || 'Error executing attendance query',
      };
    }
  },
};
