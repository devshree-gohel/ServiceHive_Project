import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * JSDoc typedefs to replace TypeScript declarations
 *
 * @typedef {Object} Profile
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} created_at
 *
 * @typedef {'BUSY' | 'SWAPPABLE' | 'SWAP_PENDING'} EventStatus
 *
 * @typedef {Object} Event
 * @property {string} id
 * @property {string} user_id
 * @property {string} title
 * @property {string} start_time
 * @property {string} end_time
 * @property {EventStatus} status
 * @property {string} created_at
 * @property {string} updated_at
 *
 * @typedef {'PENDING' | 'ACCEPTED' | 'REJECTED'} SwapRequestStatus
 *
 * @typedef {Object} SwapRequest
 * @property {string} id
 * @property {string} requester_id
 * @property {string} requester_slot_id
 * @property {string} receiver_id
 * @property {string} receiver_slot_id
 * @property {SwapRequestStatus} status
 * @property {string} created_at
 * @property {string} updated_at
 */