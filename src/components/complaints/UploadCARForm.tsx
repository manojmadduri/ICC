import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Search, Upload, RefreshCw, Lock, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { generateComplaintInvestigationReport } from "@/lib/documentGenerator";

const carFormSchema = z.object({
  carNumber: z.string().optional(),
  cirNumber: z.string().min(1, "CIR Number is required"),
  complaintType: z.string().min(1, "Complaint Type is required"),
  complaintSubcategory: z.string().min(1, "Complaint Subcategory is required"),
  defectType: z.string().min(1, "Defect Type is required"),
  dateOfManufacturing: z.string().min(1, "Date of Manufacturing is required"),
  machineNo: z.string().min(1, "Machine No is required"),
  employeeCode: z.string().min(1, "Employee Code is required"),
  sampleStatus: z.string().min(1, "Sample Status is required"),
  category: z.string().min(1, "Category is required"),
  complaintStatus: z.string().min(1, "Complaint Status is required"),
  mrjStatus: z.string().min(1, "MRJ Status is required"),
  newSampleStatus: z.string().min(1, "Sample Status is required"),
  carFile: z.any().optional(),
});

type CARFormData = z.infer<typeof carFormSchema>;

export const UploadCARForm = () => {
  const [selectedCIR, setSelectedCIR] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filteredComplaints, setFilteredComplaints] = useState<any[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const form = useForm<CARFormData>({
    resolver: zodResolver(carFormSchema),
    defaultValues: {
      carNumber: "",
      cirNumber: "",
      complaintType: "",
      complaintSubcategory: "",
      defectType: "",
      dateOfManufacturing: "",
      machineNo: "",
      employeeCode: "",
      sampleStatus: "",
      category: "",
      complaintStatus: "",
      mrjStatus: "",
      newSampleStatus: "",
    },
  });

  const complaintType = form.watch("complaintType");
  const sampleStatus = form.watch("sampleStatus");

  // Fetch complaints from Supabase
  useEffect(() => {
    const fetchComplaints = async () => {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching complaints:', error);
        return;
      }
      
      setComplaints(data || []);
      setFilteredComplaints(data || []);
    };

    fetchComplaints();
  }, []);

  // Filter complaints based on search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredComplaints(complaints);
    } else {
      const filtered = complaints.filter(complaint =>
        complaint.complaint_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.defect_type.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredComplaints(filtered);
    }
  }, [searchTerm, complaints]);

  // Auto-fill defect type when complaint type changes
  useEffect(() => {
    if (complaintType) {
      form.setValue("defectType", `Auto-filled from ${complaintType}`);
    }
  }, [complaintType, form]);

  // Auto-update complaint status when sample status changes
  useEffect(() => {
    if (sampleStatus) {
      const statusMap: Record<string, string> = {
        "mfg": "Closed",
        "non-mfg": "Closed",
        "sample-awaited": "Pending"
      };
      form.setValue("complaintStatus", statusMap[sampleStatus] || "Pending");
    }
  }, [sampleStatus, form]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast({
          title: "Invalid file type",
          description: "Only PDF files are accepted for Complaint Analysis Report uploads.",
          variant: "destructive",
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "File size must be less than 10MB.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleDownloadCIR = async (complaintId: string) => {
    setIsDownloading(true);
    try {
      const complaint = complaints.find(c => c.id === complaintId);
      if (!complaint) {
        toast({
          title: "Error",
          description: "Complaint not found.",
          variant: "destructive",
        });
        return;
      }

      const blob = await generateComplaintInvestigationReport(complaint);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Complaint_Investigation_Report_${complaint.complaint_number}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Download Started",
        description: "Complaint Investigation Report document is being downloaded.",
      });
    } catch (error) {
      console.error('Error generating document:', error);
      toast({
        title: "Download Failed",
        description: "Unable to generate the document. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const onSubmit = async (data: CARFormData) => {
    try {
      if (!selectedFile) {
        toast({
          title: "Error",
          description: "Please select a CAR document to upload.",
          variant: "destructive",
        });
        return;
      }

      // Generate CAR number using database function
      const { data: carNumber, error: numberError } = await supabase
        .rpc('generate_car_number', { cir_number: data.cirNumber });
      
      if (numberError) throw numberError;

      // Upload file to storage
      const fileName = `${carNumber}_${selectedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('car-documents')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('car-documents')
        .getPublicUrl(fileName);

      // Insert CAR document record (triggers automatic notifications)
      const { error: insertError } = await supabase
        .from('car_documents')
        .insert({
          car_number: carNumber,
          cir_number: data.cirNumber,
          document_url: urlData.publicUrl,
          document_name: fileName,
          uploaded_by: data.employeeCode,
        });

      if (insertError) throw insertError;

      // Send CAR email notifications
      try {
        const { data: complaintRow } = await supabase
          .from('complaints')
          .select('branch_name')
          .eq('complaint_number', data.cirNumber)
          .single();

        await supabase.functions.invoke('send-car-email', {
          body: {
            car_number: carNumber as string,
            cir_number: data.cirNumber,
            branch_name: complaintRow?.branch_name || undefined,
          },
        });
      } catch (e) {
        console.warn('CAR email send failed:', e);
      }


      // Update complaint status if closed
      if (data.complaintStatus === "Closed") {
        const complaint = complaints.find(c => c.complaint_number === data.cirNumber);
        if (complaint) {
          const { error: updateError } = await supabase
            .from('complaints')
            .update({ status: 'closed' })
            .eq('id', complaint.id);

          if (updateError) {
            console.error('Error updating complaint status:', updateError);
          }
        }
      }

      toast({
        title: "Success!",
        description: `CAR ${carNumber} uploaded successfully. ${data.complaintStatus === "Closed" ? "Complaint status updated to Closed." : ""} Notifications sent to management.`,
      });

      // Reset form
      form.reset();
      setSelectedFile(null);
      
    } catch (error) {
      console.error('Error uploading CAR:', error);
      toast({
        title: "Error",
        description: "Failed to upload CAR. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* CAR Status Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Complaint Analysis Report Status Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Select Complaint Investigation Report with Complaint Analysis Report</label>
              <Select value={selectedCIR} onValueChange={setSelectedCIR}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose Complaint Investigation Report to view/manage Complaint Analysis Reports..." />
                </SelectTrigger>
                <SelectContent>
                  {complaints.map((complaint) => (
                    <SelectItem key={complaint.id} value={complaint.id}>
                      {complaint.complaint_number} - {complaint.product_category} ({complaint.status})
                    </SelectItem>
                  ))}
                  {complaints.length === 0 && (
                    <SelectItem value="no-complaints" disabled>
                      No complaints available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CIR-CAR Linking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            Complaint Investigation Report - Complaint Analysis Report Linking
            <Badge variant="secondary">{filteredComplaints.length} Available</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search Complaint Investigation Reports</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by Complaint Investigation Report number, mill name, or complaint type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Select Complaint Investigation Report for Linking</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a Complaint Investigation Report to link with Complaint Analysis Report..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredComplaints.map((complaint) => (
                    <SelectItem key={complaint.id} value={complaint.id}>
                      {complaint.complaint_number} - {complaint.customer_name} ({complaint.defect_type})
                    </SelectItem>
                  ))}
                  {filteredComplaints.length === 0 && (
                    <SelectItem value="no-complaints" disabled>
                      No complaints found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            
            {/* Download CIR Section */}
            {filteredComplaints.length > 0 && (
              <div className="border-t pt-4">
                <label className="text-sm font-medium mb-2 block">Download Complaint Investigation Report Document</label>
                <Select onValueChange={(value) => handleDownloadCIR(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select complaint to download Investigation Report..." />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredComplaints.map((complaint) => (
                      <SelectItem key={complaint.id} value={complaint.id}>
                        <div className="flex items-center gap-2">
                          <Download className="h-4 w-4" />
                          {complaint.complaint_number} - {complaint.customer_name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">
                  📄 Downloads the complete Complaint Investigation Report document matching the reference format
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Corrective Action Report Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-primary">
            Complaint Analysis Report (CAR) Submission
          </CardTitle>
          <CardDescription>
            Upload Complaint Analysis Report document and link to selected Complaint Investigation Report (PDF only for file integrity)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* CAR Number */}
              <FormField
                control={form.control}
                name="carNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Complaint Analysis Report Number *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Complaint Analysis Report number (e.g., Complaint Analysis Report001, Complaint Analysis Report2024-001)" {...field} />
                    </FormControl>
                    <p className="text-sm text-muted-foreground">
                      Enter a unique Complaint Analysis Report number for this report
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Row 1: Complaint Type, Subcategory, Defect Type */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="complaintType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complaint Type *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter complaint type" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="complaintSubcategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complaint Subcategory *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter complaint subcategory" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="defectType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        Defect Type (Auto-filled) *
                        <RefreshCw className="h-3 w-3" />
                      </FormLabel>
                      <FormControl>
                        <Input {...field} readOnly className="bg-muted" />
                      </FormControl>
                      <p className="text-xs text-blue-600">
                        🔄 Auto-filled: This field is automatically populated from the Complaint Type field for consistency
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 2: Date, Machine No */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dateOfManufacturing"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Manufacturing *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="machineNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Machine No *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter machine number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 3: Employee Code, Sample Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="employeeCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Employee Code *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter employee code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sampleStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complaint Category *</FormLabel>
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          type="button"
                          variant={field.value === "mfg" ? "default" : "outline"}
                          onClick={() => field.onChange("mfg")}
                          className="h-10"
                        >
                          Mfg
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === "non-mfg" ? "default" : "outline"}
                          onClick={() => field.onChange("non-mfg")}
                          className="h-10"
                        >
                          Non Mfg
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === "sample-awaited" ? "default" : "outline"}
                          onClick={() => field.onChange("sample-awaited")}
                          className="h-10"
                        >
                          Sample Awaited
                        </Button>
                      </div>
                      <p className="text-xs text-blue-600">
                        Select Mfg or Non Mfg to automatically close the complaint
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 4: Category, Complaint Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="metallic">Metallic</SelectItem>
                          <SelectItem value="tops">Tops</SelectItem>
                          <SelectItem value="accura">Accura</SelectItem>
                          <SelectItem value="sundry">Sundry</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="complaintStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complaint Status (Auto-Updated) *</FormLabel>
                      <FormControl>
                        <Input {...field} readOnly className="bg-muted" />
                      </FormControl>
                      <p className="text-xs text-blue-600">
                        This field is automatically updated based on your sample status selection
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* MRJ Status */}
              <FormField
                control={form.control}
                name="mrjStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MRJ Status *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="max-w-md">
                          <SelectValue placeholder="Select MRJ status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="not-received">Not Received</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Sample Status Tab */}
              <FormField
                control={form.control}
                name="newSampleStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sample Status *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="max-w-md">
                          <SelectValue placeholder="Select sample status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="not-received">Not Received</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              {/* File Upload */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Upload Complaint Analysis Report File (PDF Only) *
                  </label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="car-file-upload"
                    />
                    <label htmlFor="car-file-upload" className="cursor-pointer hover:bg-muted/50 transition-colors p-2 rounded">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm font-medium">
                        {selectedFile ? selectedFile.name : "Choose File"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Click to upload PDF file (Max 10MB)
                      </p>
                    </label>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-2">
                    <p className="text-xs text-yellow-800 flex items-center gap-1">
                      <Lock className="h-3 w-3" />
                      🔒 File Integrity Guarantee: Only PDF files accepted to preserve original formatting, layout, fonts, and branding. Your uploaded file maintains complete document integrity and will be served exactly as-is for downloads without any compression or modification.
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Uploaded By Section */}
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">📁 Uploaded By:</span>
                    <p className="text-muted-foreground">Admin User (Admin)</p>
                  </div>
                  <div>
                    <span className="font-medium">📅 Upload Date:</span>
                    <p className="text-muted-foreground">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full" size="lg">
                Upload Complaint Analysis Report & Auto-Update Complaint Status
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};