import React, { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ParsedRow {
  customer_name: string;
  customer_number: string;
  region?: string | null;
  address?: string | null;
  city?: string | null;
  postal_code?: string | null;
  state?: string | null;
  country?: string | null;
}

function parsePastedData(input: string): ParsedRow[] {
  if (!input.trim()) return [];
  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];

  // Detect header by column keywords
  const hasHeader = /customer\s*name/i.test(lines[0]) && /customer\s*number/i.test(lines[0]);
  const dataLines = hasHeader ? lines.slice(1) : lines;

  // Treat placeholders as empty
  const sanitize = (val: any): string | null => {
    const v = (val ?? "").toString().trim();
    if (!v || v === "." || v === "-") return null;
    return v;
  };

  const rows: ParsedRow[] = [];
  for (const line of dataLines) {
    // Try tab first, then multiple spaces, then comma
    const parts = line.split("\t");
    let cols: string[];
    if (parts.length >= 8) {
      cols = parts;
    } else {
      const spaceSplit = line.split(/\s{2,}/);
      if (spaceSplit.length >= 8) cols = spaceSplit;
      else cols = line.split(",");
    }
    if (cols.length < 2) continue;

    // Map according to expected order and sanitize
    const [nameRaw, numberRaw, regionRaw, addressRaw, cityRaw, postalRaw, stateRaw, countryRaw] = [
      cols[0] ?? "",
      cols[1] ?? "",
      cols[2] ?? "",
      cols[3] ?? "",
      cols[4] ?? "",
      cols[5] ?? "",
      cols[6] ?? "",
      cols[7] ?? "",
    ];

    const name = sanitize(nameRaw);
    const number = sanitize(numberRaw);
    if (!name || !number) continue;

    const region = sanitize(regionRaw);
    const address = sanitize(addressRaw);
    const city = sanitize(cityRaw);
    const postal = sanitize(postalRaw);
    const state = sanitize(stateRaw);
    const country = sanitize(countryRaw);

    rows.push({
      customer_name: name,
      customer_number: number,
      region,
      address,
      city,
      postal_code: postal,
      state,
      country,
    });
  }
  return rows;
}

export default function CustomerImport() {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Customer Import | Verify & Add Missing";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Verify customers and add missing records to the database.");
  }, []);

  const rows = useMemo(() => parsePastedData(text), [text]);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const { data, error } = await supabase.functions.invoke("upsert-customers", {
        body: { customers: rows },
      });
      if (error) throw error;
      toast({
        title: "Import completed",
        description: `Received ${data?.received ?? 0}, inserted ${data?.inserted ?? 0}, existing ${data?.existing ?? 0}`,
      });
    } catch (err: any) {
      toast({ title: "Import failed", description: err?.message || String(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Verify and Import Customers</CardTitle>
          <CardDescription>Paste the list (tab, spaces, or CSV). We will verify by Customer Number and add missing records.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste rows with columns: Customer Name, Customer Number, Region, Address, City, Postal Code, State, Country"
            className="min-h-[300px]"
          />
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Parsed rows: {rows.length}</p>
            <Button onClick={handleSubmit} disabled={!rows.length || submitting}>
              {submitting ? "Processing..." : "Verify & Add Missing"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* SEO extras */}
      <link rel="canonical" href={`${location.origin}/customer-import`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Customer Import",
          description: "Verify customers and add missing records to the database.",
        }),
      }} />
    </main>
  );
}
