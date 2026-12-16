set -euo pipefail
umask 077
batch_dir="$HOME/.local/share/lp-crm-batches/20261207"
work=$(mktemp -d "$batch_dir/thalamus-v24.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
tmp="$work/contactos.csv"
base64 -d > "$work/encrypted"
test "$(wc -c < "$work/encrypted")" -eq 76416
split -b 384 -d -a 4 "$work/encrypted" "$work/block."
for block in "$work"/block.*; do
  openssl pkeyutl -decrypt -inkey "$batch_dir/key.pem" -in "$block" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -pkeyopt rsa_mgf1_md:sha256 >> "$tmp"
done
sha=e8dbe6a897990d6dd3df49706935462b03358d06d0b5f40e4eecb307b3897b91
echo "$sha  $tmp" | sha256sum -c --status
cd /opt/lp
compose=(docker compose --env-file .env.production)
if ! docker info >/dev/null 2>&1; then compose=(sudo -n docker compose --env-file .env.production); fi
{
  cat <<'SQL'
BEGIN;
DO $constraint$
DECLARE existing_check text;
BEGIN
 SELECT pg_get_expr(conbin,conrelid) INTO STRICT existing_check
 FROM pg_constraint
 WHERE conrelid='public.crm_staged_csv'::regclass AND conname='crm_staged_csv_filename_check' AND contype='c';
 IF position('Thalamus-Fidel-Wallet-V24-Clientes-finales.csv' in existing_check)=0 THEN
   ALTER TABLE public.crm_staged_csv DROP CONSTRAINT crm_staged_csv_filename_check;
   EXECUTE format('ALTER TABLE public.crm_staged_csv ADD CONSTRAINT crm_staged_csv_filename_check CHECK ((%s) OR filename = %L)',existing_check,'Thalamus-Fidel-Wallet-V24-Clientes-finales.csv');
 END IF;
END $constraint$;
CREATE TEMP TABLE incoming (data text) ON COMMIT DROP;
COPY incoming FROM STDIN;
SQL
  base64 -w0 "$tmp"
  printf '\n\\.\n'
  cat <<'SQL'
INSERT INTO public.crm_staged_csv(filename,sha256,data)
SELECT 'Thalamus-Fidel-Wallet-V24-Clientes-finales.csv','e8dbe6a897990d6dd3df49706935462b03358d06d0b5f40e4eecb307b3897b91',decode(data,'base64') FROM incoming
ON CONFLICT(filename) DO NOTHING;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.crm_staged_csv s,incoming i WHERE s.filename='Thalamus-Fidel-Wallet-V24-Clientes-finales.csv' AND s.data=decode(i.data,'base64') AND s.sha256='e8dbe6a897990d6dd3df49706935462b03358d06d0b5f40e4eecb307b3897b91') THEN
   RAISE EXCEPTION 'Ya existe una versión distinta del lote.';
 END IF;
END $$;
COMMIT;
SELECT filename, octet_length(data) AS bytes, NOT EXISTS (SELECT 1 FROM public.crm_import_runs r WHERE r.filename=s.filename AND r.report->>'sha256'=s.sha256) AS pendiente FROM public.crm_staged_csv s WHERE filename='Thalamus-Fidel-Wallet-V24-Clientes-finales.csv';
SQL
} | "${compose[@]}" exec -T db sh -c 'psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
