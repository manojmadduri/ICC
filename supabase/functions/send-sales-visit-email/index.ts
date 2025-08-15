import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SalesVisitEmailPayload {
  customer_name?: string;
  region?: string;
  representative_name?: string;
  visit_number?: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: SalesVisitEmailPayload = await req.json();

    const subject = `New Sales Visit Submitted${payload.visit_number ? ` - ${payload.visit_number}` : ''}`;
    const lines = [
      payload.customer_name ? `<p><strong>Customer:</strong> ${payload.customer_name}</p>` : "",
      payload.region ? `<p><strong>Branch/Region:</strong> ${payload.region}</p>` : "",
      payload.representative_name ? `<p><strong>Representative:</strong> ${payload.representative_name}</p>` : "",
      payload.visit_number ? `<p><strong>Visit No:</strong> ${payload.visit_number}</p>` : "",
      `<p>Submitted at: ${new Date().toLocaleString()}</p>`
    ].filter(Boolean).join("\n");

    const to = [
      "saleshead@cardindia.com",
      "ceo@cardindia.com",
      "apal@cardindia.com",
      "quality@cardindia.com",
    ];

    const { error } = await resend.emails.send({
      from: "ICC Portal <onboarding@resend.dev>",
      to,
      subject,
      html: `
        <h2>New Sales Visit Submission</h2>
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
    console.error("send-sales-visit-email error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
