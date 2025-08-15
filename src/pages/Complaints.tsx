import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ComplaintsList } from "@/components/complaints/ComplaintsList";
import { RaiseComplaintForm } from "@/components/complaints/RaiseComplaintForm";
import { UploadCARForm } from "@/components/complaints/UploadCARForm";
import { ReportsForm } from "@/components/complaints/ReportsForm";

export const Complaints = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("view");

  // Handle URL tab parameter
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && ["view", "raise", "upload-car", "reports"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-50 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Customer Complaints</h1>
          <p className="text-muted-foreground mt-2">
            Quality management and complaint tracking system
          </p>
        </div>

        {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex flex-wrap gap-2 md:gap-3 bg-blue-50 border border-blue-200 p-1 rounded-md">
              <TabsTrigger 
                value="view"
                className="flex-1 basis-1/2 md:basis-1/4 h-10 text-sm md:text-base data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-blue-100 transition-all duration-200"
              >
                View Complaints
              </TabsTrigger>
              <TabsTrigger 
                value="raise"
                className="flex-1 basis-1/2 md:basis-1/4 h-10 text-sm md:text-base data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-blue-100 transition-all duration-200"
              >
                Raise Complaint
              </TabsTrigger>
              <TabsTrigger 
                value="upload-car"
                className="flex-1 basis-1/2 md:basis-1/4 h-10 text-sm md:text-base data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-blue-100 transition-all duration-200"
              >
                Upload CAR
              </TabsTrigger>
              <TabsTrigger 
                value="reports"
                className="flex-1 basis-1/2 md:basis-1/4 h-10 text-sm md:text-base data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-blue-100 transition-all duration-200"
              >
                Reports
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="view" className="mt-6">
              <ComplaintsList />
            </TabsContent>
            
            <TabsContent value="raise" className="mt-6">
              <RaiseComplaintForm />
            </TabsContent>
            
            <TabsContent value="upload-car" className="mt-6">
              <UploadCARForm />
            </TabsContent>
            
            <TabsContent value="reports" className="mt-6">
              <ReportsForm />
            </TabsContent>
          </Tabs>
      </div>
    </div>
  );
};