/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  Phone,
  MapPin,
  AlertCircle,
  RefreshCw,
  UserX,
  Tag,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { StaffMember, StaffCategory } from '../types/staff';
import { staffService } from '../services/staffService';

export const StaffPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [categories, setCategories] = useState<StaffCategory[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchStaffData = async (isMounted = true) => {
    try {
      if (isMounted) {
        setLoading(true);
        setErrorMsg(null);
      }
      const res = await staffService.getStaffMembers();
      if (isMounted) {
        setStaffMembers(res?.staffMembers || []);
        setCategories(res?.categories || []);
      }
    } catch (err: any) {
      console.error('Error in StaffPage fetchStaffData:', err);
      if (isMounted) {
        setErrorMsg(
          err?.message || 'শিক্ষক ও স্টাফ তালিকা লোড করতে সমস্যা হয়েছে।'
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    let mounted = true;
    fetchStaffData(mounted);
    return () => {
      mounted = false;
    };
  }, []);

  // Strict category filter matching by category ID
  const filteredStaff = useMemo(() => {
    if (activeCategory === 'all' || !activeCategory) {
      return staffMembers;
    }

    const selectedCatId = String(activeCategory).trim();

    return staffMembers.filter((staff) => {
      if (!staff.category_ids || staff.category_ids.length === 0) {
        return false;
      }
      return staff.category_ids.some(
        (cid) => String(cid).trim() === selectedCatId
      );
    });
  }, [activeCategory, staffMembers]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Header Banner & Hadith Verse */}
      <div className="text-center space-y-2">
        <div className="islamic-divider">
          <span className="font-arabic text-xl sm:text-2xl text-amber-700 tracking-wider select-none font-normal">
            إِنَّمَا بُعِثْتُ مُعَلِّماً
          </span>
        </div>
        <h1 className="font-serif-bn text-xl sm:text-2xl lg:text-3xl font-bold text-[#073D28] pt-1">
          শিক্ষক ও কর্মকর্তা-কর্মচারীবৃন্দ
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto font-medium">
          জামিয়া আরাবিয়া মদিনাতুল উলুম রাখালিয়াচালা মাদরাসার সম্মানিত শিক্ষক ও কর্মকর্তা-কর্মচারীদের বিবরণী
        </p>
      </div>

      {/* 2. Horizontal Pill-Style Category Filter Tabs */}
      <div className="flex justify-center">
        <nav
          aria-label="স্টাফ ক্যাটাগরি ফিল্টার"
          className="inline-flex items-center gap-1 sm:gap-1.5 p-1.5 sm:p-2 rounded-2xl bg-stone-200/70 border border-stone-300/60 shadow-2xs max-w-full overflow-x-auto no-scrollbar shrink-0"
        >
          {/* 'সকল' (All) Tab */}
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-[40px] flex items-center justify-center ${
              activeCategory === 'all'
                ? 'bg-[#073D28] text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-900 hover:bg-stone-300/50'
            }`}
          >
            সকল
          </button>

          {/* Dynamic Categories sorted by display_order ascending */}
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-[40px] flex items-center justify-center ${
                  isActive
                    ? 'bg-[#073D28] text-white shadow-xs'
                    : 'text-stone-700 hover:text-stone-900 hover:bg-stone-300/50'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 3. Main Staff Cards Display Area */}
      <div>
        {loading ? (
          /* Loading Skeletons State */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-4 animate-pulse flex flex-col items-center text-center"
              >
                <div className="w-24 h-24 rounded-full bg-stone-200" />
                <div className="w-3/4 h-5 bg-stone-200 rounded-md" />
                <div className="w-1/2 h-4 bg-stone-200 rounded-md" />
                <div className="w-1/3 h-6 bg-stone-200 rounded-full" />
                <div className="w-2/3 h-4 bg-stone-200 rounded-md" />
                <div className="w-4/5 h-8 bg-stone-200 rounded-lg" />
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
              <h3 className="font-bold text-base sm:text-lg">তালিকাগত তথ্য লোড করতে ব্যর্থ হয়েছে</h3>
              <p className="text-xs sm:text-sm text-rose-800">{errorMsg}</p>
            </div>
            <button
              type="button"
              onClick={() => fetchStaffData(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              <RefreshCw className="w-4 h-4" />
              <span>পুনরায় চেষ্টা করুন</span>
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          /* Empty State */
          <div className="bg-[#FFFFFF] rounded-2xl border border-stone-200/90 p-8 sm:p-12 text-center space-y-4 max-w-lg mx-auto shadow-2xs">
            <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
              <UserX className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base sm:text-lg text-stone-800 font-serif-bn">
                কোনো তথ্য পাওয়া যায়নি
              </h3>
              <p className="text-xs sm:text-sm text-stone-600">
                বর্তমানে এই ক্যাটাগরিতে কোনো নিবন্ধিত শিক্ষক বা স্টাফ সদস্য নেই।
              </p>
            </div>
          </div>
        ) : (
          /* Staff Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredStaff.map((staff) => (
              <StaffCard key={staff.id || staff.staff_code} staff={staff} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface StaffCardProps {
  staff: StaffMember;
}

/**
 * Parses address into a structured 2x2 grid when comma/semicolon delimited.
 */
function parseAddressGrid(addressStr?: string | null): {
  isGrid: boolean;
  row1: [string, string];
  row2: [string, string];
  fallbackText?: string;
} {
  if (!addressStr || addressStr.trim() === '') {
    return { isGrid: false, row1: ['', ''], row2: ['', ''] };
  }

  const cleanStr = addressStr.trim();
  const parts = cleanStr.split(/[,;|]+/).map((p) => p.trim()).filter(Boolean);

  if (parts.length >= 4) {
    return {
      isGrid: true,
      row1: [parts[0], parts[1]],
      row2: [parts[2], parts[3]],
    };
  }

  if (parts.length === 3) {
    return {
      isGrid: true,
      row1: [parts[0], parts[1]],
      row2: [parts[2], ''],
    };
  }

  if (parts.length === 2) {
    return {
      isGrid: true,
      row1: [parts[0], parts[1]],
      row2: ['', ''],
    };
  }

  return {
    isGrid: false,
    row1: ['', ''],
    row2: ['', ''],
    fallbackText: cleanStr,
  };
}

const StaffCard: React.FC<StaffCardProps> = ({ staff }) => {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = (phoneStr: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(phoneStr);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = phoneStr;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatWhatsAppNumber = (phoneStr: string): string => {
    if (!phoneStr) return '';
    let digits = phoneStr.replace(/\D/g, '');
    if (digits.startsWith('0')) {
      digits = '88' + digits;
    }
    return digits;
  };

  const hasAddress = Boolean(staff.address && staff.address.trim() !== '');
  const hasPhone = Boolean(staff.phone && staff.phone.trim() !== '');
  const parsedAddr = parseAddressGrid(staff.address);

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#073D28]/20 hover:border-[#073D28]/40 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col items-center text-center justify-between space-y-4 group">
      {/* Top Section: Photo & Identity */}
      <div className="flex flex-col items-center space-y-3 w-full">
        {/* Rounded Profile Photo */}
        <div className="relative shrink-0">
          {staff.photo_url && !imgError ? (
            <img
              src={staff.photo_url}
              alt={staff.staff_name}
              onError={() => setImgError(true)}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-3 border-amber-600/30 shadow-xs transition-transform group-hover:scale-103"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-emerald-950/10 border-3 border-amber-600/30 flex items-center justify-center text-[#073D28] shadow-xs">
              <User className="w-12 h-12 text-[#073D28]/70" />
            </div>
          )}
        </div>

        {/* Staff Name */}
        <div className="space-y-1 w-full px-2">
          <h2 className="font-serif-bn font-bold text-lg sm:text-xl text-[#073D28] leading-snug">
            {staff.staff_name}
          </h2>

          {/* Designation */}
          {staff.designation && (
            <p className="text-xs sm:text-sm font-semibold text-amber-800 leading-normal">
              {staff.designation}
            </p>
          )}
        </div>

        {/* Category Badges */}
        {staff.categories && staff.categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
            {staff.categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#073D28] border border-emerald-200/80 text-[11px] font-semibold"
              >
                <Tag className="w-3 h-3 text-amber-600" />
                <span>{cat.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Section: Address (2x2 Grid) & Icon-Only Action Buttons */}
      {(hasAddress || hasPhone) && (
        <div className="w-full pt-3 border-t border-stone-100 space-y-3">
          {/* Formatted Address (2x2 Grid with dark, highly readable text) */}
          {hasAddress && (
            <div className="w-full space-y-1.5 bg-stone-50/90 p-2.5 sm:p-3 rounded-xl border border-stone-200/70 text-[#1C1917]">
              <div className="flex items-center justify-center gap-1.5 text-amber-800 font-bold text-xs pb-1 border-b border-stone-200/60">
                <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>ঠিকানা</span>
              </div>

              {parsedAddr.isGrid ? (
                <div className="grid grid-cols-2 gap-1.5 text-center pt-0.5">
                  {/* Row 1 */}
                  {parsedAddr.row1[0] ? (
                    <div className="bg-white py-1 px-1.5 rounded-lg border border-stone-200/80 text-xs sm:text-sm font-semibold text-stone-900 leading-tight">
                      {parsedAddr.row1[0]}
                    </div>
                  ) : <div />}

                  {parsedAddr.row1[1] ? (
                    <div className="bg-white py-1 px-1.5 rounded-lg border border-stone-200/80 text-xs sm:text-sm font-semibold text-stone-900 leading-tight">
                      {parsedAddr.row1[1]}
                    </div>
                  ) : <div />}

                  {/* Row 2 */}
                  {parsedAddr.row2[0] ? (
                    <div className="bg-white py-1 px-1.5 rounded-lg border border-stone-200/80 text-xs sm:text-sm font-semibold text-stone-900 leading-tight">
                      {parsedAddr.row2[0]}
                    </div>
                  ) : <div />}

                  {parsedAddr.row2[1] ? (
                    <div className="bg-white py-1 px-1.5 rounded-lg border border-stone-200/80 text-xs sm:text-sm font-semibold text-stone-900 leading-tight">
                      {parsedAddr.row2[1]}
                    </div>
                  ) : <div />}
                </div>
              ) : (
                <p className="text-center text-xs sm:text-sm font-semibold text-stone-900 leading-relaxed pt-0.5 whitespace-pre-line">
                  {parsedAddr.fallbackText || staff.address}
                </p>
              )}
            </div>
          )}

          {/* 3 Icon-Only Action Buttons (Call, Copy, WhatsApp) */}
          {hasPhone && (
            <div className="grid grid-cols-3 gap-2 w-full pt-1">
              {/* 1. Call Icon Button */}
              <a
                href={`tel:${staff.phone!.trim()}`}
                className="py-2.5 px-3 rounded-xl bg-[#073D28] hover:bg-[#052e1e] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs min-h-[40px] group/btn"
                title="কল করুন"
                aria-label="কল করুন"
              >
                <Phone className="w-4.5 h-4.5 text-amber-300 transition-transform group-hover/btn:scale-110" />
              </a>

              {/* 2. Copy Icon Button */}
              <button
                type="button"
                onClick={() => handleCopy(staff.phone!.trim())}
                className={`py-2.5 px-3 rounded-xl active:scale-95 flex items-center justify-center transition-all cursor-pointer shadow-2xs min-h-[40px] group/btn ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-200 hover:bg-stone-300 text-stone-800'
                }`}
                title={copied ? 'নম্বর কপি হয়েছে!' : 'নম্বর কপি করুন'}
                aria-label={copied ? 'নম্বর কপি হয়েছে!' : 'নম্বর কপি করুন'}
              >
                {copied ? (
                  <Check className="w-5 h-5 text-white animate-in zoom-in duration-150" />
                ) : (
                  <Copy className="w-4.5 h-4.5 text-stone-700 transition-transform group-hover/btn:scale-110" />
                )}
              </button>

              {/* 3. WhatsApp Icon Button */}
              <a
                href={`https://wa.me/${formatWhatsAppNumber(staff.phone!.trim())}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs min-h-[40px] group/btn"
                title="হোয়াটসঅ্যাপে মেসেজ পাঠান"
                aria-label="হোয়াটসঅ্যাপে মেসেজ পাঠান"
              >
                <MessageCircle className="w-5 h-5 text-white transition-transform group-hover/btn:scale-110" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
