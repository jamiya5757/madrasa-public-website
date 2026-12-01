/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase } from '../lib/supabase';
import { StaffCategory, StaffMember } from '../types/staff';

export const staffService = {
  /**
   * Fetches all active staff categories from public.staff_categories ordered by display_order ascending.
   */
  async getCategories(): Promise<StaffCategory[]> {
    try {
      const { data, error } = await supabase
        .from('staff_categories')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) {
        console.warn('Note while fetching staff categories:', error.message);
        return [];
      }

      return (data || []).map((cat: any) => ({
        id: String(cat.id).trim(),
        name: cat.name || cat.title || 'ক্যাটাগরি',
        code: cat.code || null,
        display_order: typeof cat.display_order === 'number' ? cat.display_order : 999,
        description: cat.description || null,
      }));
    } catch (err) {
      console.warn('Failed to get staff categories:', err);
      return [];
    }
  },

  /**
   * Fetches active verified staff members from public.staff_identity_mapping (status = 'ON', verification_state = 'verified',
   * strictly ordered by display_order ascending with staff_code fallback) and strictly attaches category relations.
   */
  async getStaffMembers(): Promise<{ staffMembers: StaffMember[]; categories: StaffCategory[] }> {
    try {
      // 1. Fetch Categories sorted by display_order ascending
      const categories = await this.getCategories();
      const categoryMap = new Map<string, StaffCategory>();
      categories.forEach((cat) => categoryMap.set(String(cat.id).trim(), cat));

      // 2. Fetch Active Verified Staff Records strictly ordered by display_order ascending
      let rawStaff: any[] = [];
      const primaryRes = await supabase
        .from('staff_identity_mapping')
        .select('*')
        .eq('status', 'ON')
        .eq('verification_state', 'verified')
        .order('display_order', { ascending: true, nullsFirst: false })
        .order('staff_code', { ascending: true });

      if (!primaryRes.error && primaryRes.data) {
        rawStaff = primaryRes.data;
      } else {
        // Fallback: fetch without eq filter if status/verification_state casing differs, then filter
        const fallbackRes = await supabase
          .from('staff_identity_mapping')
          .select('*')
          .order('display_order', { ascending: true, nullsFirst: false })
          .order('staff_code', { ascending: true });

        if (!fallbackRes.error && fallbackRes.data) {
          rawStaff = fallbackRes.data.filter((item: any) => {
            const statusOk = !item.status || String(item.status).toUpperCase() === 'ON' || item.status === true;
            const verOk = !item.verification_state || String(item.verification_state).toLowerCase() === 'verified';
            return statusOk && verOk;
          });
        }
      }

      if (!rawStaff || rawStaff.length === 0) {
        return { staffMembers: [], categories };
      }

      // Explicitly sort rawStaff by display_order ascending (with staff_code secondary tie-breaker)
      rawStaff.sort((a: any, b: any) => {
        const orderA = typeof a.display_order === 'number' ? a.display_order : 999999;
        const orderB = typeof b.display_order === 'number' ? b.display_order : 999999;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        const codeA = String(a.staff_code || a.id || '');
        const codeB = String(b.staff_code || b.id || '');
        return codeA.localeCompare(codeB, 'en', { numeric: true });
      });

      // 3. Fetch public.staff_category_mappings strictly
      let rawMappings: any[] = [];
      try {
        const { data: mapData, error: mapErr } = await supabase
          .from('staff_category_mappings')
          .select('*');

        if (!mapErr && mapData) {
          rawMappings = mapData;
        }
      } catch (e) {
        console.warn('Exception while fetching staff_category_mappings:', e);
      }

      // Build Map: staff_uuid -> StaffCategory[] strictly from staff_category_mappings
      const staffCategoryMap = new Map<string, StaffCategory[]>();

      rawMappings.forEach((m: any) => {
        // Extract staff_uuid (or fallback to staff_id / staff_identity_id / staff_code / id)
        const staffUuid = String(
          m.staff_uuid || m.staff_id || m.staff_identity_id || m.staff_identity_mapping_id || m.staff_code || m.id || ''
        ).trim();

        // Extract category_id
        const catId = String(m.category_id || m.staff_category_id || '').trim();
        const categoryObj = categoryMap.get(catId);

        if (staffUuid && categoryObj) {
          if (!staffCategoryMap.has(staffUuid)) {
            staffCategoryMap.set(staffUuid, []);
          }
          const list = staffCategoryMap.get(staffUuid)!;
          if (!list.some((c) => String(c.id).trim() === categoryObj.id)) {
            list.push(categoryObj);
          }
        }
      });

      // 4. Construct StaffMember objects strictly from staff_uuid -> category_id mapping
      const staffMembers: StaffMember[] = rawStaff.map((s: any) => {
        // Find staff's unique identifiers (staff_uuid, id, staff_code)
        const uuidStr = String(s.staff_uuid || s.id || s.staff_code || '').trim();
        const idStr = String(s.id || s.staff_uuid || s.staff_code || '').trim();
        const codeStr = String(s.staff_code || s.staff_uuid || s.id || '').trim();

        // Get strictly linked categories from staffCategoryMap using staff_uuid, id, or staff_code
        const linkedCats = [
          ...(staffCategoryMap.get(uuidStr) || []),
          ...(staffCategoryMap.get(idStr) || []),
          ...(staffCategoryMap.get(codeStr) || []),
        ];

        // Deduplicate categories by id and sort by display_order ascending
        const uniqueCatsMap = new Map<string, StaffCategory>();
        linkedCats.forEach((c) => uniqueCatsMap.set(String(c.id).trim(), c));

        const sortedCats = Array.from(uniqueCatsMap.values()).sort(
          (a, b) => a.display_order - b.display_order
        );

        return {
          id: idStr || uuidStr || codeStr,
          staff_uuid: uuidStr || idStr,
          staff_code: codeStr || idStr,
          staff_name: s.staff_name || s.name || 'শিক্ষক / স্টাফ',
          designation: s.designation || s.title || s.role || null,
          address: s.address || s.location || null,
          phone: s.phone || s.mobile || s.contact || null,
          photo_url: s.photo_url || s.avatar_url || s.image_url || null,
          status: s.status || 'ON',
          verification_state: s.verification_state || 'verified',
          categories: sortedCats,
          category_ids: sortedCats.map((c) => String(c.id).trim()),
        };
      });

      return { staffMembers, categories };
    } catch (err: any) {
      console.error('Error in staffService.getStaffMembers:', err);
      return { staffMembers: [], categories: [] };
    }
  },
};
