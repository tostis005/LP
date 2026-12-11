-- Replace the retired, hard-to-read title font without modifying other card settings.
UPDATE public.businesses SET card_title_font='modern' WHERE card_title_font='display';
ALTER TABLE public.businesses DROP CONSTRAINT IF EXISTS businesses_card_title_font_check;
ALTER TABLE public.businesses ADD CONSTRAINT businesses_card_title_font_check CHECK (card_title_font IN ('default','modern','editorial','classic','rounded','geometric','mono'));
