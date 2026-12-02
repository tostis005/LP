ALTER TABLE public.crm_staged_csv DROP CONSTRAINT IF EXISTS crm_staged_csv_filename_check;
ALTER TABLE public.crm_staged_csv ADD CONSTRAINT crm_staged_csv_filename_check CHECK (filename ~ '^(osm-venezuela|crm-caracas)-[0-9]{8}[.]csv$');
