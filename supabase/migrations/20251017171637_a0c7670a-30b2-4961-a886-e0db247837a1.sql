-- Create scan_results table for secure server-side storage
CREATE TABLE public.scan_results (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scan_type text NOT NULL CHECK (scan_type IN ('url', 'email', 'sms', 'qr')),
  content text NOT NULL,
  risk_level text NOT NULL CHECK (risk_level IN ('high', 'medium', 'low')),
  indicators jsonb DEFAULT '[]'::jsonb,
  safety_measures jsonb DEFAULT '[]'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.scan_results ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own scan results"
  ON public.scan_results FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own scan results"
  ON public.scan_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scan results"
  ON public.scan_results FOR DELETE
  USING (auth.uid() = user_id);

-- Create index for performance
CREATE INDEX idx_scan_results_user_id ON public.scan_results(user_id);
CREATE INDEX idx_scan_results_created_at ON public.scan_results(created_at DESC);

-- Fix the handle_updated_at function to set search_path (fixes SUPA_function_search_path_mutable)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

-- Add DELETE policy to profiles table (from findings)
CREATE POLICY "Users can delete their own profile"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);