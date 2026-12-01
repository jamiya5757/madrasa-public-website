/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StaffCategory {
  id: string;
  name: string;
  code?: string | null;
  display_order: number;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StaffMember {
  id: string;
  staff_uuid?: string;
  staff_code: string;
  staff_name: string;
  designation?: string | null;
  address?: string | null;
  phone?: string | null;
  photo_url?: string | null;
  status: 'ON' | 'OFF' | string;
  verification_state: 'verified' | 'unverified' | string;
  categories: StaffCategory[];
  category_ids?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface StaffCategoryMapping {
  id?: string;
  staff_uuid?: string;
  staff_id?: string;
  staff_identity_id?: string;
  staff_code?: string;
  category_id: string;
}
