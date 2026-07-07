import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/lib/types/database";

export type ClientWriteInput = {
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
};

export async function listClients(): Promise<{
  data: Client[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Client[], error: null };
}

export async function createClientRecord(input: ClientWriteInput): Promise<{
  data: Client | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clients")
    .insert({
      name: input.name,
      phone: input.phone,
      email: input.email,
      notes: input.notes,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Client, error: null };
}

export async function updateClientRecord(
  id: string,
  input: ClientWriteInput
): Promise<{
  data: Client | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clients")
    .update({
      name: input.name,
      phone: input.phone,
      email: input.email,
      notes: input.notes,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Client, error: null };
}
