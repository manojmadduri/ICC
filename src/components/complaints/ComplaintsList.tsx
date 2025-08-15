import { useState, useEffect } from "react";
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Search, Filter, AlertTriangle, Clock, CheckCircle, Plus, Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { generateComplaintInvestigationReport } from "@/lib/documentGenerator";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export const ComplaintsList = () => {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [complaints, setComplaints] = useState<any[]>([]);
  const [carDocuments, setCarDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
    fetchCarDocuments();
    
    // Set up real-time subscription for complaints
    const complaintsChannel = supabase
      .channel('complaints-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'complaints'
      }, () => {
        fetchComplaints();
      })
      .subscribe();

    // Set up real-time subscription for CAR documents
    const carChannel = supabase
      .channel('car-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'car_documents'
      }, () => {
        fetchCarDocuments();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(complaintsChannel);
      supabase.removeChannel(carChannel);
    };
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setComplaints(data || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCarDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('car_documents')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setCarDocuments(data || []);
    } catch (error) {
      console.error('Error fetching CAR documents:', error);
    }
  };

  // Calculate real-time chart data from complaints
  const defectTrendsData = React.useMemo(() => {
    const monthlyData: { [key: string]: number } = {};
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Initialize all months with 0
    months.forEach(month => monthlyData[month] = 0);
    
    // Count complaints by month
    complaints.forEach(complaint => {
      const month = new Date(complaint.created_at).toLocaleDateString('en-US', { month: 'short' });
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });
    
    return months.map(month => ({ month, defects: monthlyData[month] }));
  }, [complaints]);

  const productCategoryData = React.useMemo(() => {
    const monthlyCategories: { [key: string]: { metallic: number; tops: number; accura: number; sundry: number } } = {};
    
    complaints.forEach(complaint => {
      const month = new Date(complaint.created_at).toLocaleDateString('en-US', { month: 'short' });
      if (!monthlyCategories[month]) {
        monthlyCategories[month] = { metallic: 0, tops: 0, accura: 0, sundry: 0 };
      }
      
      const category = complaint.product_category?.toLowerCase();
      if (category && monthlyCategories[month][category as keyof typeof monthlyCategories[string]]) {
        monthlyCategories[month][category as keyof typeof monthlyCategories[string]]++;
      }
    });
    
    return Object.entries(monthlyCategories).map(([category, counts]) => ({
      category,
      ...counts
    }));
  }, [complaints]);

  const categories = ["All", "Metallic", "Tops", "Accura", "Sundry"];
  
  const filteredComplaints = selectedCategory === "All" 
    ? complaints 
    : complaints.filter(complaint => complaint.product_category === selectedCategory.toLowerCase());

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-red-100 text-red-800 border-red-200";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "closed":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleDownloadCIR = async (complaint: any) => {
    try {
      const complaintData = {
        complaint_number: complaint.complaint_number,
        customer_name: complaint.customer_name,
        product_category: complaint.product_category,
        issue_description: complaint.issue_description,
        defect_type: complaint.defect_type,
        complaint_date: complaint.complaint_date,
        status: complaint.status,
        severity: complaint.severity,
        assigned_to: complaint.assigned_to,
        created_at: complaint.created_at,
        resolution_notes: complaint.resolution_notes,
      };

      const blob = await generateComplaintInvestigationReport(complaintData);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `CIR-${complaint.complaint_number || 'report'}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success(t("notifications.documentDownloaded"));
    } catch (error) {
      console.error('Error generating CIR document:', error);
      toast.error(t("notifications.documentFailed"));
    }
  };

  const handleViewComplaint = (complaint: any) => {
    handleDownloadCIR(complaint);
  };

  const handleDownloadCAR = async (carNumber: string) => {
    try {
      // Find the CAR document by CAR number
      const carDoc = carDocuments.find(doc => doc.car_number === carNumber);
      
      if (!carDoc) {
        toast.error("CAR document not found");
        return;
      }

      // Download the CAR document from Supabase storage
      const { data, error } = await supabase.storage
        .from('car-documents')
        .download(carDoc.document_url);

      if (error) throw error;

      // Create download link
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = carDoc.document_name || `${carNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("CAR document downloaded successfully");
    } catch (error) {
      console.error('Error downloading CAR document:', error);
      toast.error("Failed to download CAR document");
    }
  };

  const getCarNumbersForComplaint = (complaintNumber: string) => {
    return carDocuments
      .filter(doc => doc.cir_number === complaintNumber)
      .map(doc => doc.car_number);
  };

  const chartConfig = {
    defects: {
      label: "Defects",
      color: "#3b82f6",
    },
    metallic: {
      label: "Metallic",
      color: "#3b82f6",
    },
    tops: {
      label: "Tops", 
      color: "#f59e0b",
    },
    accura: {
      label: "Accura",
      color: "#10b981",
    },
    sundry: {
      label: "Sundry",
      color: "#8b5cf6",
    },
  };

  return (
    <div className="space-y-6">
      {/* Header with Total Complaints */}
      <div className="bg-blue-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{complaints.length}</h1>
            <p className="text-blue-100">{t("dashboard.totalComplaints")}</p>
          </div>
          <div className="text-blue-100 text-sm">
            {t("complaints.liveDataUpdates")}
          </div>
        </div>
      </div>

      {/* Product Categories Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">{t("complaints.productCategories")}</CardTitle>
          <CardDescription>{t("complaints.filterByCategory")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={`${
                  selectedCategory === category 
                    ? "bg-blue-600 hover:bg-blue-700 text-white" 
                    : "border-blue-200 text-blue-600 hover:bg-blue-50"
                }`}
              >
                {category}
                {category !== "All" && (
                  <span className="ml-2 text-xs bg-white/20 px-1.5 py-0.5 rounded">
                    {complaints.filter(c => c.product_category === category.toLowerCase()).length}
                  </span>
                )}
                {category === "All" && (
                  <span className="ml-2 text-xs bg-white/20 px-1.5 py-0.5 rounded">
                    {complaints.length}
                  </span>
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Defect Trends Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              {t("complaints.liveDefectTrends")}
            </CardTitle>
            <CardDescription>{t("complaints.defectPatternsDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={defectTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="defects" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Product Category Trends */}
        <Card>
          <CardHeader>
            <CardTitle>{t("complaints.categoryTrends")}</CardTitle>
            <CardDescription>{t("complaints.monthlyVolumeDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productCategoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="metallic" fill="#3b82f6" />
                  <Bar dataKey="tops" fill="#f59e0b" />
                  <Bar dataKey="accura" fill="#10b981" />
                  <Bar dataKey="sundry" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Complaints */}
      <Card>
        <CardHeader>
        <CardTitle>Recent Complaints</CardTitle>
        <CardDescription>Latest complaint submissions with linked CAR numbers and download options</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                 <TableHead>CIR Number</TableHead>
                 <TableHead>Mill Name</TableHead>
                 <TableHead>Product Category</TableHead>
                 <TableHead>Complaint Type</TableHead>
                 <TableHead>CAR Numbers</TableHead>
                 <TableHead>Status</TableHead>
                 <TableHead>Download CIR</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
               {loading ? (
                <TableRow>
                   <TableCell colSpan={8} className="text-center py-8">
                     Loading...
                   </TableCell>
                </TableRow>
              ) : filteredComplaints.length === 0 ? (
                <TableRow>
                   <TableCell colSpan={8} className="text-center py-8">
                     No complaints found
                   </TableCell>
                </TableRow>
              ) : (
                  filteredComplaints.map((complaint) => {
                    const carNumbers = getCarNumbersForComplaint(complaint.complaint_number);
                    return (
                      <TableRow key={complaint.id}>
                        <TableCell className="font-medium">
                          <Button 
                            variant="link" 
                            className="text-blue-600 p-0 h-auto font-normal underline"
                            onClick={() => handleViewComplaint(complaint)}
                          >
                            {complaint.complaint_number}
                          </Button>
                        </TableCell>
                        <TableCell>{complaint.customer_name}</TableCell>
                        <TableCell className="capitalize">{complaint.product_category}</TableCell>
                        <TableCell>{complaint.defect_type || 'N/A'}</TableCell>
                        <TableCell>
                          {carNumbers.length > 0 ? (
                            <div className="flex flex-col gap-1">
                              {carNumbers.map((carNumber, index) => (
                                <Button 
                                  key={index}
                                  variant="link" 
                                  className="text-blue-600 p-0 h-auto font-normal underline text-left"
                                  onClick={() => handleDownloadCAR(carNumber)}
                                >
                                  {carNumber}
                                </Button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400">No CAR</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(complaint.status)}>
                            {complaint.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDownloadCIR(complaint)}
                            title="Download Complaint Investigation Report"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </TableCell>
                        <TableCell>
                         <Button 
                           variant="outline" 
                           size="sm"
                           onClick={() => handleViewComplaint(complaint)}
                         >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};