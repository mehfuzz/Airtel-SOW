-- Supabase Migration: Create sow_documents table
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

CREATE TABLE IF NOT EXISTS sow_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_title TEXT DEFAULT '',
  project_description TEXT DEFAULT '',
  project_code TEXT DEFAULT '',
  department TEXT DEFAULT '',
  vendor_name TEXT DEFAULT '',
  vendor_contact TEXT DEFAULT '',
  vendor_gstin TEXT DEFAULT '',
  vendor_address TEXT DEFAULT '',
  scope_description TEXT DEFAULT '',
  objectives TEXT DEFAULT '',
  exclusions TEXT DEFAULT '',
  deliverables JSONB DEFAULT '[]'::jsonb,
  start_date TEXT DEFAULT '',
  end_date TEXT DEFAULT '',
  milestones TEXT DEFAULT '',
  total_budget TEXT DEFAULT '',
  currency TEXT DEFAULT 'INR',
  payment_terms TEXT DEFAULT '',
  warranty TEXT DEFAULT '',
  sla TEXT DEFAULT '',
  penalties TEXT DEFAULT '',
  validation_result JSONB,
  status TEXT DEFAULT 'submitted',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (optional, recommended)
ALTER TABLE sow_documents ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (adjust for production)
CREATE POLICY "Allow all operations on sow_documents"
  ON sow_documents
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Index for faster listing
CREATE INDEX IF NOT EXISTS idx_sow_created_at ON sow_documents(created_at DESC);
