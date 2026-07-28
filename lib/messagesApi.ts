import { supabase } from "./supabaseClient";
import type { ContactMessage } from "./types";

const TABLE = "contact_messages";

interface MessageRow {
  id: string;
  name: string;
  /** Legacy column (still NOT NULL in older schemas) — mirrored from phone for compatibility. */
  email: string;
  phone: string | null;
  service_type: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

function fromRow(row: MessageRow): ContactMessage {
  const phone = (row.phone || row.email || "").trim();
  let serviceType = (row.service_type || "").trim();
  let message = row.message;

  // Older rows may still have service encoded as "【service】\n\nmessage"
  // before the service_type column existed.
  if (!serviceType) {
    const match = message.match(/^【(.+?)】\n\n([\s\S]*)$/);
    if (match) {
      serviceType = match[1];
      message = match[2];
    }
  }

  return {
    id: row.id,
    name: row.name,
    phone,
    serviceType,
    message,
    read: row.is_read,
    createdAt: row.created_at,
  };
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select("id, name, email, phone, service_type, message, is_read, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => fromRow(row as MessageRow));
}

export async function createContactMessage(input: {
  name: string;
  phone: string;
  serviceType: string;
  message: string;
}): Promise<void> {
  const client = assertSupabase();
  const phone = input.phone.trim();
  const serviceType = input.serviceType.trim();

  const { error } = await client.from(TABLE).insert({
    name: input.name.trim(),
    // Keep legacy `email` in sync so NOT NULL constraint / older tooling still work.
    email: phone,
    phone,
    service_type: serviceType,
    message: input.message.trim(),
  });

  if (error) throw error;
}

export async function markContactMessageRead(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).update({ is_read: true }).eq("id", id);
  if (error) throw error;
}

export async function deleteContactMessageRemote(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}
