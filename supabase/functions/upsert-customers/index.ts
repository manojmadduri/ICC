import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CustomerRow {
  customer_name: string;
  customer_number: string;
  region?: string | null;
  address?: string | null;
  city?: string | null;
  postal_code?: string | null;
  state?: string | null;
  country?: string | null;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { customers } = await req.json();
    if (!Array.isArray(customers)) {
      return new Response(JSON.stringify({ error: "Invalid payload: customers[] required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return new Response(JSON.stringify({ error: "Missing Supabase env vars" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // Require authenticated and authorized user
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : undefined;
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const user = userData.user as any;

    // Authorization: allow only management/admin/management email
    const [isMgmtRes, isAdminRes, mgmtEmailRes] = await Promise.all([
      supabase.rpc("is_management", { _user_id: user.id }),
      supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
      supabase.from("management_emails").select("email").eq("email", (user.email || "").toLowerCase()).limit(1),
    ]);
    const isMgmt = !!isMgmtRes.data;
    const isAdmin = !!isAdminRes.data;
    const isMgmtEmail = (mgmtEmailRes.data?.length || 0) > 0;
    if (!(isMgmt || isAdmin || isMgmtEmail)) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Basic size guard
    if (customers.length > 5000) {
      return new Response(JSON.stringify({ error: "Too many rows. Max 5000 at once." }), {
        status: 413,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Clean input and map fields
    const cleaned: CustomerRow[] = customers
      .map((c: any) => ({
        customer_name: String(c.customer_name ?? c.CustomerName ?? c[0] ?? "").trim(),
        customer_number: String(c.customer_number ?? c.CustomerNumber ?? c[1] ?? "").trim(),
        region: (c.region ?? c.Region ?? c[2] ?? null)?.toString().trim() || null,
        address: (c.address ?? c.Address ?? c[3] ?? null)?.toString().trim() || null,
        city: (c.city ?? c.City ?? c[4] ?? null)?.toString().trim() || null,
        postal_code: (c.postal_code ?? c.PostalCode ?? c[5] ?? null)?.toString().trim() || null,
        state: (c.state ?? c.State ?? c[6] ?? null)?.toString().trim() || null,
        country: (c.country ?? c.Country ?? c[7] ?? null)?.toString().trim() || null,
      }))
      .filter((r: CustomerRow) => r.customer_name && r.customer_number);

    const numbers = cleaned.map((r) => r.customer_number);
    const uniqueNumbers = Array.from(new Set(numbers));

    // Fetch existing customer numbers in one or more batches (to avoid URL length limits)
    const batches = chunk(uniqueNumbers, 500);
    const existing = new Set<string>();
    for (const b of batches) {
      const { data, error } = await supabase
        .from("customers")
        .select("customer_number")
        .in("customer_number", b);
      if (error) throw error;
      data?.forEach((row: any) => existing.add(row.customer_number));
    }

    const toInsert = cleaned
      .filter((r) => !existing.has(r.customer_number))
      .map((r) => ({
        customer_name: r.customer_name,
        customer_number: r.customer_number,
        region: r.region,
        address: r.address,
        city: r.city,
        postal_code: r.postal_code,
        state: r.state,
        country: r.country ?? "INDIA",
        branch_name: r.region ?? null,
      }));

    let inserted = 0;
    if (toInsert.length) {
      for (const batch of chunk(toInsert, 500)) {
        const { error, count } = await supabase
          .from("customers")
          .insert(batch, { count: "exact" });
        if (error) throw error;
        inserted += count ?? batch.length;
      }
    }

    return new Response(
      JSON.stringify({ received: cleaned.length, existing: existing.size, inserted }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (err: any) {
    console.error("upsert-customers error:", err);
    return new Response(JSON.stringify({ error: err?.message || String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
