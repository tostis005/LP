# Photographic showcase backgrounds
Ten internal examples only, including Café Noma. The existing Noma artwork remains a fallback; newer uploads and gallery selections are not replaced. Photos selected by business category from Unsplash (Unsplash License), not AI-generated. At build time, the script copies and optimizes them to local WebP files; no third-party browser request. If a download fails, the original design remains underneath. No migrations or business data changes.
- brunch-club: [Lala Azizli](https://unsplash.com/photos/2h9_d8JPIO0)
- barba-norte: [Federico Tonini](https://unsplash.com/photos/5WttPbwX73c)
- studio-verde: [Mikayla van Staden](https://unsplash.com/photos/ompwRsGuTiA)
- taco-lumbre: [Hybrid Storytellers](https://unsplash.com/photos/MujcCMdGW3s)
- pan-mar: [Bayu Syaits](https://unsplash.com/photos/zaiD7Js5hIA)
- dulce-frontera: [Serghey Savchuk](https://unsplash.com/photos/kXF3p9OmT9w)
- punto-fit: [Jason Grant](https://unsplash.com/photos/m4Jqyv5VwqY)
- lavanda-spa: [Zita Timár](https://unsplash.com/photos/vSnF4WhHEL4)
- marea-pets: [Helena Lopes](https://unsplash.com/photos/wANqTQHVN7o)
- cafe-noma: [Olena Bohovyk](https://unsplash.com/photos/G5rFrfZx8YY)
Rollback: revert this single commit; prior main is 15de731d4746908596136b63ab2d233b396ac72f.

Café Noma refresh: [Fajar Imani Firdaus — coffee and croissant](https://unsplash.com/photos/a-cup-of-coffee-and-a-croissant-on-a-wooden-table-fCUHx-iVGBE), Unsplash License. New filename avoids stale cached artwork. The original business design remains a fallback.

## Public landing and shared chain cards
- Nivela Gelato: the previously approved original image, versioned in `assets/public-example-photos/nivela-gelato-original.png`; responsive WebP output is made locally, not downloaded or regenerated.
- Arturos: [official brand catalogue](https://www.arturos.com.ve/), exact product photo and authentic alternatives recorded in `lib/franchise-card-photos.json`.
- El Pollo Loco (Mexico): [Lincoln, Monterrey delivery listing](https://web.didiglobal.com/mx/food/monterrey-nle/el-pollo-loco-lincoln/5764607757261734319/); alternate photos are from the Mexican chain or its delivery listings. No American-chain or generated chicken photograph is used.
Third-party photos remain subject to the source owners' terms. The catalogue audit caches the selected photo or its available real alternate. The shared renderer always uses cover cropping; no inline thumbnail sizing or letterboxing.
