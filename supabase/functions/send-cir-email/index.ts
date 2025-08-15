import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CIRPayload {
  complaint_number: string;
  customer_name?: string;
  defect_type?: string;
  branch_name?: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: CIRPayload = await req.json();

    const subject = `New CIR Submitted - ${payload.complaint_number}`;
    const lines = [
      `<p><strong>CIR No:</strong> ${payload.complaint_number}</p>`,
      payload.customer_name ? `<p><strong>Customer:</strong> ${payload.customer_name}</p>` : "",
      payload.defect_type ? `<p><strong>Defect Type:</strong> ${payload.defect_type}</p>` : "",
      payload.branch_name ? `<p><strong>Branch:</strong> ${payload.branch_name}</p>` : "",
      `<p>Submitted at: ${new Date().toLocaleString()}</p>`
    ].filter(Boolean).join("\n");

    const to = [
      "quality@cardindia.com",
      "quality.icchp@cardindia.com",
      "apal@cardindia.com",
      "planthead@cardindia.com",
    ];

    const { error } = await resend.emails.send({
      from: "ICC Portal <onboarding@resend.dev>",
      to,
      subject,
      html: `
        <h2>New Complaint Investigation Report (CIR)</h2>
        ${lines}
        <p>This is an automated notification from ICC Portal.</p>
      `,
    });

    if (error) throw error;

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("send-cir-email error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
