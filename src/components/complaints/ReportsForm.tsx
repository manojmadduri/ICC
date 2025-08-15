import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { Download, FileSpreadsheet, FileText, Filter, Activity } from "lucide-react";

export const ReportsForm = () => {
  const [branch, setBranch] = useState("all");
  const [status, setStatus] = useState("all");
  const [period, setPeriod] = useState("month");
  const [complaints, setComplaints] = useState<any[]>([]);
  const [carDocuments, setCarDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
    fetchCarDocuments();
    
    // Set up real-time subscription for complaints
    const complaintsChannel = supabase
      .channel('reports-complaints-changes')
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
      .channel('reports-car-changes')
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

  // Filter complaints based on current filters  
  const filteredComplaints = useMemo(() => {
    return complaints.filter(complaint => {
      if (status !== "all" && complaint.status !== status) return false;
      if (branch !== "all") {
        // Map branch values to customer names or any branch identifier logic
        const branchMapping: { [key: string]: string[] } = {
          "lbo": ["LBO", "lbo"],
          "abo": ["ABO", "abo"], 
          "cbo": ["CBO", "cbo"],
          "mbo": ["MBO", "mbo"],
          "delhi": ["Delhi", "delhi"],
          "gbo": ["GBO", "gbo"],
          "sea": ["SEA", "sea"],
          "turkey": ["Turkey", "turkey"]
        };
        
        const branchKeywords = branchMapping[branch] || [branch];
        const customerName = complaint.customer_name?.toLowerCase() || "";
        const hasMatch = branchKeywords.some(keyword => 
          customerName.includes(keyword.toLowerCase())
        );
        
        if (!hasMatch) return false;
      }
      return true;
    });
  }, [complaints, status, branch]);

  // Calculate real-time data for charts based on filtered complaints
  const statusTrendsData = useMemo(() => {
    const monthlyData: { [key: string]: { total: number; closed: number; pending: number } } = {};
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Initialize all months
    months.forEach(month => {
      monthlyData[month] = { total: 0, closed: 0, pending: 0 };
    });
    
    filteredComplaints.forEach(complaint => {
      const month = new Date(complaint.created_at).toLocaleDateString('en-US', { month: 'short' });
      if (monthlyData[month]) {
        monthlyData[month].total++;
        if (complaint.status === 'closed') {
          monthlyData[month].closed++;
        } else {
          monthlyData[month].pending++;
        }
      }
    });
    
    return months.map(month => ({
      month,
      ...monthlyData[month]
    })).filter(data => data.total > 0);
  }, [filteredComplaints]);

  const branchData = useMemo(() => {
    const branchCounts: { [key: string]: number } = {};
    
    filteredComplaints.forEach(complaint => {
      // Extract branch from customer_name or use a default mapping
      const branch = complaint.customer_name || 'Unknown';
      branchCounts[branch] = (branchCounts[branch] || 0) + 1;
    });
    
    return Object.entries(branchCounts).map(([branch, complaints]) => ({
      branch: branch.length > 15 ? branch.substring(0, 15) + '...' : branch,
      complaints
    }));
  }, [filteredComplaints]);

  const productData = useMemo(() => {
    const categoryCounts: { [key: string]: number } = {};
    
    filteredComplaints.forEach(complaint => {
      const category = complaint.product_category || 'Unknown';
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });
    
    const total = filteredComplaints.length;
    const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];
    
    return Object.entries(categoryCounts).map(([name, count], index) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: total > 0 ? Math.round((count / total) * 100) : 0,
      count,
      color: colors[index % colors.length]
    }));
  }, [filteredComplaints]);

  // Calculate KPI metrics
  const totalComplaints = filteredComplaints.length;
  const closedComplaints = filteredComplaints.filter(c => c.status === 'closed').length;
  const pendingComplaints = filteredComplaints.filter(c => c.status === 'pending').length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "closed": return "bg-green-100 text-green-800";
      case "in-progress": return "bg-yellow-100 text-yellow-800";
      case "pending": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-foreground">Reports & Analytics</h2>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Activity className="w-3 h-3 mr-1" />
            Live
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Comprehensive view of complaint management and resolution analytics
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Activity className="w-4 h-4 text-green-500" />
          <span>Live as of now - Real-time data sync active</span>
        </div>
        <div className="text-sm text-muted-foreground">
          Auto-sync enabled - Charts update instantly when new CIR/CAR data is entered
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Branch:</label>
              <Select value={branch} onValueChange={setBranch}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  <SelectItem value="lbo">LBO Sales</SelectItem>
                  <SelectItem value="abo">ABO Sales</SelectItem>
                  <SelectItem value="cbo">CBO Sales</SelectItem>
                  <SelectItem value="mbo">MBO Sales</SelectItem>
                  <SelectItem value="delhi">Delhi Sales</SelectItem>
                  <SelectItem value="gbo">GBO Sales</SelectItem>
                  <SelectItem value="sea">SEA</SelectItem>
                  <SelectItem value="turkey">Turkey Branch</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status:</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Period:</label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Complaints</p>
                <p className="text-3xl font-bold text-blue-900">{totalComplaints}</p>
                <p className="text-xs text-blue-600 mt-1">Live data updates</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Closed</p>
                <p className="text-3xl font-bold text-green-900">{closedComplaints}</p>
                <p className="text-xs text-green-600 mt-1">{totalComplaints > 0 ? Math.round((closedComplaints / totalComplaints) * 100) : 0}% closure rate</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Pending</p>
                <p className="text-3xl font-bold text-orange-900">{pendingComplaints}</p>
                <p className="text-xs text-orange-600 mt-1">Awaiting action</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Trends Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Status Trends Timeline</CardTitle>
            <p className="text-sm text-muted-foreground">Multi-series status analysis with resolution patterns</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={statusTrendsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="closed" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Branch-wise Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Branch-wise Analysis (Live)
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                ✅ 6 active branches
              </Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground">Auto-updating branch performance from CIR submissions</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="branch" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="complaints" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Product Categories Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Product Categories Distribution (Live Data)</CardTitle>
          <p className="text-sm text-muted-foreground">Real-time distribution by product type</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={productData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {productData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-4">
              {productData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{item.value}%</div>
                    <div className="text-sm text-muted-foreground">{item.count} complaints</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Reports
          </CardTitle>
          <p className="text-sm text-muted-foreground">Download detailed reports in various formats</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <FileSpreadsheet className="w-6 h-6 text-green-600" />
              <span>Excel Report</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <FileText className="w-6 h-6 text-red-600" />
              <span>PDF Report</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <FileText className="w-6 h-6 text-blue-600" />
              <span>CIR Documents</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <FileText className="w-6 h-6 text-purple-600" />
              <span>CAR Documents</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Complaint Details */}
      <Card>
        <CardHeader>
          <CardTitle>Complaint Details</CardTitle>
          <p className="text-sm text-muted-foreground">Complete list of all complaints with their current status</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>CIR Number</TableHead>
                  <TableHead>Mill Name</TableHead>
                  <TableHead>Complaint Type</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Branch Name</TableHead>
                  <TableHead>CAR</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      Loading complaints...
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
                    // Find associated CAR document
                    const carDoc = carDocuments.find(car => car.cir_number === complaint.complaint_number);
                    
                    return (
                      <TableRow key={complaint.id}>
                        <TableCell className="font-medium">{complaint.complaint_number}</TableCell>
                        <TableCell>{complaint.customer_name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{complaint.defect_type}</Badge>
                        </TableCell>
                        <TableCell>{complaint.product_category}</TableCell>
                        <TableCell>{complaint.customer_name}</TableCell>
                        <TableCell>
                          {carDoc ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              {carDoc.car_number}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-gray-500">
                              Not Available
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(complaint.status)}>
                            {complaint.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(complaint.created_at).toLocaleDateString()}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};