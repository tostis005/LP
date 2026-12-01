-- Mantiene el almacenamiento en segundos y admite intervalos de hasta 365 días.
ALTER TABLE public.loyalty_programs DROP CONSTRAINT IF EXISTS loyalty_programs_min_seconds_between_awards_check;
ALTER TABLE public.loyalty_programs ADD CONSTRAINT loyalty_programs_min_seconds_between_awards_check CHECK (min_seconds_between_awards BETWEEN 0 AND 31536000);
