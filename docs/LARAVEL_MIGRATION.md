# Laravel CMS Geçiş Rehberi (`fettahpolat.dev`)

Bu statik çekirdek site, ileride **Laravel (Blade + Filament/Nova/özel CMS + Eloquent)** yapısına en düşük eforla taşınacak şekilde veri modellerinden ayrıştırılmıştır.

## 1. JSON Modelleri → Eloquent Modelleri Eşleşmesi

| Statik JSON Kaynağı | Laravel Modeli | Tablo Adı | API Uç Noktası |
| :--- | :--- | :--- | :--- |
| `data/profile.json` | `App\Models\Profile` | `profiles` | `GET /api/v1/profile` |
| `data/modules.json` | `App\Models\Module` | `modules` | `GET /api/v1/modules` |
| `data/experiences.json` | `App\Models\Experience` | `experiences` | `GET /api/v1/experiences` |
| `data/skills.json` | `App\Models\SkillGroup` | `skill_groups` | `GET /api/v1/skills` |
| `data/credentials.json` | `App\Models\Credential` | `credentials` | `GET /api/v1/credentials` |

## 2. Önerilen Modül Tablosu (`modules`) Şeması

```php
Schema::create('modules', function (Blueprint $table) {
    $table->id();
    $table->string('slug')->unique();
    $table->string('repo')->nullable();
    $table->string('title');
    $table->string('subtitle')->nullable();
    $table->string('category'); // edtech | finance | cms | pages
    $table->boolean('is_github_pages')->default(false);
    $table->boolean('featured')->default(false);
    $table->string('year', 20);
    $table->string('status', 30)->default('Yayında');
    $table->string('path')->nullable();
    $table->string('github_url')->nullable();
    $table->string('cover')->nullable();
    $table->text('summary');
    $table->json('details')->nullable();
    $table->json('stack')->nullable();
    $table->string('laravel_module')->nullable();
    $table->unsignedInteger('sort_order')->default(0);
    $table->timestamps();
});
```

## 3. İki Aşamalı Geçiş Stratejisi

1. **Hızlı API Bağlantısı:** Mevcut `css/tokens.css`, `css/app.css` ve `js/` dosyaları doğrudan `public/` altına alınır; Blade şablonunda `window.FP_API_BASE = '/api/v1';` tanımlanarak statik JSON yerine Laravel JSON Controller'ları okunur.
2. **Tam SSR Blade + Modüler Yapı:** Her bağımsız uygulama (`Modules\DersAtolyesi`, `Modules\EkstreTakip` vb.) ister alt yol proxy/GitHub Pages olarak yaşamaya devam eder, ister `nwidart/laravel-modules` paketiyle Laravel çekirdeğine bağlanır.
