import { getSupabaseClient } from "./client";
import type { UserProfile, KYC, Wallet, Order, Transaction } from "../types";

const supabase = getSupabaseClient();

export async function insertRow(table: string, row: any): Promise<any> {
  const { data, error } = await (supabase.from(table) as any).insert(row).select().single();
  if (error) {
    console.error(`Error inserting into ${table}:`, error);
    throw error;
  }
  return data ?? null;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  if (!data) return null;

  // Normalize keys to camelCase for UI
  const normalized: any = {
    id: data.id,
    fullName: data.full_name ?? data.fullName,
    email: data.email,
    phoneNumber: data.phone_number ?? data.phoneNumber,
    address: data.address,
    isAdmin: data.is_admin ?? data.isAdmin,
    createdAt: data.created_at ?? data.createdAt,
    updatedAt: data.updated_at ?? data.updatedAt,
  };

  return normalized as UserProfile;
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile | null> {
  // Convert camelCase to snake_case for database
  const dbUpdates: any = {};
  if (updates.fullName !== undefined) dbUpdates.full_name = updates.fullName;
  if (updates.phoneNumber !== undefined) dbUpdates.phone_number = updates.phoneNumber;
  if (updates.address !== undefined) dbUpdates.address = updates.address;
  
  const { data, error } = await (supabase
    .from("users") as any)
    .update(dbUpdates)
    .eq("id", userId)
    .select()
    .single();
  if (error) {
    console.error("Supabase updateUserProfile error:", error);
    throw new Error(error.message || "Failed to update user profile");
  }
  return data ?? null;
}

export async function getKyc(userId: string): Promise<KYC | null> {
  const { data, error } = await (supabase
    .from("kyc") as any)
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.warn("Error fetching KYC:", error);
    return null;
  }
  return data ?? null;
}

export async function getWallet(userId: string): Promise<Wallet | null> {
  const { data, error } = await (supabase
    .from("wallet") as any)
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.warn("Error fetching wallet:", error);
    return null;
  }
  return data ?? null;
}

export async function getUserOrders(userId: string, limit?: number): Promise<Order[]> {
  let q: any = (supabase.from("orders") as any)
    .select("*")
    .eq("customer_id", userId)
    .order("order_date", { ascending: false });

  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getTransactionsForUser(userId: string): Promise<Transaction[]> {
  const { data, error } = await (supabase
    .from("transactions") as any)
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function upsertKyc(userId: string, kycData: Partial<KYC> & Record<string, any>): Promise<KYC | null> {
  const payload = { id: userId, user_id: userId, ...kycData };
  const { data, error } = await (supabase
    .from("kyc") as any)
    .upsert(payload)
    .select()
    .single();
  if (error) throw error;
  return data ?? null;
}

export async function insertTransaction(userId: string, transactionData: Partial<Transaction> & Record<string, any>): Promise<Transaction | null> {
  const payload = { user_id: userId, ...transactionData };
  const { data, error } = await (supabase
    .from("transactions") as any)
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data ?? null;
}

export async function updateWallet(userId: string, balance: number): Promise<Wallet | null> {
  const { data, error } = await (supabase
    .from("wallet") as any)
    .update({ balance })
    .eq("user_id", userId)
    .select()
    .single();
  if (error) throw error;
  return data ?? null;
}

export async function insertOrder(orderData: Partial<Order> & Record<string, any>): Promise<Order | null> {
  const { data, error } = await (supabase
    .from("orders") as any)
    .insert(orderData)
    .select()
    .single();
  if (error) throw error;
  return data ?? null;
}

// Admin Dashboard Statistics
export async function getTodaysOrders(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = today.toISOString().split('T')[0];
  
  const { data, error } = await (supabase
    .from("orders") as any)
    .select("id", { count: "exact", head: true })
    .gte("order_date", todayString)
    .lt("order_date", new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  
  if (error) {
    console.error("Error fetching today's orders:", error);
    return 0;
  }
  return data?.length || 0;
}

export async function getTodaysJobs(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = today.toISOString().split('T')[0];
  
  const { data, error } = await (supabase
    .from("jobs") as any)
    .select("id", { count: "exact", head: true })
    .gte("created_at", todayString)
    .lt("created_at", new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  
  if (error) {
    console.error("Error fetching today's jobs:", error);
    return 0;
  }
  return data?.length || 0;
}

export async function getTodaysApplications(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = today.toISOString().split('T')[0];
  
  const { data, error } = await (supabase
    .from("job_applications") as any)
    .select("id", { count: "exact", head: true })
    .gte("application_date", todayString)
    .lt("application_date", new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  
  if (error) {
    console.error("Error fetching today's applications:", error);
    return 0;
  }
  return data?.length || 0;
}
