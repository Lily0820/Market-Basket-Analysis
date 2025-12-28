-- Create cross_sell_recommendations table
CREATE TABLE public.cross_sell_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  antecedents TEXT NOT NULL,
  consequents TEXT NOT NULL,
  support DOUBLE PRECISION NOT NULL DEFAULT 0,
  confidence DOUBLE PRECISION NOT NULL DEFAULT 0,
  lift DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bundle_suggestions table
CREATE TABLE public.bundle_suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  antecedents TEXT NOT NULL,
  consequents TEXT NOT NULL,
  support DOUBLE PRECISION NOT NULL DEFAULT 0,
  confidence DOUBLE PRECISION NOT NULL DEFAULT 0,
  lift DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create co_locate_recommendations table
CREATE TABLE public.co_locate_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  antecedents TEXT NOT NULL,
  consequents TEXT NOT NULL,
  support DOUBLE PRECISION NOT NULL DEFAULT 0,
  confidence DOUBLE PRECISION NOT NULL DEFAULT 0,
  lift DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create store_layout_promotions table
CREATE TABLE public.store_layout_promotions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  antecedents TEXT NOT NULL,
  consequents TEXT NOT NULL,
  support DOUBLE PRECISION NOT NULL DEFAULT 0,
  confidence DOUBLE PRECISION NOT NULL DEFAULT 0,
  lift DOUBLE PRECISION NOT NULL DEFAULT 0,
  promo_type TEXT NOT NULL DEFAULT 'Bundle',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables (public read/write for now - no auth required)
ALTER TABLE public.cross_sell_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bundle_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_locate_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_layout_promotions ENABLE ROW LEVEL SECURITY;

-- Create public access policies for all tables
CREATE POLICY "Allow public read access" ON public.cross_sell_recommendations FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON public.cross_sell_recommendations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON public.cross_sell_recommendations FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON public.cross_sell_recommendations FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON public.bundle_suggestions FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON public.bundle_suggestions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON public.bundle_suggestions FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON public.bundle_suggestions FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON public.co_locate_recommendations FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON public.co_locate_recommendations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON public.co_locate_recommendations FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON public.co_locate_recommendations FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON public.store_layout_promotions FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON public.store_layout_promotions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON public.store_layout_promotions FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON public.store_layout_promotions FOR DELETE USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_cross_sell_updated_at
  BEFORE UPDATE ON public.cross_sell_recommendations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bundle_updated_at
  BEFORE UPDATE ON public.bundle_suggestions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_co_locate_updated_at
  BEFORE UPDATE ON public.co_locate_recommendations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_store_layout_updated_at
  BEFORE UPDATE ON public.store_layout_promotions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();