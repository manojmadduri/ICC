import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Users, TrendingUp, MapPin, Calendar } from "lucide-react";
import { Link } from "react-router-dom";

export const Sales = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load sales visits data
  useEffect(() => {
    const loadSalesData = async () => {
      try {
        const { data: visits, error } = await supabase
          .from('sales_visits')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        // Group visits by branch and representative
        const branchMap = new Map();
        
        visits?.forEach(visit => {
          const branchKey = visit.branch_name || visit.region_code || 'Unknown Branch';
          if (!branchMap.has(branchKey)) {
            branchMap.set(branchKey, new Map());
          }
          
          const memberMap = branchMap.get(branchKey);
          const memberKey = visit.representative_name || 'Unknown Representative';
          
          if (!memberMap.has(memberKey)) {
            memberMap.set(memberKey, {
              name: memberKey,
              branch: branchKey,
              totalVisits: 0,
              completed: 0,
              expectedValue: 0,
              expectedSalesValue: 0,
              performance: 'No visits recorded',
              activity: 'No Activity'
            });
          }
          
          const member = memberMap.get(memberKey);
          member.totalVisits += 1;
          if (visit.status === 'completed') member.completed += 1;
          member.expectedValue += Number(visit.expected_value || 0);
          member.expectedSalesValue += Number(visit.expected_sales_value || 0);
          member.performance = visit.status || 'In Progress';
          member.activity = `Last activity: ${new Date(visit.created_at).toLocaleDateString()}`;
        });

        // Convert to the expected format
        const transformedData = Array.from(branchMap.entries()).map(([branchName, memberMap]) => ({
          branch: branchName,
          memberCount: memberMap.size,
          members: Array.from(memberMap.values()).map((member: any) => ({
            name: member.name,
            branch: member.branch,
            totalVisits: member.totalVisits,
            completed: member.completed,
            expectedValue: `₹${member.expectedValue}`,
            expectedSalesValue: `₹${member.expectedSalesValue}`,
            performance: member.performance,
            activity: member.activity
          }))
        }));

        setSalesData(transformedData);
      } catch (error) {
        console.error('Error loading sales data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSalesData();

    // Set up real-time subscription
    const channel = supabase
      .channel('sales-visits-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'sales_visits' }, 
        () => {
          loadSalesData(); // Reload data on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const salesTeamData = [
    {
      branch: "AHMEDABAD BRANCH",
      memberCount: 2,
      members: [
        {
          name: "Mr. Sanjay Rai",
          branch: "AHMEDABAD BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        },
        {
          name: "Mr. Suresh K R",
          branch: "AHMEDABAD BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "COIMBATORE BRANCH",
      memberCount: 2,
      members: [
        {
          name: "G Subramanian",
          branch: "COIMBATORE BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        },
        {
          name: "M Jeevanandham",
          branch: "COIMBATORE BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "GUNTUR BRANCH",
      memberCount: 1,
      members: [
        {
          name: "Gopal Chennu",
          branch: "GUNTUR BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "LUDHIANA BRANCH",
      memberCount: 1,
      members: [
        {
          name: "BHARDWAJ RAVINDER KUMAR B",
          branch: "LUDHIANA BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "MADURAI BRANCH",
      memberCount: 3,
      members: [
        {
          name: "B Selva Pashupathi Nayagam",
          branch: "MADURAI BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        },
        {
          name: "Suresh G Kumar",
          branch: "MADURAI BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        },
        {
          name: "T Balasubrananyam",
          branch: "MADURAI BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "MUMBAI BRANCH",
      memberCount: 1,
      members: [
        {
          name: "Pratik Patil",
          branch: "MUMBAI BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "PANIPAT BRANCH",
      memberCount: 1,
      members: [
        {
          name: "Mr.Vishal Sarangal",
          branch: "PANIPAT BRANCH",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "Technologist North",
      memberCount: 1,
      members: [
        {
          name: "Mr.Mohit",
          branch: "Technologist North",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    },
    {
      branch: "Technologist South",
      memberCount: 1,
      members: [
        {
          name: "Mr.Muthuguru",
          branch: "Technologist South",
          totalVisits: 0,
          completed: 0,
          expectedValue: "₹0",
          performance: "No visits recorded",
          activity: "No Activity"
        }
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-success/10 text-success border-success/20";
      case "In Progress":
        return "bg-warning/10 text-warning border-warning/20";
      case "Scheduled":
        return "bg-primary/10 text-primary border-primary/20";
      default:
        return "bg-muted/10 text-muted-foreground border-muted/20";
    }
  };

  const getBranchColor = (branch: string) => {
    const colors = {
      "North Branch": "bg-blue-50 text-blue-700 border-blue-200",
      "South Branch": "bg-green-50 text-green-700 border-green-200",
      "East Branch": "bg-purple-50 text-purple-700 border-purple-200",
      "West Branch": "bg-orange-50 text-orange-700 border-orange-200"
    };
    return colors[branch as keyof typeof colors] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  const filteredTeamData = loading ? [] : (salesData.length > 0 ? salesData : salesTeamData).filter(branch =>
    branch.branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.members.some(member => 
      member.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const currentData = salesData.length > 0 ? salesData : salesTeamData;
  const totalMembers = currentData.reduce((sum, branch) => sum + branch.memberCount, 0);
  const totalBranches = currentData.length;
  const totalVisits = currentData.reduce((sum, branch) => 
    sum + branch.members.reduce((memberSum, member) => memberSum + member.totalVisits, 0), 0
  );
  const totalExpectedValue = currentData.reduce((sum, branch) => 
    sum + branch.members.reduce((memberSum, member) => memberSum + parseInt(member.expectedValue.replace(/[₹,]/g, '') || '0'), 0), 0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Sales Team Performance</h1>
            <p className="text-muted-foreground mt-2">
              Track sales team members and their visit performance by branch
            </p>
          </div>
          <Link to="/sales/new">
            <Button className="mt-4 sm:mt-0 gradient-primary shadow-primary">
              <Plus className="h-4 w-4 mr-2" />
              New CCR
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-100">Total Branches</CardTitle>
              <Users className="h-4 w-4 text-blue-200" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBranches}</div>
              <p className="text-xs text-blue-200">{totalMembers} team members</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-100">Total Members</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-200" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMembers}</div>
              <p className="text-xs text-green-200">Across all branches</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-100">Total Visits</CardTitle>
              <Calendar className="h-4 w-4 text-purple-200" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalVisits}</div>
              <p className="text-xs text-purple-200">All recorded visits</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-100">Expected Value</CardTitle>
              <MapPin className="h-4 w-4 text-orange-200" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalExpectedValue}</div>
              <p className="text-xs text-orange-200">Total potential</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters - Compressed Layout */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Team Management</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by branch or team member..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-9"
                />
              </div>
              <Button variant="outline" size="sm" className="flex items-center space-x-1 h-9">
                <Filter className="h-3 w-3" />
                <span>Filter</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sales Team List */}
        <div className="space-y-6">
          {filteredTeamData.map((branch) => (
            <Card key={branch.branch} className="hover:shadow-lg transition-shadow">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 py-3">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-base font-semibold text-blue-900 dark:text-blue-100">
                      {branch.branch}
                    </CardTitle>
                    <CardDescription className="text-sm text-blue-700 dark:text-blue-300">
                      {branch.memberCount} member(s)
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300 text-xs">
                    {branch.memberCount}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-0">
                  {branch.members.map((member, index) => (
                    <div 
                      key={member.name} 
                      className={`p-4 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                        index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-3 lg:space-y-0">
                        <div className="flex-1">
                          <h3 className="font-medium text-base text-foreground mb-1">{member.name}</h3>
                          <p className="text-xs text-muted-foreground mb-2">{member.branch}</p>
                          
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                            <div className="text-center p-2 bg-blue-50 dark:bg-blue-950 rounded">
                              <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">{member.totalVisits}</div>
                              <div className="text-xs text-blue-700 dark:text-blue-300">CCRs</div>
                            </div>
                            <div className="text-center p-2 bg-green-50 dark:bg-green-950 rounded">
                              <div className="text-lg font-semibold text-green-600 dark:text-green-400">{member.completed}</div>
                              <div className="text-xs text-green-700 dark:text-green-300">Done</div>
                            </div>
                            <div className="text-center p-2 bg-purple-50 dark:bg-purple-950 rounded">
                              <div className="text-sm font-semibold text-purple-600 dark:text-purple-400">{member.expectedValue}</div>
                              <div className="text-xs text-purple-700 dark:text-purple-300">Value</div>
                            </div>
                            <div className="text-center p-2 bg-orange-50 dark:bg-orange-950 rounded">
                              <div className="text-xs font-medium text-orange-600 dark:text-orange-400">Status</div>
                              <div className="text-xs text-orange-700 dark:text-orange-300 truncate">{member.performance}</div>
                            </div>
                          </div>
                          
                          <div className="mt-2">
                            <Badge variant="outline" className="text-xs py-0">
                              {member.activity}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex space-x-1">
                          <Button variant="outline" size="sm" className="text-xs px-2 py-1">
                            View
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs px-2 py-1">
                            Add CCR
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTeamData.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No team members found</h3>
              <p className="text-muted-foreground">
                {searchTerm ? "Try adjusting your search terms" : "No sales team members found"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};