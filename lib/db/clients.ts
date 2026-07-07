import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/lib/types/database";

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
