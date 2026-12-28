# fettahpolat.dev — Çekirdek Portfolyo ve Modül Merkezi

Fettah Polat’ın kişisel portfolyo sitesi ve GitHub Pages uygulamalarını tek çatı altında toplayan modüler web çekirdeği.

## Mimari Özellikler

- **Çekirdek + Modüller Yaklaşımı:** `fettahpolat.github.io` (özel alan adıyla `fettahpolat.dev`) ana merkezdir. Aynı GitHub hesabındaki tüm GitHub Pages depoları otomatik olarak alt yol olarak çalışır:
  - `atolye.fettahpolat.dev` → `fettahpolat/ders-atolyesi`
  - `muhasebe.fettahpolat.dev` → `fettahpolat/muhasebe-otomasyonu`
  - Yeni açılacak her GitHub Pages projesi `js/github-pages.js` üzerinden otomatik keşfedilir.
- **Laravel CMS’e Hazır Veri Katmanı:** Tüm içerikler `data/*.json` modellerinden okunur (`docs/LARAVEL_MIGRATION.md`).
- **Tasarım:** Açık/koyu tema destekli, saf Vanilla HTML/CSS/JS, sıfır bağımlılık, hızlı yükleme.

## GitHub’a Yükleme ve Yayına Alma

1. GitHub’da **`fettahpolat.github.io`** adında boş bir **Public** depo oluşturun.
2. Bu klasörden gönderin:
   ```bash
   git remote add origin https://github.com/fettahpolat/fettahpolat.github.io.git
   git push -u origin main
   ```
3. Depo ayarlarında **Settings → Pages → Build and deployment** bölümünden **Deploy from a branch (`main` / `/root`)** seçin. Site anında `https://fettahpolat.github.io/` adresinde yayına girer.

## `fettahpolat.dev` Özel Alan Adını Bağlama

Alan adı DNS panelinizde (Cloudflare / registrar) aşağıdaki kayıtları ekleyin:

- **A Kayıtları (`@`):**
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- **CNAME Kaydı (`www`):** `fettahpolat.github.io`

Ardından GitHub deposunda **Settings → Pages → Custom domain** alanına `fettahpolat.dev` yazıp **Enforce HTTPS** seçeneğini açın. Bu işlemden sonra tüm GitHub Pages projeleriniz otomatik olarak:
- `https://fettahpolat.dev/`
- `https://atolye.fettahpolat.dev/`
- `https://muhasebe.fettahpolat.dev/`
adreslerinden yayınlanacaktır.
