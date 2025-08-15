import { useState, useEffect } from "react";
import { Search, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CARDocument {
  id: string;
  car_number: string;
  cir_number: string;
  document_name: string;
  document_url: string;
  uploaded_by: string;
  uploaded_at: string;
}

export const DownloadCARTab = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [carDocuments, setCarDocuments] = useState<CARDocument[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<CARDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCARDocuments();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredDocuments(carDocuments);
    } else {
      const filtered = carDocuments.filter(
        doc =>
          doc.car_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.cir_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.document_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredDocuments(filtered);
    }
  }, [searchTerm, carDocuments]);

  const fetchCARDocuments = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('car_documents')
        .select('*')
        .order('uploaded_at', { ascending: false });

      if (error) throw error;

      setCarDocuments(data || []);
    } catch (error) {
      console.error('Error fetching CAR documents:', error);
      toast({
        title: "Error",
        description: "Failed to fetch CAR documents",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadCAR = async (document: CARDocument) => {
    try {
      // If document_url is a full URL, download directly
      if (document.document_url.startsWith('http')) {
        const link = window.document.createElement('a');
        link.href = document.document_url;
        link.download = document.document_name;
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
      } else {
        // If it's a storage path, get the public URL
        const { data, error } = await supabase.storage
          .from('car-documents')
          .download(document.document_url);

        if (error) throw error;

        const url = URL.createObjectURL(data);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = document.document_name;
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      toast({
        title: "Success",
        description: `Downloaded ${document.document_name}`,
      });
    } catch (error) {
      console.error('Error downloading CAR:', error);
      toast({
        title: "Error",
        description: "Failed to download CAR document",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Download CAR Documents
        </CardTitle>
        <CardDescription>
          Search and download Complaint Analysis Reports (CARs) by CIR number or CAR number
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by CIR number, CAR number, or document name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Documents List */}
        <ScrollArea className="h-96">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-muted-foreground">Loading CAR documents...</div>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              {searchTerm ? "No CAR documents found matching your search" : "No CAR documents available"}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDocuments.map((document) => (
                <Card key={document.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-blue-600">
                            {document.car_number}
                          </Badge>
                          <Badge variant="secondary">
                            CIR: {document.cir_number}
                          </Badge>
                        </div>
                        <h4 className="font-medium text-sm mb-1">
                          {document.document_name}
                        </h4>
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>Uploaded by: {document.uploaded_by || 'Unknown'}</p>
                          <p>Date: {formatDate(document.uploaded_at)}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => downloadCAR(document)}
                        className="ml-4 flex-shrink-0"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Summary */}
        {!loading && (
          <div className="text-sm text-muted-foreground border-t pt-4">
            Showing {filteredDocuments.length} of {carDocuments.length} CAR documents
          </div>
        )}
      </CardContent>
    </Card>
  );
};