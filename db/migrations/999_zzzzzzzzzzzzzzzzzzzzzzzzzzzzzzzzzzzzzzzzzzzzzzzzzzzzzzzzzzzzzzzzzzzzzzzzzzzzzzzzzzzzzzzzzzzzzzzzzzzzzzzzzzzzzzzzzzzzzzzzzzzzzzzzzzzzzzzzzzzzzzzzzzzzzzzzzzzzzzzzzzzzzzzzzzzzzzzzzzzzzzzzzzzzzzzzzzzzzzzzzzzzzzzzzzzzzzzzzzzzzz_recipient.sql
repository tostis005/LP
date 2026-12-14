-- Fix the mistyped internal copy address without replaying messages already accepted by the provider.
INSERT INTO public.public_request_deliveries(kind,request_id,recipient)
SELECT kind,request_id,'daksharomero@gmail.com'
FROM public.public_request_deliveries
WHERE recipient='dasaromero@gmail.com' AND status IN ('pending','failed') AND lease IS NULL
ON CONFLICT ON CONSTRAINT public_request_deliveries_kind_request_id_recipient_key DO NOTHING;

UPDATE public.public_request_deliveries
SET status='failed',last_error='RECIPIENT_CORRECTED',lease=NULL,leased_at=NULL
WHERE recipient='dasaromero@gmail.com' AND status='pending' AND lease IS NULL;
