-- Create complaints table
CREATE TABLE public.complaints (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  product_category TEXT NOT NULL,
  issue_description TEXT NOT NULL,
  defect_type TEXT NOT NULL,
  complaint_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'closed', 'in-progress')),
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  assigned_to TEXT,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create sales visits table  
CREATE TABLE public.sales_visits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  visit_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_contact TEXT NOT NULL,
  visit_type TEXT NOT NULL CHECK (visit_type IN ('new', 'follow-up', 'support')),
  visit_date DATE NOT NULL,
  representative_name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  outcome TEXT,
  next_follow_up_date DATE,
  expected_value DECIMAL(15,2),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_visits ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (since no auth is implemented yet)
CREATE POLICY "Allow all operations on complaints" 
ON public.complaints 
FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow all operations on sales_visits" 
ON public.sales_visits 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_sales_visits_updated_at
  BEFORE UPDATE ON public.sales_visits
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_complaints_status ON public.complaints(status);
CREATE INDEX idx_complaints_date ON public.complaints(complaint_date);
CREATE INDEX idx_sales_visits_status ON public.sales_visits(status);
CREATE INDEX idx_sales_visits_date ON public.sales_visits(visit_date);
CREATE INDEX idx_sales_visits_follow_up ON public.sales_visits(next_follow_up_date);

-- Enable realtime for live updates
ALTER publication supabase_realtime ADD TABLE public.complaints;
ALTER publication supabase_realtime ADD TABLE public.sales_visits;