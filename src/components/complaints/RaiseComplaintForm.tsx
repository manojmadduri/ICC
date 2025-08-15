import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, FileText, Image, File, Save } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { LocationCapture } from "@/components/geolocation/LocationCapture";
import { DownloadCARTab } from "@/components/complaints/DownloadCARTab";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/contexts/AuthContext";
import { checkAccess } from "@/lib/access";

interface FileUpload {
  file: File;
  id: string;
  preview?: string;
}

interface ComplaintFormData {
  cirNumber: string;
  productCategory: string;
  millName: string;
  cirReportedBy: string;
  typeOfComplaint: string;
  branchName: string;
  dateOfMounting: string;
  dateOfProblemOccurred: string;
  mOrderNumber: string;
  product: string;
  cardType: string;
  productType: string;
  productionRate: string;
  typeOfMixing: string;
  yarnCount: string;
  silverHank: string;
  investigationOfficerObservation: string;
  submittedBy: string;
  submitDate: string;
}

export const RaiseComplaintForm = () => {
  const { toast } = useToast();
  const { t, formatDate } = useTranslation();
  const { user, userProfile } = useAuth();
  const [formData, setFormData] = useState<ComplaintFormData>({
    cirNumber: "",
    productCategory: "",
    millName: "",
    cirReportedBy: "",
    typeOfComplaint: "",
    branchName: userProfile?.branch_name || "",
    dateOfMounting: "",
    dateOfProblemOccurred: "",
    mOrderNumber: "",
    product: "",
    cardType: "",
    productType: "",
      productionRate: "",
      typeOfMixing: "",
      yarnCount: "",
      silverHank: "",
      investigationOfficerObservation: "",
    submittedBy: "Admin User (Admin)",
    submitDate: new Date().toLocaleDateString(),
  });

  const [files, setFiles] = useState<FileUpload[]>([]);
  const [complaintsFiles, setComplaintsFiles] = useState<FileUpload[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [cirGenerated, setCirGenerated] = useState(false);
  const [locationData, setLocationData] = useState<{
    latitude: number | null;
    longitude: number | null;
    accuracy: number | null;
    timestamp: Date | null;
  }>({
    latitude: null,
    longitude: null,
    accuracy: null,
    timestamp: null,
  });

  // Check if user is management/admin
  const access = checkAccess(user);
  const canEditBranch = access.isManagement;

  const REGION_OPTIONS = [
    'SEA BRANCH',
    'TURKEY BRANCH',
    'PANIPAT BRANCH',
    'MUMBAI BRANCH',
    'MADURAI BRANCH',
    'LUDHIANA BRANCH',
    'GUNTUR BRANCH',
    'AHMEDABAD BRANCH',
    'COIMBATORE BRANCH',
    'KOLHAPUR BRANCH',
  ];

  // Set branch name from user profile and handle region access
  useEffect(() => {
    if (userProfile?.branch_name && !canEditBranch) {
      setFormData(prev => ({ ...prev, branchName: userProfile.branch_name }));
    }
    // Auto-generate CIR number on component mount
    if (!formData.cirNumber && !cirGenerated) {
      generateCirNumber();
    }
  }, [userProfile, canEditBranch]);

  const generateCirNumber = async () => {
    if (cirGenerated) return; // Prevent duplicate generation
    
    try {
      const { data, error } = await supabase.rpc('generate_cir_number');
      if (error) {
        console.error('CIR generation error:', error);
        throw error;
      }
      
      setFormData(prev => ({ ...prev, cirNumber: data }));
      setCirGenerated(true);
      console.log('Generated CIR number:', data);
    } catch (error) {
      console.error('Error generating CIR number:', error);
      toast({
        title: "Error",
        description: "Failed to generate CIR number. Please refresh and try again.",
        variant: "destructive"
      });
    }
  };

  // Auto-save draft functionality
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Object.values(formData).some(value => value.trim() !== "")) {
        localStorage.setItem("complaint-draft", JSON.stringify(formData));
        setIsDraftSaved(true);
        setTimeout(() => setIsDraftSaved(false), 2000);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData]);

  // Load draft on component mount
  useEffect(() => {
    const savedDraft = localStorage.getItem("complaint-draft");
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(prev => ({ ...prev, ...draft }));
        toast({
          title: t("notifications.draftLoaded"),
          description: t("notifications.draftRestored"),
        });
      } catch (error) {
        console.error("Error loading draft:", error);
      }
    }
  }, [toast]);

  const handleInputChange = (field: keyof ComplaintFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Auto-generate CIR number when user starts entering any details
    if (!cirGenerated && value.trim() && field !== 'cirNumber') {
      generateCirNumber();
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'cir' | 'complaint') => {
    const selectedFiles = Array.from(event.target.files || []);
    
    selectedFiles.forEach(file => {
      const maxSize = type === 'cir' ? 10 * 1024 * 1024 : 50 * 1024 * 1024; // 10MB for CIR, 50MB for complaints
      
      if (file.size > maxSize) {
        toast({
          title: t("common.error"),
          description: t("forms.fileTooLarge", { name: file.name, size: type === 'cir' ? '10MB' : '50MB' }),
          variant: "destructive",
        });
        return;
      }

      const fileUpload: FileUpload = {
        file,
        id: Math.random().toString(36).substr(2, 9),
      };

      // Create preview for images
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          fileUpload.preview = e.target?.result as string;
          if (type === 'cir') {
            setFiles(prev => [...prev, fileUpload]);
          } else {
            setComplaintsFiles(prev => [...prev, fileUpload]);
          }
        };
        reader.readAsDataURL(file);
      } else {
        if (type === 'cir') {
          setFiles(prev => [...prev, fileUpload]);
        } else {
          setComplaintsFiles(prev => [...prev, fileUpload]);
        }
      }
    });

    // Reset input
    event.target.value = "";
  };

  const removeFile = (fileId: string, type: 'cir' | 'complaint') => {
    if (type === 'cir') {
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } else {
      setComplaintsFiles(prev => prev.filter(f => f.id !== fileId));
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType === "application/pdf") return <FileText className="h-6 w-6 text-destructive" />;
    if (fileType.startsWith("image/")) return <Image className="h-6 w-6 text-success" />;
    return <File className="h-6 w-6 text-muted-foreground" />;
  };

  const validateForm = () => {
    const errors: string[] = [];

    if (!formData.cirNumber.trim()) errors.push(t("forms.validation.cirNumberRequired"));
    if (!formData.productCategory) errors.push(t("forms.validation.productCategoryRequired"));
    if (!formData.millName.trim()) errors.push(t("forms.validation.millNameRequired"));
    if (!formData.cirReportedBy.trim()) errors.push(t("forms.validation.cirReportedByRequired"));
    if (!formData.typeOfComplaint.trim()) errors.push(t("forms.validation.typeOfComplaintRequired"));
    if (!formData.branchName) errors.push(t("forms.validation.branchNameRequired"));
    if (!formData.dateOfMounting) errors.push(t("forms.validation.dateOfMountingRequired"));
    if (!formData.dateOfProblemOccurred) errors.push(t("forms.validation.dateOfProblemOccurredRequired"));
    if (!formData.mOrderNumber.trim()) errors.push(t("forms.validation.mOrderNumberRequired"));
    if (!formData.product.trim()) errors.push(t("forms.validation.productRequired"));
    if (!formData.cardType.trim()) errors.push(t("forms.validation.cardTypeRequired"));
    if (!formData.productType.trim()) errors.push(t("forms.validation.productTypeRequired"));
    if (!formData.investigationOfficerObservation.trim()) errors.push(t("forms.validation.investigationOfficerObservationRequired"));
    if (formData.investigationOfficerObservation.length > 1500) errors.push(t("forms.validation.investigationOfficerObservationLength"));

    return errors;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      toast({
        title: t("forms.validation.error"),
        description: errors.join(", "),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Ensure CIR number is generated
      if (!formData.cirNumber) {
        await generateCirNumber();
        if (!formData.cirNumber) {
          throw new Error("Failed to generate CIR number");
        }
      }

      // Save to Supabase
      const { data, error } = await supabase
        .from('complaints')
        .insert({
          complaint_number: formData.cirNumber,
          customer_name: formData.millName,
          product_category: formData.productCategory.toLowerCase(),
          issue_description: formData.investigationOfficerObservation,
          defect_type: formData.typeOfComplaint,
          complaint_date: formData.dateOfProblemOccurred,
          status: 'pending',
          severity: 'medium',
          assigned_to: formData.branchName,
          branch_name: formData.branchName,
          region_code: formData.branchName,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          location_accuracy: locationData.accuracy,
          location_timestamp: locationData.timestamp?.toISOString()
        });

      if (error) {
        console.error('Database insertion error:', error);
        throw error;
      }
      
      // Generate and send CIR email with attachment
      const { generateComplaintInvestigationReport } = await import("@/lib/documentGenerator");
      
      const reportData = {
        complaint_number: formData.cirNumber,
        customer_name: formData.millName,
        product_category: formData.productCategory,
        issue_description: formData.investigationOfficerObservation,
        defect_type: formData.typeOfComplaint,
        complaint_date: formData.dateOfProblemOccurred,
        status: "pending",
        severity: "medium",
        complaint_reported_by: formData.cirReportedBy,
        branch_name: formData.branchName,
        date_of_mounting: formData.dateOfMounting,
        m_order_number: formData.mOrderNumber,
        product: formData.product,
        type_of_card: formData.cardType,
        product_type: formData.productType,
        production_rate: formData.productionRate,
        type_of_mixing: formData.typeOfMixing,
        yarn_count: formData.yarnCount,
        silver_hank: formData.silverHank,
        resolution_notes: formData.investigationOfficerObservation,
        complaint_image: "",
        created_at: new Date().toISOString(),
      };

      try {
        const documentBlob = await generateComplaintInvestigationReport(reportData);
        const arrayBuffer = await documentBlob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const base64Document = btoa(String.fromCharCode(...uint8Array));

        await supabase.functions.invoke("send-cir-email-with-attachment", {
          body: {
            complaint_number: formData.cirNumber,
            customer_name: formData.millName,
            defect_type: formData.typeOfComplaint,
            branch_name: formData.branchName,
            documentBlob: base64Document,
            fileName: `CIR-${formData.cirNumber}-Report.docx`,
          },
        });
      } catch (e) {
        console.warn('CIR email send failed:', e);
      }
      
      toast({
        title: t("notifications.complaintSubmitted"),
        description: t("notifications.complaintSubmittedDesc", { id: formData.cirNumber }),
      });

      // Clear form and draft
      setFormData({
        cirNumber: "",
        productCategory: "",
        millName: "",
        cirReportedBy: "",
        typeOfComplaint: "",
        branchName: userProfile?.branch_name || "",
        dateOfMounting: "",
        dateOfProblemOccurred: "",
        mOrderNumber: "",
        product: "",
        cardType: "",
        productType: "",
        productionRate: "",
        typeOfMixing: "",
        yarnCount: "",
        silverHank: "",
        investigationOfficerObservation: "",
        submittedBy: "Admin User (Admin)",
        submitDate: new Date().toLocaleDateString(),
      });
      setFiles([]);
      setComplaintsFiles([]);
      localStorage.removeItem("complaint-draft");

        // Reset CIR generation flag
        setCirGenerated(false);
        clearDraft();

    } catch (error: any) {
      console.error('Submission error:', error);
      let errorMessage = "Failed to submit complaint. Please try again.";
      
      if (error.message?.includes('CIR number')) {
        errorMessage = "Failed to generate CIR number. Please try again.";
      } else if (error.message?.includes('duplicate key')) {
        errorMessage = "A complaint with this CIR number already exists.";
      } else if (error.message?.includes('email')) {
        errorMessage = "Complaint saved but email notification failed.";
      }
      
      toast({
        title: "Submission Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearDraft = () => {
    localStorage.removeItem("complaint-draft");
    setCirGenerated(false);
    setFormData({
      cirNumber: "",
      productCategory: "",
      millName: "",
      cirReportedBy: "",
      typeOfComplaint: "",
      branchName: userProfile?.branch_name || "",
      dateOfMounting: "",
      dateOfProblemOccurred: "",
      mOrderNumber: "",
      product: "",
      cardType: "",
      productType: "",
      productionRate: "",
      typeOfMixing: "",
      yarnCount: "",
      silverHank: "",
      investigationOfficerObservation: "",
      submittedBy: "Admin User (Admin)",
      submitDate: new Date().toLocaleDateString(),
    });
    setFiles([]);
    setComplaintsFiles([]);
    toast({
      title: t("notifications.draftCleared"),
      description: t("notifications.formReset"),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-primary">{t("complaints.cirSubmissionTitle")}</h2>
          <p className="text-muted-foreground">{t("complaints.cirSubmissionDesc")}</p>
          <div className="mt-2 p-3 bg-warning/10 border border-warning/20 rounded-lg">
            <p className="text-sm text-warning-foreground">
              <strong>{t("complaints.fileUploadNotice")}</strong><br />
              {t("complaints.fileUploadDesc")}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {isDraftSaved && (
            <Badge variant="outline" className="text-success border-success/20 bg-success/10">
              <Save className="h-3 w-3 mr-1" />
              {t("common.draftSaved")}
            </Badge>
          )}
          <Button variant="outline" onClick={clearDraft} size="sm">
            {t("common.clearForm")}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="complaint" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="complaint">Complaint Details</TabsTrigger>
          <TabsTrigger value="files">File Uploads</TabsTrigger>
          <TabsTrigger value="download-car">Download CAR</TabsTrigger>
        </TabsList>

        <TabsContent value="complaint">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <Card>
          <CardHeader>
            <CardTitle>{t("forms.basicInformation")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="cirNumber">{t("complaints.cirNumber")} *</Label>
              <Input
                id="cirNumber"
                value={formData.cirNumber}
                onChange={(e) => handleInputChange("cirNumber", e.target.value)}
                placeholder={t("forms.placeholders.cirNumber")}
                className="mt-1"
                readOnly
              />
              <p className="text-xs text-muted-foreground mt-1">
                Auto-generated when you start entering details
              </p>
            </div>

            <div>
              <Label>{t("complaints.productCategory")} *</Label>
              <div className="flex gap-4 mt-2">
                {["Metallic", "Tops", "Accura", "Sundry"].map((category) => (
                  <label key={category} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="productCategory"
                      value={category}
                      checked={formData.productCategory === category}
                      onChange={(e) => {
                        handleInputChange("productCategory", e.target.value);
                        // Reset product when category changes
                        handleInputChange("product", "");
                      }}
                      className="w-4 h-4 text-primary"
                    />
                    <span className="text-sm">{category}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="millName">{t("complaints.millName")} *</Label>
                <Input
                  id="millName"
                  value={formData.millName}
                  onChange={(e) => handleInputChange("millName", e.target.value)}
                  placeholder={t("forms.placeholders.millName")}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="cirReportedBy">{t("complaints.cirReportedBy")} *</Label>
                <Input
                  id="cirReportedBy"
                  value={formData.cirReportedBy}
                  onChange={(e) => handleInputChange("cirReportedBy", e.target.value)}
                  placeholder={t("forms.placeholders.reporterName")}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="typeOfComplaint">{t("complaints.typeOfComplaint")} *</Label>
                <Input
                  id="typeOfComplaint"
                  value={formData.typeOfComplaint}
                  onChange={(e) => handleInputChange("typeOfComplaint", e.target.value)}
                  placeholder={t("forms.placeholders.complaintType")}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="branchName">{t("complaints.branchName")} *</Label>
                {canEditBranch ? (
                  <Select value={formData.branchName} onValueChange={(value) => handleInputChange("branchName", value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t("forms.placeholders.selectBranch")} />
                    </SelectTrigger>
                    <SelectContent>
                      {REGION_OPTIONS.map((b) => (
                        <SelectItem key={b} value={b}>{b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={formData.branchName}
                    readOnly
                    className="mt-1 bg-muted"
                    placeholder="Your assigned branch"
                  />
                )}
                {!canEditBranch && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Branch is auto-filled from your profile (read-only)
                  </p>
                )}
              </div>
            </div>

            {/* Geo-location Capture */}
            <LocationCapture
              onLocationChange={setLocationData}
              autoCapture={true}
              showDetails={true}
              className="mt-4"
            />
          </CardContent>
        </Card>

        {/* Dates and Orders */}
        <Card>
          <CardHeader>
            <CardTitle>{t("forms.datesAndOrders")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dateOfMounting">{t("complaints.dateOfMounting")} *</Label>
                <Input
                  id="dateOfMounting"
                  type="date"
                  value={formData.dateOfMounting}
                  onChange={(e) => handleInputChange("dateOfMounting", e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="dateOfProblemOccurred">{t("complaints.dateOfProblemOccurred")} *</Label>
                <Input
                  id="dateOfProblemOccurred"
                  type="date"
                  value={formData.dateOfProblemOccurred}
                  onChange={(e) => handleInputChange("dateOfProblemOccurred", e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="mOrderNumber">{t("complaints.mOrderNumber")} *</Label>
                <Input
                  id="mOrderNumber"
                  value={formData.mOrderNumber}
                  onChange={(e) => handleInputChange("mOrderNumber", e.target.value)}
                  placeholder={t("forms.placeholders.mOrderNumber")}
                  className="mt-1"
                />
              </div>

            <div>
              <Label htmlFor="product">{t("complaints.product")} *</Label>
              {formData.productCategory === "Accura" ? (
                <Input
                  id="product"
                  value={formData.product}
                  onChange={(e) => handleInputChange("product", e.target.value)}
                  placeholder="Enter product name (manual entry)"
                  className="mt-1"
                />
              ) : (
                <Select value={formData.product} onValueChange={(value) => handleInputChange("product", value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.productCategory === "Metallic" && (
                      <>
                        <SelectItem value="cylinder">Cylinder</SelectItem>
                        <SelectItem value="doffer">Doffer</SelectItem>
                        <SelectItem value="intelock">Intelock</SelectItem>
                        <SelectItem value="lickerin">Lickerin</SelectItem>
                      </>
                    )}
                    {formData.productCategory === "Tops" && (
                      <>
                        <SelectItem value="xl">XL</SelectItem>
                        <SelectItem value="nextra">Nextra</SelectItem>
                        <SelectItem value="endura">Endura</SelectItem>
                        <SelectItem value="triumph">Triumph</SelectItem>
                      </>
                    )}
                    {formData.productCategory === "Sundry" && (
                      <>
                        <SelectItem value="crf">CRF</SelectItem>
                        <SelectItem value="srf">SRF</SelectItem>
                        <SelectItem value="dcf">DCF</SelectItem>
                        <SelectItem value="hand-cleaning-card">Hand Cleaning Card</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>
            </div>
          </CardContent>
        </Card>

        {/* Product Details */}
        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cardType">Card Type *</Label>
                <Input
                  id="cardType"
                  value={formData.cardType}
                  onChange={(e) => handleInputChange("cardType", e.target.value)}
                  placeholder="Enter card type"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="productType">Product Type *</Label>
                <Input
                  id="productType"
                  value={formData.productType}
                  onChange={(e) => handleInputChange("productType", e.target.value)}
                  placeholder="Enter product type (manual entry)"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="productionRate">Production Rate (kg/hr)</Label>
                <Input
                  id="productionRate"
                  value={formData.productionRate}
                  onChange={(e) => handleInputChange("productionRate", e.target.value)}
                  placeholder="Enter production rate"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="typeOfMixing">Type of Mixing</Label>
                <Input
                  id="typeOfMixing"
                  value={formData.typeOfMixing}
                  onChange={(e) => handleInputChange("typeOfMixing", e.target.value)}
                  placeholder="Enter mixing type"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="yarnCount">Yarn Count</Label>
                <Input
                  id="yarnCount"
                  value={formData.yarnCount}
                  onChange={(e) => handleInputChange("yarnCount", e.target.value)}
                  placeholder="Enter yarn count (alphanumeric)"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="silverHank">Silver Hank</Label>
                <Input
                  id="silverHank"
                  value={formData.silverHank}
                  onChange={(e) => handleInputChange("silverHank", e.target.value)}
                  placeholder="Enter silver hank (alphanumeric)"
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Investigation Details */}
        <Card>
          <CardHeader>
            <CardTitle>Investigation Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="investigationOfficerObservation">Investigation Officer Observation *</Label>
              <Textarea
                id="investigationOfficerObservation"
                value={formData.investigationOfficerObservation}
                onChange={(e) => handleInputChange("investigationOfficerObservation", e.target.value)}
                placeholder="Enter detailed investigation observations (max 1500 words)"
                rows={6}
                maxLength={1500}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.investigationOfficerObservation.length}/1500 characters
              </p>
            </div>
          </CardContent>
        </Card>

        {/* File Uploads */}
        <Card>
          <CardHeader>
            <CardTitle>File Uploads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Complaint Images/Videos Upload */}
            <div>
              <Label>Upload Complaint Image or Video (Optional)</Label>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors mt-2">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-2">
                  Supported formats: JPG, PNG, BMP, WebP, MP4, AVI, MOV, MKV (Max 50MB)
                </p>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.bmp,.webp,.mp4,.avi,.mov,.mkv"
                  onChange={(e) => handleFileUpload(e, 'complaint')}
                  className="hidden"
                  id="complaint-upload"
                />
                <label htmlFor="complaint-upload" className="cursor-pointer">
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span>Choose File</span>
                  </Button>
                </label>
                {complaintsFiles.length === 0 && <p className="text-xs text-muted-foreground mt-1">No file chosen</p>}
              </div>

              {complaintsFiles.length > 0 && (
                <div className="space-y-2 mt-4">
                  <p className="text-sm font-medium">Complaint Files:</p>
                  {complaintsFiles.map((fileUpload) => (
                    <div key={fileUpload.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                      {fileUpload.preview ? (
                        <img 
                          src={fileUpload.preview} 
                          alt="Preview" 
                          className="h-12 w-12 object-cover rounded"
                        />
                      ) : (
                        getFileIcon(fileUpload.file.type)
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{fileUpload.file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(fileUpload.file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(fileUpload.id, 'complaint')}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Submission Details */}
        <Card>
          <CardHeader>
            <CardTitle>Submission Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Submitted By:</Label>
                <p className="text-sm text-muted-foreground mt-1">{formData.submittedBy}</p>
              </div>
              <div>
                <Label>Submit Date:</Label>
                <p className="text-sm text-muted-foreground mt-1">{formData.submitDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>

            {/* Submit Button */}
            <div className="flex justify-center">
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full max-w-md bg-primary hover:bg-primary/90 text-primary-foreground"
                size="lg"
              >
                {isSubmitting ? "Submitting..." : "Submit Complaint Investigation Report"}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="files">
          {/* File Uploads */}
          <Card>
            <CardHeader>
              <CardTitle>File Uploads</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Complaint Images/Videos Upload */}
              <div>
                <Label>Upload Complaint Image or Video (Optional)</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors mt-2">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Supported formats: JPG, PNG, BMP, WebP, MP4, AVI, MOV, MKV (Max 50MB)
                  </p>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.bmp,.webp,.mp4,.avi,.mov,.mkv"
                    onChange={(e) => handleFileUpload(e, 'complaint')}
                    className="hidden"
                    id="complaint-upload"
                  />
                  <label htmlFor="complaint-upload" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>Choose File</span>
                    </Button>
                  </label>
                  {complaintsFiles.length === 0 && <p className="text-xs text-muted-foreground mt-1">No file chosen</p>}
                </div>

                {complaintsFiles.length > 0 && (
                  <div className="space-y-2 mt-4">
                    <p className="text-sm font-medium">Complaint Files:</p>
                    {complaintsFiles.map((fileUpload) => (
                      <div key={fileUpload.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        {fileUpload.preview ? (
                          <img 
                            src={fileUpload.preview} 
                            alt="Preview" 
                            className="h-12 w-12 object-cover rounded"
                          />
                        ) : (
                          getFileIcon(fileUpload.file.type)
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{fileUpload.file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(fileUpload.file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(fileUpload.id, 'complaint')}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="download-car">
          <DownloadCARTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};