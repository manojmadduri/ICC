import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CIREmailPayload {
  complaint_number: string;
  customer_name?: string;
  defect_type?: string;
  branch_name?: string;
  documentBlob: string; // Base64 encoded document
  fileName: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: CIREmailPayload = await req.json();
    
    console.log("Received CIR email request for:", payload.complaint_number);

    const subject = `New CIR Submitted - ${payload.complaint_number} - ${payload.branch_name} - ${payload.customer_name}`;
    
    const to = [
      "quality@cardindia.com",
      "quality.icchp@cardindia.com", 
      "apal@cardindia.com",
      "saleshead@cardindia.com",
      "planthead@cardindia.com"
    ];

    // Convert base64 to Uint8Array for attachment
    const binaryString = atob(payload.documentBlob);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const { error } = await resend.emails.send({
      from: "ICC Portal <onboarding@resend.dev>",
      to,
      subject,
      html: `
        <h2>Complaint Investigation Report</h2>
        <p><strong>CIR No:</strong> ${payload.complaint_number}</p>
        ${payload.customer_name ? `<p><strong>Customer:</strong> ${payload.customer_name}</p>` : ""}
        ${payload.defect_type ? `<p><strong>Defect Type:</strong> ${payload.defect_type}</p>` : ""}
        ${payload.branch_name ? `<p><strong>Branch:</strong> ${payload.branch_name}</p>` : ""}
        <p>Please find attached the Complaint Investigation Report for your reference.</p>
        <p>Submitted at: ${new Date().toLocaleString()}</p>
        <br>
        <p>This is an automated notification from ICC Portal.</p>
      `,
      attachments: [
        {
          filename: payload.fileName,
          content: bytes,
        },
      ],
    });

    if (error) {
      console.error("Resend error:", error);
      throw error;
    }

    console.log("CIR email sent successfully to:", to);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("send-cir-email-with-attachment error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});