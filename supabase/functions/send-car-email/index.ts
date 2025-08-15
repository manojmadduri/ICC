import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CARPayload {
  car_number: string;
  cir_number: string;
  branch_name?: string;
}

function getRecipientsForBranch(branch?: string): string[] {
  const base = new Set<string>([
    "saleshead@cardindia.com",
    "apal@cardindia.com",
    "quality@cardindia.com",
  ]);

  if (!branch) return Array.from(base);

  // Zone leads
  const north = new Set(["Ludhiana Branch", "Panipat Branch"]);
  const south = new Set(["Coimbatore Branch", "Madurai Branch", "Guntur Branch"]);
  const west = new Set(["Ahmedabad Branch", "Mumbai Branch", "Kohlapur Branch"]);

  if (north.has(branch)) {
    base.add("rkumar@cardindia.com"); // Regional Head - North
    base.add("technologists-north@cardindia.com");
  }
  if (south.has(branch)) {
    base.add("mohanraj@cardindia.com"); // Regional Head - South
    base.add("technologists-south@cardindia.com");
  }
  if (west.has(branch)) {
    base.add("ksuresh@cardindia.com"); // Regional Head - West
  }

  // Branch heads
  const branchHeads: Record<string, string> = {
    "Ludhiana Branch": "iccldh@cardindia.com",
    "Ahmedabad Branch": "iccahm@cardindia.com",
    "Coimbatore Branch": "icccbe@cardindia.com",
    "Madurai Branch": "iccmdu@cardindia.com",
    "Turkey Branch": "alikekec@cardindia.com",
    "SEA Branch": "chandanbisi@cardindia.com",
    "Mumbai Branch": "iccbom@cardindia.com",
    "Guntur Branch": "iccgtr@cardindia.com",
  };

  const bh = branchHeads[branch];
  if (bh) base.add(bh);

  return Array.from(base);
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: CARPayload = await req.json();

    const subject = `New CAR Submitted - ${payload.car_number}`;
    const lines = [
      `<p><strong>CAR No:</strong> ${payload.car_number}</p>`,
      `<p><strong>Against CIR:</strong> ${payload.cir_number}</p>`,
      payload.branch_name ? `<p><strong>Branch:</strong> ${payload.branch_name}</p>` : "",
      `<p>Submitted at: ${new Date().toLocaleString()}</p>`
    ].filter(Boolean).join("\n");

    const to = getRecipientsForBranch(payload.branch_name);

    const { error } = await resend.emails.send({
      from: "ICC Portal <onboarding@resend.dev>",
      to,
      subject,
      html: `
        <h2>New Corrective Action Report (CAR)</h2>
        ${lines}
        <p>This is an automated notification from ICC Portal.</p>
      `,
    });

    if (error) throw error;

    return new Response(JSON.stringify({ ok: true, recipients: to }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("send-car-email error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
