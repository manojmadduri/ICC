import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, AlertTriangle, CheckCircle, Users, TrendingUp, MapPin, Calendar, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/contexts/AuthContext";
import { checkAccess } from "@/lib/access";

export const Dashboard = () => {
  const { t, formatCurrency: formatCurrencyI18n } = useTranslation();
  const { user } = useAuth();
  const { isManagement } = checkAccess(user);
  const [complaintsData, setComplaintsData] = useState({
    total: 0,
    closed: 0,
    pending: 0
  });

  const [salesData, setSalesData] = useState({
    totalVisits: 0,
    todaysVisits: 0,
    followUpDue: 0,
    expectedValue: 0,
    todaysVisitsByRep: [] as { rep: string; count: number }[]
  });

  const [selectedRep, setSelectedRep] = useState("all");

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time subscriptions
    const complaintsChannel = supabase
      .channel('complaints-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'complaints'
      }, () => {
        fetchComplaintsData();
      })
      .subscribe();

    const salesChannel = supabase
      .channel('sales-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'sales_visits'
      }, () => {
        fetchSalesData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(complaintsChannel);
      supabase.removeChannel(salesChannel);
    };
  }, []);

  const fetchDashboardData = async () => {
    await Promise.all([fetchComplaintsData(), fetchSalesData()]);
  };

  const fetchComplaintsData = async () => {
    try {
      const { data: complaints, error } = await supabase
        .from('complaints')
        .select('status');

      if (error) throw error;

      const total = complaints?.length || 0;
      const closed = complaints?.filter(c => c.status === 'closed').length || 0;
      const pending = complaints?.filter(c => c.status === 'pending').length || 0;

      setComplaintsData({ total, closed, pending });
    } catch (error) {
      console.error('Error fetching complaints data:', error);
    }
  };

  const fetchSalesData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const [visitsRes, todaysVisitsRes, followUpRes] = await Promise.all([
        supabase.from('sales_visits').select('expected_value'),
        supabase.from('sales_visits').select('representative_name').eq('visit_date', today),
        supabase.from('sales_visits').select('id').lte('next_follow_up_date', nextWeek).gte('next_follow_up_date', today)
      ]);

      const totalVisits = visitsRes.data?.length || 0;
      const todaysVisits = todaysVisitsRes.data?.length || 0;
      const followUpDue = followUpRes.data?.length || 0;
      const expectedValue = visitsRes.data?.reduce((sum, visit) => sum + (Number(visit.expected_value) || 0), 0) || 0;

      // Group today's visits by representative
      const repCounts = todaysVisitsRes.data?.reduce((acc: Record<string, number>, visit) => {
        acc[visit.representative_name] = (acc[visit.representative_name] || 0) + 1;
        return acc;
      }, {}) || {};

      const todaysVisitsByRep = Object.entries(repCounts).map(([rep, count]) => ({ rep, count }));

      setSalesData({
        totalVisits,
        todaysVisits,
        followUpDue,
        expectedValue,
        todaysVisitsByRep
      });
    } catch (error) {
      console.error('Error fetching sales data:', error);
    }
  };

  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${value.toLocaleString()}`;
  };

  const getFilteredTodaysVisits = () => {
    if (selectedRep === "all") return salesData.todaysVisits;
    const repData = salesData.todaysVisitsByRep.find(r => r.rep === selectedRep);
    return repData ? repData.count : 0;
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">{t("navigation.dashboard")}</h1>
          <p className="text-muted-foreground mt-2">
            {t("dashboard.subtitle")}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Link to="/complaints?tab=raise">
            <Button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white shadow-lg text-lg font-semibold transition-all duration-200">
              <Plus className="h-6 w-6 mr-2" />
              {t("dashboard.logNewComplaint")}
            </Button>
          </Link>
<Link to="/sales/new">
  <Button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white shadow-lg text-lg font-semibold transition-all duration-200">
    <Plus className="h-6 w-6 mr-2" />
    Customer Contact Report (CCR)
  </Button>
</Link>
        </div>

        {/* Complaints Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">{t("dashboard.complaintsOverview")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-blue-50/50 border-blue-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.totalComplaints")}</CardTitle>
                <FileText className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-700">{complaintsData.total}</div>
                <p className="text-xs text-muted-foreground">{t("dashboard.allTimeComplaints")}</p>
              </CardContent>
            </Card>

            <Card className="bg-green-50/50 border-green-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.closedComplaints")}</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-700">{complaintsData.closed}</div>
                <p className="text-xs text-muted-foreground">{t("dashboard.resolvedComplaints")}</p>
              </CardContent>
            </Card>

            <Card className="bg-orange-50/50 border-orange-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.pendingComplaints")}</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-700">{complaintsData.pending}</div>
                <p className="text-xs text-muted-foreground">{t("dashboard.awaitingResolution")}</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sales Visit Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">{t("dashboard.salesPerformance")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-purple-50/50 border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.totalVisits")}</CardTitle>
                <Users className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-700">{salesData.totalVisits}</div>
                <p className="text-xs text-muted-foreground">{t("dashboard.allSalesVisits")}</p>
              </CardContent>
            </Card>

            <Card className="bg-indigo-50/50 border-indigo-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.todaysVisits")}</CardTitle>
                <Calendar className="h-4 w-4 text-indigo-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-700">{getFilteredTodaysVisits()}</div>
                <div className="mt-2">
                  <Select value={selectedRep} onValueChange={setSelectedRep}>
                    <SelectTrigger className="w-full h-8 text-xs">
                      <SelectValue placeholder={t("dashboard.filterByRep")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("dashboard.allRepresentatives")} ({salesData.todaysVisits})</SelectItem>
                      {salesData.todaysVisitsByRep.map(({ rep, count }) => (
                        <SelectItem key={rep} value={rep}>
                          {rep} ({count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-pink-50/50 border-pink-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.followUpDue")}</CardTitle>
                <MapPin className="h-4 w-4 text-pink-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-pink-700">{salesData.followUpDue}</div>
                <p className="text-xs text-muted-foreground">{t("dashboard.next7Days")}</p>
              </CardContent>
            </Card>

            <Card className="bg-emerald-50/50 border-emerald-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("dashboard.expectedSalesValue")}</CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-700">{formatCurrency(salesData.expectedValue)}</div>
                <p className="text-xs text-muted-foreground">
                  {salesData.totalVisits > 0 ? t("dashboard.avgPerVisit", { amount: formatCurrencyI18n(salesData.expectedValue / salesData.totalVisits) }) : t("dashboard.noVisitsYet")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};