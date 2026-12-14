-- Allow additional static external card symbologies without altering existing rows.
ALTER TABLE public.customer_external_card DROP CONSTRAINT customer_external_card_format_check;
ALTER TABLE public.customer_external_card ADD CONSTRAINT customer_external_card_format_check CHECK (format IN ('qrcode','ean13','ean8','upca','code128','code39','upce','itf','codabar','code93','datamatrix','azteccode','pdf417','databaromni','databarexpanded'));
