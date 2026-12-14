#!/usr/bin/env bash
# Verify actual public HTML, not text embedded in Next.js flight scripts.
set -euo pipefail
base="${1:?Base URL required}"
base="${base%/}"
dir="$(mktemp -d)"
trap 'rm -rf "$dir"' EXIT
page() {
 local path="$1" file="$2" status
 status="$(curl -sS --max-time 15 -H 'Cache-Control: no-cache' -o "$dir/$file" -w '%{http_code}' "$base$path")"
 if [[ "$status" != 200 ]]; then echo "PUBLIC_FAIL $path HTTP=$status"; return 1; fi
}
page / customer
page /inicio customer_alias
if grep -Fq 'Preparando tu espacio' "$dir/customer"; then echo 'PUBLIC_FAIL root serves login router'; exit 1; fi
grep -Fq '<h1>Tus lugares favoritos.' "$dir/customer_alias" || { echo 'PUBLIC_FAIL /inicio missing heading'; exit 1; }
grep -Fq '<main class="customer-public" data-public-landing="customer">' "$dir/customer" || { echo 'PUBLIC_FAIL / missing customer main'; exit 1; }
grep -Fq '<h1>Tus lugares favoritos.' "$dir/customer" || { echo 'PUBLIC_FAIL / missing rendered heading'; exit 1; }
grep -Fq 'href="/para-negocios"' "$dir/customer" || { echo 'PUBLIC_FAIL / missing business link'; exit 1; }
grep -Fq 'href="/entrar"' "$dir/customer" || { echo 'PUBLIC_FAIL / missing login link'; exit 1; }
page '/para-negocios' business_es
grep -Fq 'Convierte visitas en' "$dir/business_es" || { echo 'PUBLIC_FAIL business ES'; exit 1; }
page '/en/para-negocios' business_en
grep -Fq 'Turn visits into' "$dir/business_en" || { echo 'PUBLIC_FAIL business EN'; exit 1; }
grep -Fq 'regular customers.' "$dir/business_en" || { echo 'PUBLIC_FAIL business EN accent'; exit 1; }
grep -Fq 'id="comunidad"' "$dir/business_en" || { echo 'PUBLIC_FAIL business community'; exit 1; }
grep -Fq 'id="panel-negocio"' "$dir/business_en" || { echo 'PUBLIC_FAIL business dashboard'; exit 1; }
if grep -Fq 'Convierte visitas en' "$dir/business_en"; then echo 'PUBLIC_FAIL Spanish text in English business landing'; exit 1; fi
page /contacto help
grep -Fq '¿En qué podemos ayudarte?' "$dir/help" || { echo 'PUBLIC_FAIL help'; exit 1; }
page '/en/contacto' help_en
grep -Fq 'How can we help?' "$dir/help_en" || { echo 'PUBLIC_FAIL help EN'; exit 1; }
for help_file in help help_en; do
  grep -Fq 'public-header loi-public-header shared-public-header' "$dir/$help_file" || { echo 'PUBLIC_FAIL shared help header'; exit 1; }
  grep -Fq 'href="/contacto"' "$dir/$help_file" || { echo 'PUBLIC_FAIL Spanish language link'; exit 1; }
  grep -Fq 'href="/en/contacto"' "$dir/$help_file" || { echo 'PUBLIC_FAIL English language link'; exit 1; }
done
grep -Fq 'Contact us' "$dir/help_en" || { echo 'PUBLIC_FAIL English support form'; exit 1; }
grep -Fq 'Contacta con nosotros' "$dir/help" || { echo 'PUBLIC_FAIL Spanish support form'; exit 1; }
page /help help_legacy
page /solicitar-acceso legacy_access
grep -Fq 'Contacta con nosotros' "$dir/help_legacy" || { echo 'PUBLIC_FAIL legacy help'; exit 1; }
grep -Fq 'name="business_name"' "$dir/legacy_access" || { echo 'PUBLIC_FAIL legacy access form'; exit 1; }
grep -Fq 'href="/contacto"' "$dir/customer" || { echo 'PUBLIC_FAIL unified contact link'; exit 1; }
page '/en' customer_en
grep -Fq '<h1>Your favorite places.' "$dir/customer_en" || { echo 'PUBLIC_FAIL English customer landing'; exit 1; }
for public_file in customer customer_en business_es business_en help help_en; do
 grep -Fq 'shared-public-header' "$dir/$public_file" || { echo "PUBLIC_FAIL header $public_file"; exit 1; }
 grep -Fq 'shared-public-footer' "$dir/$public_file" || { echo "PUBLIC_FAIL footer $public_file"; exit 1; }
done
for public_file in customer customer_en business_es business_en; do
 grep -Fq 'customer-wallet-tab wallet-card-static' "$dir/$public_file" || { echo "PUBLIC_FAIL shared card renderer $public_file"; exit 1; }
done
page /brand/public-examples/lumora.svg lumora_logo
page /brand/public-examples/nivela.svg nivela_logo
page /brand/public-examples/nopal.svg nopal_logo
page /brand/card-photos/cafe-noma-latte-w540.webp coffee_photo
page /brand/card-photos/nivela-gelato-w540.webp gelato_photo
page /catalog/monterrey-card-art/mty-demo-bread-arboleda.webp builder_bakery
page /catalog/monterrey-card-art/mty-demo-valo-smash-burgers.webp builder_burger
page /brand/card-designs/coffee.svg coffee_art
page /brand/card-designs/icecream.svg icecream_art
# SEO landing pages: rendered content, unique canonical links, and real public routes.
page /sitemap.xml seo_sitemap
page /robots.txt seo_robots
page /recursos seo_index
grep -Fq 'Ideas para que tus clientes vuelvan' "$dir/seo_index" || { echo 'PUBLIC_FAIL SEO resource index'; exit 1; }
grep -Fq 'https://kreyviapp.com/sitemap.xml' "$dir/seo_robots" || { echo 'PUBLIC_FAIL SEO sitemap discovery'; exit 1; }
for route in demo nosotros preguntas-frecuentes privacidad terminos mi-loyally kreyvi-vs-tarjeta-de-carton kreyvi-vs-tarjeta-en-wallet; do
 page "/$route" "launch_$route"
 grep -Fq '<h1' "$dir/launch_$route" || { echo "PUBLIC_FAIL missing H1 $route"; exit 1; }
done
grep -Fq 'Agenda tu demo de 20 minutos' "$dir/launch_demo"
grep -Fq 'data-owner-preview' "$dir/business_es"
grep -Fq 'FAQPage' "$dir/launch_preguntas-frecuentes"
if [[ "${PUBLIC_SMOKE_MODE:-full}" == quick ]]; then
 page /manifest.webmanifest manifest
 grep -Eq '"start_url"[[:space:]]*:[[:space:]]*"/entrar"' "$dir/manifest" || { echo 'PUBLIC_FAIL app start URL'; exit 1; }
 echo "PUBLIC_OK $base: critical public routes, artwork, sitemap and app startup"
 exit 0
fi
for slug in software-fidelizacion-clientes tarjetas-fidelizacion-digitales programa-lealtad-negocio tarjetas-sellos-digitales fidelizacion-cafeterias fidelizacion-restaurantes sistema-puntos-recompensas programa-cashback-comercios fidelizacion-hamburgueserias fidelizacion-pizzerias fidelizacion-taquerias fidelizacion-heladerias-pastelerias fidelizacion-panaderias fidelizacion-barberias fidelizacion-peluquerias-belleza fidelizacion-gimnasios fidelizacion-tiendas-comercios fidelizacion-cadenas-franquicias menu-digital-qr menu-digital-multidioma campanas-notificaciones-clientes juegos-premios-negocios automatizar-campanas-fidelizacion medir-visitas-fidelidad-clientes base-datos-clientes-negocio ficha-digital-comercio wifi-clientes-negocio recursos/estrategias-para-fidelizar-clientes recursos/aumentar-ventas-negocio-local recursos/conseguir-mas-clientes-cafeteria recursos/ideas-recompensas-clientes-frecuentes recursos/recuperar-clientes-inactivos recursos/tarjetas-papel-vs-digitales recursos/aumentar-frecuencia-compra recursos/sellos-puntos-cashback recursos/fidelizar-sin-descuentos recursos/promociones-dias-poca-actividad recursos/rentabilidad-programa-fidelizacion recursos/errores-programa-recompensas recursos/competir-grandes-cadenas-comercio; do
 if [[ "$slug" == recursos/* ]]; then path="/$slug"; slug="${slug#recursos/}"; else path="/soluciones/$slug"; fi
 page "$path" "$slug"
 grep -Fq 'class="seo-main"' "$dir/$slug" || { echo "PUBLIC_FAIL landing $slug"; exit 1; }
 grep -Fq "https://kreyviapp.com$path" "$dir/$slug" || { echo "PUBLIC_FAIL canonical $slug"; exit 1; }
 grep -Fq "https://kreyviapp.com$path" "$dir/seo_sitemap" || { echo "PUBLIC_FAIL sitemap $slug"; exit 1; }
 grep -Fq 'customer-wallet-tab wallet-card-static' "$dir/$slug" || { echo "PUBLIC_FAIL card preview $slug"; exit 1; }
 grep -Fq 'href="/demo"' "$dir/$slug" || { echo "PUBLIC_FAIL demo CTA $slug"; exit 1; }
 grep -Fq "href=\"$path\"" "$dir/seo_index" || { echo "PUBLIC_FAIL resource link $slug"; exit 1; }
done
page /manifest.webmanifest manifest
grep -Eq '"start_url"[[:space:]]*:[[:space:]]*"/entrar"' "$dir/manifest" || { echo 'PUBLIC_FAIL app start URL'; exit 1; }
echo "PUBLIC_OK $base: customer landing, business ES/EN, help ES/EN and app startup"
