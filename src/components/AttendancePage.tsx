/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Building2,
  LogOut,
  Search,
  User,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Database,
  Copy,
  Check,
  X,
  UserCheck,
  GraduationCap,
  Briefcase,
  Clock,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { AttendanceMember } from '../types/attendance';
import {
  attendanceService,
  formatBengaliDateTime,
  compareUniqueCodes,
  toBengaliDigits,
} from '../services/attendanceService';

export const AttendancePage: React.FC = () => {
  const [members, setMembers] = useState<AttendanceMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSampleData, setIsSampleData] = useState<boolean>(false);
  const [rlsError, setRlsError] = useState<boolean>(false);
  const [rlsErrorMessage, setRlsErrorMessage] = useState<string | null>(null);
  const [showSqlHelp, setShowSqlHelp] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Filters state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in' | 'out'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'staff'>('all');

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await attendanceService.getAttendanceData();
      setMembers(res.members || []);
      setIsSampleData(res.isSampleData);
      setRlsError(res.rlsError);
      setRlsErrorMessage(res.rlsErrorMessage || null);
    } catch (err: any) {
      console.error('Error fetching attendance data:', err);
      setErrorMsg(err?.message || 'উপস্থিতি ও হাজিরা তথ্য লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Summary counters
  const totalCount = members.length;
  const insideCount = members.filter((m) => m.status === 'IN').length;
  const outsideCount = members.filter((m) => m.status === 'OUT').length;

  // Filtered members list
  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return members
      .filter((member) => {
        // 1. Search query matching: Name, Unique Code, or Guardian Name
        if (q) {
          const matchName = member.name.toLowerCase().includes(q);
          const matchCode = member.unique_code.toLowerCase().includes(q);
          const matchGuardian = member.guardian_name ? member.guardian_name.toLowerCase().includes(q) : false;
          const matchDept = member.department ? member.department.toLowerCase().includes(q) : false;

          if (!matchName && !matchCode && !matchGuardian && !matchDept) {
            return false;
          }
        }

        // 2. Status filter matching
        if (statusFilter === 'in' && member.status !== 'IN') {
          return false;
        }
        if (statusFilter === 'out' && member.status !== 'OUT') {
          return false;
        }

        // 3. Role filter matching
        if (roleFilter === 'student' && member.role !== 'student') {
          return false;
        }
        if (roleFilter === 'staff' && member.role !== 'staff') {
          return false;
        }

        return true;
      })
      .sort((a, b) => compareUniqueCodes(a.unique_code, b.unique_code));
  }, [members, searchQuery, statusFilter, roleFilter]);

  // Supabase RLS Policy SQL Snippet
  const rlsSqlSnippet = `-- Run this SQL in Supabase SQL Editor to grant public SELECT access for attendance:
ALTER TABLE public.gate_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gate_logs ENABLE ROW LEVEL SECURITY;

-- Grant public read access to gate_members
CREATE POLICY "Allow public read access on gate_members"
ON public.gate_members
FOR SELECT
TO anon, authenticated
USING (true);

-- Grant public read access to gate_logs
CREATE POLICY "Allow public read access on gate_logs"
ON public.gate_logs
FOR SELECT
TO anon, authenticated
USING (true);`;

  const copySqlToClipboard = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(rlsSqlSnippet);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = rlsSqlSnippet;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="space-y-4 sm:space-y-4.5">
      {/* 1. Header Banner & Hadith / Ayah */}
      <div className="text-center space-y-2">
        <div className="islamic-divider">
          <span className="font-arabic text-xl sm:text-2xl text-amber-700 tracking-wider select-none font-normal">
            بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا
          </span>
        </div>
        <div className="flex items-center justify-center pt-0.5">
          <h1 className="font-serif-bn text-2xl sm:text-3xl font-bold text-[#073D28]">
            হাজিরা (গেট পাস ও উপস্থিতি)
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto font-medium leading-relaxed">
          জামিয়া আরাবিয়া মদিনাতুল উলুম রাখালিয়াচালা মাদরাসার শিক্ষার্থী, শিক্ষক ও স্টাফদের প্রতিষ্ঠানে উপস্থিতি ও অবস্থানের সর্বশেষ তথ্য
        </p>
      </div>

      {/* 2. Top Summary Counters (Clickable Interactive Filter Buttons) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {/* Total Members Counter (Filter: All) */}
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`rounded-2xl border p-4 sm:p-4.5 shadow-2xs flex items-center justify-between text-left transition-all cursor-pointer active:scale-98 ${
            statusFilter === 'all'
              ? 'bg-stone-50 border-[#073D28] ring-2 ring-[#073D28]/25 shadow-xs'
              : 'bg-white border-stone-200/90 hover:border-[#073D28]/40 hover:bg-stone-50/50'
          }`}
          title="সকল সদস্য দেখতে ক্লিক করুন"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
              <span>মোট সদস্য</span>
              {statusFilter === 'all' && (
                <span className="text-[10px] font-extrabold text-[#073D28] bg-emerald-100 px-1.5 py-0.2 rounded-full">
                  সক্রিয়
                </span>
              )}
            </span>
            <div className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif-bn">
              {toBengaliDigits(totalCount)} <span className="text-xs text-stone-500 font-normal font-sans">জন</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-700 border border-stone-200/80">
            <Users className="w-6 h-6 text-[#073D28]" />
          </div>
        </button>

        {/* Inside Counter (Filter: Inside / ভেতরে আছেন) */}
        <button
          type="button"
          onClick={() => setStatusFilter('in')}
          className={`rounded-2xl border p-4 sm:p-4.5 shadow-2xs flex items-center justify-between text-left transition-all cursor-pointer active:scale-98 ${
            statusFilter === 'in'
              ? 'bg-emerald-100/90 border-emerald-600 ring-2 ring-emerald-600/30 shadow-xs'
              : 'bg-[#F0FDF4] border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100/50'
          }`}
          title="ভেতরে থাকা সদস্যদের দেখতে ক্লিক করুন"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>ভেতরে আছেন</span>
              {statusFilter === 'in' && (
                <span className="text-[10px] font-extrabold text-emerald-900 bg-emerald-200 px-1.5 py-0.2 rounded-full">
                  সক্রিয়
                </span>
              )}
            </span>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-950 font-serif-bn">
              {toBengaliDigits(insideCount)} <span className="text-xs text-emerald-800 font-normal font-sans">জন</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100/90 flex items-center justify-center text-emerald-800 border border-emerald-300">
            <Building2 className="w-6 h-6 text-emerald-800" />
          </div>
        </button>

        {/* Outside Counter (Filter: Outside / বাইরে আছেন) */}
        <button
          type="button"
          onClick={() => setStatusFilter('out')}
          className={`rounded-2xl border p-4 sm:p-4.5 shadow-2xs flex items-center justify-between text-left transition-all cursor-pointer active:scale-98 ${
            statusFilter === 'out'
              ? 'bg-amber-100/90 border-amber-600 ring-2 ring-amber-600/30 shadow-xs'
              : 'bg-[#FFFBEB] border-amber-200 hover:border-amber-400 hover:bg-amber-100/50'
          }`}
          title="বাইরে থাকা সদস্যদের দেখতে ক্লিক করুন"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-600" />
              <span>বাইরে আছেন</span>
              {statusFilter === 'out' && (
                <span className="text-[10px] font-extrabold text-amber-950 bg-amber-200 px-1.5 py-0.2 rounded-full">
                  সক্রিয়
                </span>
              )}
            </span>
            <div className="text-2xl sm:text-3xl font-bold text-amber-950 font-serif-bn">
              {toBengaliDigits(outsideCount)} <span className="text-xs text-amber-800 font-normal font-sans">জন</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100/90 flex items-center justify-center text-amber-800 border border-amber-300">
            <LogOut className="w-6 h-6 text-amber-800" />
          </div>
        </button>
      </div>

      {/* 3. Expanding Search Bar & Aligned Role Filters */}
      <div className="bg-white rounded-2xl border border-stone-200/90 p-3.5 sm:p-4 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
        {/* Search Bar Input (Expands to fill available space) */}
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
            <Search className="w-4.5 h-4.5 text-stone-500" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম, ইউনিক কোড (যেমন: JAMU-STD-01, JAMU-STF-01) বা অভিভাবকের নাম দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-9 py-2.5 sm:py-2.5 text-xs sm:text-sm bg-stone-50/80 border border-stone-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#073D28] focus:border-transparent transition-all font-medium placeholder:text-stone-400 text-stone-900"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Role Filter Pills ("সব", "ছাত্র", "শিক্ষক / স্টাফ") Aligned in Same Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 shrink-0 justify-start md:justify-end">
          <span className="text-xs font-bold text-stone-600 shrink-0 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5 text-[#073D28]" />
            <span>ভূমিকা:</span>
          </span>
          <button
            type="button"
            onClick={() => setRoleFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap min-h-[36px] ${
              roleFilter === 'all'
                ? 'bg-[#073D28] text-white shadow-2xs'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            সব
          </button>
          <button
            type="button"
            onClick={() => setRoleFilter('student')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap min-h-[36px] flex items-center gap-1.5 ${
              roleFilter === 'student'
                ? 'bg-[#073D28] text-white shadow-2xs'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>ছাত্র</span>
          </button>
          <button
            type="button"
            onClick={() => setRoleFilter('staff')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap min-h-[36px] flex items-center gap-1.5 ${
              roleFilter === 'staff'
                ? 'bg-[#073D28] text-white shadow-2xs'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>শিক্ষক / স্টাফ</span>
          </button>
        </div>
      </div>

      {/* 4. RLS Database Access Banner / Help Accordion */}
      {(rlsError || isSampleData || showSqlHelp) && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 sm:p-5 text-amber-950 space-y-3 shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Database className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-sm sm:text-base text-amber-900">
                  Supabase RLS পাবলিক অ্যাক্সেস গাইডলাইন
                </h3>
                <p className="text-xs text-amber-800 leading-relaxed font-medium">
                  {isSampleData
                    ? 'বর্তমানে প্রদর্শিত ডেটা ডেমো/নমুনা ফরম্যাটে রয়েছে। Supabase ড্যাশবোর্ডে `gate_members` ও `gate_logs` টেবিল থেকে জনসম্মুখে ডেটা পড়ার জন্য RLS (Row Level Security) পলিসি প্রয়োজন।'
                    : 'Supabase পাবলিক সিলেক্ট অ্যাক্সেস সক্রিয় করতে নিচের SQL কমান্ডটি কার্যকর করুন।'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSqlHelp(!showSqlHelp)}
              className="text-xs font-semibold text-amber-800 underline hover:text-amber-950 shrink-0 cursor-pointer"
            >
              {showSqlHelp ? 'SQL হাইড করুন' : 'SQL কোড দেখুন'}
            </button>
          </div>

          {(showSqlHelp || rlsError) && (
            <div className="pt-2 border-t border-amber-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                <span>Supabase SQL Editor - Public Read Policy Script:</span>
                <button
                  type="button"
                  onClick={copySqlToClipboard}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-2xs"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>কপি হয়েছে!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-white" />
                      <span>SQL কপি করুন</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 bg-stone-900 text-emerald-400 text-[11px] sm:text-xs font-mono rounded-xl overflow-x-auto leading-relaxed border border-stone-800 selection:bg-emerald-900 selection:text-white">
                {rlsSqlSnippet}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* 5. Main Member List Display Area */}
      <div>
        {loading ? (
          /* Loading State Skeletons */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-2xs space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-stone-200" />
                  <div className="space-y-2 flex-1">
                    <div className="w-1/3 h-4 bg-stone-200 rounded" />
                    <div className="w-2/3 h-5 bg-stone-200 rounded" />
                  </div>
                </div>
                <div className="w-full h-4 bg-stone-200 rounded" />
                <div className="w-1/2 h-6 bg-stone-200 rounded-full" />
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          /* Error State */
          <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl p-6 sm:p-8 text-center space-y-4 max-w-xl mx-auto">
            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-700">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base sm:text-lg">হাজিরা তথ্য লোড করতে সমস্যা হয়েছে</h3>
              <p className="text-xs sm:text-sm text-rose-800">{errorMsg}</p>
            </div>
            <button
              type="button"
              onClick={fetchAttendance}
              className="inline-flex items-center gap-2 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              <RefreshCw className="w-4 h-4" />
              <span>পুনরায় চেষ্টা করুন</span>
            </button>
          </div>
        ) : filteredMembers.length === 0 ? (
          /* Empty Search Filter State */
          <div className="bg-white rounded-2xl border border-stone-200/90 p-8 sm:p-12 text-center space-y-4 max-w-lg mx-auto shadow-2xs">
            <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
              <Users className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base sm:text-lg text-stone-800 font-serif-bn">
                কোনো সদস্য পাওয়া যায়নি
              </h3>
              <p className="text-xs sm:text-sm text-stone-600">
                আপনার প্রদত্ত অনুসন্ধান বা ফিল্টারের সাথে মিলে এমন কোনো সদস্য পাওয়া যায়নি।
              </p>
            </div>
            {(searchQuery || statusFilter !== 'all' || roleFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setRoleFilter('all');
                }}
                className="px-4 py-2 bg-[#073D28] hover:bg-[#052e1e] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs"
              >
                সব ফিল্টার রিসেট করুন
              </button>
            )}
          </div>
        ) : (
          /* Member Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredMembers.map((member) => (
              <MemberAttendanceCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface MemberCardProps {
  member: AttendanceMember;
}

const MemberAttendanceCard: React.FC<MemberCardProps> = ({ member }) => {
  const [imgError, setImgError] = useState(false);

  const isStudent = member.role === 'student';
  const isInside = member.status === 'IN';

  return (
    <div
      className={`bg-white rounded-2xl border transition-all p-5 shadow-2xs hover:shadow-md flex flex-col justify-between space-y-4 relative group ${
        isInside
          ? 'border-emerald-900/20 hover:border-emerald-600/40'
          : 'border-amber-900/20 hover:border-amber-600/40'
      }`}
    >
      {/* Top Section: Photo & Identity */}
      <div className="space-y-3">
        <div className="flex items-start gap-3.5">
          {/* Photo / Avatar */}
          <div className="relative shrink-0">
            {member.photo_url && !imgError ? (
              <img
                src={member.photo_url}
                alt={member.name}
                onError={() => setImgError(true)}
                className="w-16 h-16 sm:w-18 sm:h-18 rounded-full object-cover border-2 border-amber-600/30 shadow-xs group-hover:scale-103 transition-transform"
              />
            ) : (
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-stone-100 border-2 border-amber-600/30 flex items-center justify-center text-[#073D28] shadow-xs">
                <User className="w-9 h-9 text-[#073D28]/70" />
              </div>
            )}
            {/* Corner Status Dot */}
            <span
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                isInside ? 'bg-emerald-600' : 'bg-amber-600'
              }`}
            />
          </div>

          {/* Member Identity Info */}
          <div className="space-y-1 min-w-0 flex-1">
            {/* Unique Code Tag */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 tracking-tight">
                {member.unique_code}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  isStudent
                    ? 'bg-blue-50 text-blue-900 border border-blue-200'
                    : 'bg-purple-50 text-purple-900 border border-purple-200'
                }`}
              >
                {isStudent ? 'ছাত্র' : 'শিক্ষক / স্টাফ'}
              </span>
            </div>

            {/* Member Name */}
            <h3 className="font-serif-bn font-bold text-base sm:text-lg text-stone-900 leading-snug truncate">
              {member.name}
            </h3>

            {/* Student Guardian Name: বিন [Guardian Name] */}
            {isStudent && member.guardian_name && (
              <p className="text-xs text-amber-900 font-semibold truncate">
                বিন {member.guardian_name}
              </p>
            )}

            {/* Department / Designation */}
            {member.department && (
              <p className="text-xs text-stone-600 font-medium truncate">
                {member.department}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Status Badge & Last Change Timestamp */}
      <div className="pt-3 border-t border-stone-100 space-y-2">
        {/* Status Badge */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
            বর্তমান অবস্থান:
          </span>
          {isInside ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-400 text-xs font-bold shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>ভেতরে আছেন</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-400 text-xs font-bold shadow-2xs">
              <LogOut className="w-3.5 h-3.5 text-amber-700" />
              <span>বাইরে আছেন</span>
            </span>
          )}
        </div>

        {/* Timestamp of last status change */}
        <div className="text-[11px] text-stone-500 font-medium flex items-center justify-between pt-0.5">
          <span className="flex items-center gap-1 text-stone-400">
            <Clock className="w-3 h-3 text-amber-700 shrink-0" />
            <span>সর্বশেষ পরিবর্তন:</span>
          </span>
          <span className="font-semibold text-stone-700 text-right">
            {member.last_status_change
              ? formatBengaliDateTime(member.last_status_change)
              : 'উপস্থিত আছেন'}
          </span>
        </div>
      </div>
    </div>
  );
};
