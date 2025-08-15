-- Add geo-location fields to complaints table
ALTER TABLE public.complaints 
ADD COLUMN latitude DECIMAL(10, 8),
ADD COLUMN longitude DECIMAL(11, 8),
ADD COLUMN location_accuracy DECIMAL(10, 2),
ADD COLUMN location_timestamp TIMESTAMP WITH TIME ZONE;

-- Add geo-location fields to sales_visits table  
ALTER TABLE public.sales_visits
ADD COLUMN latitude DECIMAL(10, 8),
ADD COLUMN longitude DECIMAL(11, 8),
ADD COLUMN location_accuracy DECIMAL(10, 2),
ADD COLUMN location_timestamp TIMESTAMP WITH TIME ZONE;

-- Create index for efficient geo-queries
CREATE INDEX idx_complaints_location ON public.complaints(latitude, longitude);
CREATE INDEX idx_sales_visits_location ON public.sales_visits(latitude, longitude);