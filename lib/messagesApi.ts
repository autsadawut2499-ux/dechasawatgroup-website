import { supabase } from "./supabaseClient";
import type { ContactMessage } from "./types";

const TABLE = "contact_messages";

interface MessageRow {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

function fromRow(row: MessageRow): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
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
    .select("id, name, email, message, is_read, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function createContactMessage(message: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).insert({
    name: message.name,
    email: message.email,
    message: message.message,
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
