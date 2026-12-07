set -euo pipefail
umask 077
batch_dir="$HOME/.local/share/lp-crm-batches/20261207"
tmp=$(mktemp "$batch_dir/contactos.XXXXXXXX")
trap 'rm -f "$tmp"' EXIT
openssl cms -decrypt -binary -inform DER -recip "$batch_dir/cert.pem" -inkey "$batch_dir/key.pem" -out "$tmp"
sha=9c0e2d268aff664b545b247eff1d3116352c82f6b0aa03e8e3caf13b7fdf4622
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
 IF position('crm-internacional-20261207.csv' in existing_check)=0 THEN
   ALTER TABLE public.crm_staged_csv DROP CONSTRAINT crm_staged_csv_filename_check;
   EXECUTE format('ALTER TABLE public.crm_staged_csv ADD CONSTRAINT crm_staged_csv_filename_check CHECK ((%s) OR filename = %L)',existing_check,'crm-internacional-20261207.csv');
 END IF;
END $constraint$;
CREATE TEMP TABLE incoming (data text) ON COMMIT DROP;
COPY incoming FROM STDIN;
SQL
  base64 -w0 "$tmp"
  printf '\n\\.\n'
  cat <<'SQL'
INSERT INTO public.crm_staged_csv(filename,sha256,data)
SELECT 'crm-internacional-20261207.csv','9c0e2d268aff664b545b247eff1d3116352c82f6b0aa03e8e3caf13b7fdf4622',decode(data,'base64') FROM incoming
ON CONFLICT(filename) DO NOTHING;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.crm_staged_csv s,incoming i WHERE s.filename='crm-internacional-20261207.csv' AND s.data=decode(i.data,'base64') AND s.sha256='9c0e2d268aff664b545b247eff1d3116352c82f6b0aa03e8e3caf13b7fdf4622') THEN
   RAISE EXCEPTION 'Ya existe una versión distinta del lote.';
 END IF;
END $$;
COMMIT;
SELECT filename, octet_length(data) AS bytes, NOT EXISTS (SELECT 1 FROM public.crm_import_runs r WHERE r.filename=s.filename AND r.report->>'sha256'=s.sha256) AS pendiente FROM public.crm_staged_csv s WHERE filename='crm-internacional-20261207.csv';
SQL
} | "${compose[@]}" exec -T db sh -c 'psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
