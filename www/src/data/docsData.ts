export interface DocSubSection {
  id: string;
  title: string;
  content: string;
}

export type DocGroupKey = "foundations" | "build" | "systems";

export interface DocSection {
  id: string;
  group: DocGroupKey;
  title: string;
  shortTitle: string;
  sourcePath: string;
  description: string;
  subsections: DocSubSection[];
}

export interface DocsContent {
  meta: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    noResults: string;
    clearSearch: string;
    onThisPage: string;
    copyCode: string;
    copied: string;
    viewSource: string;
    prevLabel: string;
    nextLabel: string;
    groups: Record<DocGroupKey, string>;
  };
  sections: DocSection[];
}

export const DOCS_DATA: Record<"tr" | "en", DocsContent> = {
  tr: {
    meta: {
      title: "Belgeler",
      subtitle:
        "Hilal Browser'ın yama katmanı, derleme iş akışı, paketleme altyapısı ve masaüstü ile Android alt sistemleri için teknik başvuru.",
      searchPlaceholder: "Belgelerde ara (hil, manifest, boost, android...)",
      noResults: "Eşleşen başlık veya içerik bulunamadı.",
      clearSearch: "Aramayı temizle",
      onThisPage: "Bu sayfada",
      copyCode: "Kopyala",
      copied: "Kopyalandı",
      viewSource: "Depodaki kaynak belge",
      prevLabel: "Önceki",
      nextLabel: "Sonraki",
      groups: {
        foundations: "Temeller",
        build: "Derleme ve Dağıtım",
        systems: "Alt Sistemler",
      },
    },
    sections: [
      {
        id: "architecture",
        group: "foundations",
        title: "Depo Mimarisi",
        shortTitle: "Mimari",
        sourcePath: "AGENTS.md",
        description:
          "Hilal bir Firefox çatallanması (hard-fork) değildir; Firefox ESR üzerine oturan küçük ve deklaratif bir yama ve katman (overlay) deposudur.",
        subsections: [
          {
            id: "dual-tree-model",
            title: "İki Ağaç Yapısı",
            content: `Çalışma alanı birbirinden ayrı iki git ağacından oluşur:

1. **\`hilal-browser/\` (kaynak depo):** Yalnızca metin tabanlı yapılandırmaları (\`manifest.toml\`, \`upstream.lock\`), birleşik yamaları (\`changes/**/*.patch\`), doğrudan kopyalanan katman dosyalarını (\`changes/**\`), betikleri ve Android uygulamasını (\`android/\`) tutar.
2. **\`hilal-browser/engine/\` (Firefox ESR ağacı):** Tam \`mozilla-firefox/firefox\` kaynak ağacıdır. Ana depodan **gitignore** edilmiştir ve \`upstream.lock\` içindeki kesin Firefox ESR commit karmasına kilitlidir.

\`\`\`text
                    ./bin/hil apply
hilal-browser/  ─────────────►  engine/         (düzenleme, derleme ve test burada yapılır)
   ▲                              │
   │           ./bin/hil refresh  │
   └──────────────────────────────┘
\`\`\`

> Kaynak kod değişiklikleri her zaman \`engine/\` içinde yapılır ve test edilir; hazır olduğunda \`./bin/hil refresh\` ile \`changes/\` altındaki yamalara geri aktarılır.`,
          },
          {
            id: "repo-structure",
            title: "Dizin Düzeni",
            content: `\`\`\`text
hilal-browser/
├── changes/          # Firefox kaynak düzenini yansıtan *.patch ve katman dosyaları
├── manifest.toml     # Yamaların ve katmanların kesin uygulanma sırası
├── upstream.lock     # Kilitli Firefox ESR sürümü ve commit karması
├── hil/              # Rust ile yazılmış yama yöneticisi kaynak kodu
├── bin/hil           # Derlenmiş hil ikili aracı
├── scripts/          # Derleme, paketleme ve Marionette UI duman testi betikleri
├── android/          # GeckoView 153 tabanlı bağımsız Android uygulaması
├── www/              # İndirme, güncelleme (/update) ve Boost paylaşım servisi
└── engine/           # (gitignored) Firefox ESR kaynak ağacı
\`\`\``,
          },
          {
            id: "patch-manager",
            title: "hil Komut Satırı Aracı",
            content: `Harici bağımlılık gerektirmeyen Rust tabanlı \`hil\` aracı tüm yama yaşam döngüsünü yönetir:

| Komut | Görevi |
| --- | --- |
| \`./bin/hil setup\` | \`upstream.lock\` içindeki Firefox ESR commit karmasını \`engine/\` içine çeker ve kilitler. |
| \`./bin/hil apply\` | \`manifest.toml\` sırasına göre tüm yama ve katmanları \`engine/\` ağacına uygular. |
| \`./bin/hil apply --force\` | \`engine/\` ağacını temiz taban commit'e sıfırlayıp yamaları baştan uygular. |
| \`./bin/hil refresh\` | \`engine/\` içindeki commit'leri ve katman değişikliklerini \`changes/\` altına geri yazar. |
| \`./bin/hil validate\` | \`manifest.toml\` içindeki tüm dosya hedeflerinin geçerliliğini denetler. |
| \`./bin/hil status\` | Taban commit karmasını ve \`engine/\` çalışma durumunu özetler. |`,
          },
        ],
      },
      {
        id: "quickstart",
        group: "foundations",
        title: "Hızlı Başlangıç ve Geliştirme Döngüsü",
        shortTitle: "Hızlı Başlangıç",
        sourcePath: "docs/WORKFLOW.md",
        description:
          "Depoyu klonlama, Firefox ESR ağacını hazırlama ve ön yüz değişikliklerini saniyeler içinde deneme adımları.",
        subsections: [
          {
            id: "initial-build",
            title: "İlk Kurulum",
            content: `Önce platformunuz için [Firefox derleme önkoşullarını](https://firefox-source-docs.mozilla.org/setup/index.html) ve güncel bir Rust araç zincirini (\`rustup\`) kurun.

\`\`\`bash
git clone https://github.com/VastSea0/hilal-browser.git
cd hilal-browser

# hil aracını derleyin (veya hazır bin/hil ikilisini kullanın)
cargo build --release --manifest-path hil/Cargo.toml
cp hil/target/release/hil bin/hil

# Firefox ESR ağacını hazırlayın ve yamaları uygulayın
./bin/hil setup
./bin/hil apply

# Yerel derlemeyi başlatın ve çalıştırın (macOS örneği)
scripts/build-macos.sh
(cd engine && ./mach run)
\`\`\``,
          },
          {
            id: "fast-iteration",
            title: "Artımlı Derleme ve Yama Yenileme",
            content: `Kabuk, kenar çubuğu, yeni sekme veya ayarlar gibi JS/CSS/XHTML/FTL değişikliklerinde C++ çekirdeğini yeniden derlemeniz gerekmez:

| Kapsam | Komut | Tipik Süre |
| --- | --- | --- |
| Ön yüz (JS, CSS, XHTML, FTL) | \`scripts/build-macos.sh faster\` | 2–5 sn |
| C++ ve Rust hedefleri | \`scripts/build-macos.sh binaries\` | 30–90 sn |
| Tam derleme | \`scripts/build-macos.sh\` | 15–45 dk (ilk sefer) |

Değişikliği doğruladıktan sonra ana depoya aktarmak için:

\`\`\`bash
./bin/hil refresh
git diff changes/
git commit -am "Describe logical change"
\`\`\`

> \`engine/\` dizinini asla ana depoya commit etmeyin; her mantıksal değişikliği \`hilal-browser/\` kökünde tek bir temiz commit olarak kaydedin.`,
          },
        ],
      },
      {
        id: "patches",
        group: "foundations",
        title: "Manifest ve Çakışma Çözümü",
        shortTitle: "Yamalar ve Manifest",
        sourcePath: "docs/UPSTREAM-SYNC.md",
        description:
          "manifest.toml bildirimi, doğrudan katman (overlay) dosyaları, üç yönlü çakışma çözümü ve ESR güncellemeleri.",
        subsections: [
          {
            id: "manifest-format",
            title: "manifest.toml Yapısı",
            content: `\`manifest.toml\`, her yamanın ve katmanın \`engine/\` üzerine hangi sırayla işleneceğini belirler:

\`\`\`toml
[browser]
name = "Hilal Browser"
codename = "hilal"
version = "0.4.0-alpha.4"

[branding]
active_profile = "hilal-default"

# Katman (overlay): dizin veya dosya doğrudan engine/ içine kopyalanır
[[patches]]
path   = "browser/branding/hilal"
reason = "Hilal branding assets"

# Yama (patch): git apply ile sırayla uygulanır
[[patches]]
path   = "browser/base/hilal-chrome.patch"
reason = "Hilal Material 3 shell integration"
\`\`\`

Marka dosyaları, simgeler, varsayılan tercihler ve bağımsız Hilal modülleri yama yerine **katman (overlay)** olarak tutulur; böylece Firefox kod tabanı ilerledikçe satır kayması çakışması üretmezler.`,
          },
          {
            id: "conflict-resolution",
            title: "Yama Çakışmalarını Çözme ve ESR Güncellemesi",
            content: `\`.github/workflows/esr-watch.yml\` iş akışı her gün yeni bir Firefox ESR ara sürümünü kontrol eder, derler ve test eder (şu anki taban: \`153.8.0esr\`). Bir yama yeni tabanda çakışırsa:

\`\`\`bash
# 1. Önce temiz tabana sıfırlayıp tekrar deneyin
./bin/hil apply --force

# 2. Satır kayması varsa 3 yönlü birleştirme ile çakışma işaretçilerini açın
cd engine
git apply --3way ../changes/browser/base/hilal-chrome.patch

# 3. Çakışmayı çözün, derlemeyi doğrulayın ve yamayı yenileyin
git commit -am "Resolve hilal-chrome conflict"
cd ..
./bin/hil refresh
\`\`\``,
          },
        ],
      },
      {
        id: "build",
        group: "build",
        title: "Derleme, CI ve Paketleme",
        shortTitle: "Derleme ve Paketleme",
        sourcePath: "docs/PACKAGING.md",
        description:
          "Sıfır maliyetli çapraz derleme hattı, imzalı güncellemeler, Marionette duman testleri ve paket yöneticileri.",
        subsections: [
          {
            id: "zero-cost-ci",
            title: "Çapraz Derleme ve UI Duman Testi",
            content: `Hilal ücretli sunucu, ücretli kod imzalama sertifikası veya Apple Developer hesabı kullanmadan derlenir ve dağıtılır:

- **Çapraz derleme:** Linux paketleri doğal olarak, macOS ve Windows paketleri ise Mozilla'nın herkese açık araç zincirleriyle Linux GitHub Actions koşucularında çapraz derlenir (\`scripts/ci/build.sh\`).
- **Gerçek işletim sistemi testi:** Üretilen her paket kendi işletim sisteminde (Linux'ta hem X11 hem Wayland altında, macOS'ta ve Windows'ta) başlatılır ve \`scripts/ci/ui-smoke.py\` ile Marionette üzerinden arayüz doğrulamasından geçer.
- **macOS ilk açılış:** Paketler ad-hoc imzalıdır. macOS uygulamayı karantinaya alırsa Uygulamalar klasörüne taşıdıktan sonra bir kez çalıştırın:

\`\`\`bash
xattr -dr com.apple.quarantine "/Applications/Hilal Browser.app"
\`\`\``,
          },
          {
            id: "package-managers",
            title: "Paket Yöneticileri ve Güncelleyici",
            content: `Her masaüstü sürümü yayınlandığında \`scripts/generate-packaging.mjs\` sürüm özetlerinden (\`SHA256SUMS\`) tüm paket bildirimlerini üretir ve \`packaging-test.yml\` her birini kendi işletim sisteminde kurarak doğrular:

| Kanal | Bildirim Dosyası | Kurulum |
| --- | --- | --- |
| Scoop (Windows) | \`bucket/hilal-browser.json\` | \`scoop bucket add hilal https://github.com/VastSea0/hilal-browser && scoop install hilal/hilal-browser\` |
| Homebrew (macOS) | \`Casks/hilal-browser.rb\` | \`brew tap vastsea0/hilal https://github.com/VastSea0/hilal-browser && brew install --cask vastsea0/hilal/hilal-browser\` |
| Flathub (Linux) | \`io.github.VastSea0.hilal-browser.yml\` | \`org.mozilla.firefox.BaseApp\` çalışma zamanı üzerinde derlenir |
| AUR (Arch Linux) | \`packaging/aur/hilal-browser-bin/\` | \`PKGBUILD\` ve \`.SRCINFO\` her sürümde güncellenir |
| winget (Windows) | \`packaging/winget/manifests/\` | \`VastSea0.Hilal\` bildirim dizini |

Doğrudan indirilen sürümler, kendi kendine üretilen MAR anahtarlarıyla imzalanmış güncellemeleri \`www/api/update.ts\` üzerinden alır (\`docs/UPDATES.md\`). Paket yöneticisi kurulumlarında yerleşik güncelleyici devre dışı bırakılır.`,
          },
          {
            id: "local-platform-builds",
            title: "Yerel Platform Betikleri",
            content: `Yerel makinede derlemek için platforma özgü sarmalayıcı betikler kullanılır:

\`\`\`bash
# macOS (Apple Silicon)
scripts/build-macos.sh

# Linux (GTK 3, DBus, PulseAudio/ALSA, Clang başlıkları gerekir)
scripts/build-linux.sh

# Windows (MozillaBuild 4.0+ ve VS 2022 C++ araçlarıyla PowerShell'de)
.\\scripts\\build-windows.ps1
\`\`\``,
          },
        ],
      },
      {
        id: "subsystems",
        group: "systems",
        title: "Masaüstü Alt Sistemleri",
        shortTitle: "Masaüstü Alt Sistemleri",
        sourcePath: "docs/BOOSTS.md",
        description:
          "Material 3 Expressive kabuk, konteyner tabanlı çalışma alanları, Hilal Boosts ve adres çubuğu kestirmeleri.",
        subsections: [
          {
            id: "hilal-shell",
            title: "HilalShell ve Tasarım Dili",
            content: `Masaüstü arayüzü \`changes/browser/base/content/hilal/\` ve \`changes/browser/themes/shared/\` katmanlarından yüklenir:

- **\`HilalShell.js\` / \`HilalShell.css\`:** Üst çubuk, adres çubuğu, dikey kenar çubuğu sekmeleri veya yatay sekme şeridi, uygulama menüsü ve renk panelini yönetir.
- **Material 3 Expressive token köprüsü (\`hilal-m3-firefox.css\`):** Tohum rengi (\`#0b57d0\`, koyu temada \`#a8c7fa\`), çalışma alanı vurgu rengi veya açık sitenin kendi tema rengi tüm tarayıcı kromuna, panellere, Kütüphane penceresine ve \`about:\` sayfalarına uygulanır.
- **\`HilalKeyboardShortcuts.js\`:** Hem Hilal eylemleri hem de yerleşik Firefox komutları için özelleştirilebilir kısayollar sunar.`,
          },
          {
            id: "hilal-workspaces",
            title: "İzole Çalışma Alanları (HilalWorkspaces)",
            content: `Çalışma alanları yalnızca görsel sekme klasörleri değildir; doğrudan Firefox'un \`ContextualIdentityService\` kapsayıcı altyapısına bağlıdır:

- Her çalışma alanı ayrı bir \`userContextId\` ile çerezleri, \`localStorage\`, \`IndexedDB\` ve oturum belirteçlerini birbirinden ayırır.
- Sabitlenmiş (pinned) sekmeler isteğe bağlı olarak çalışma alanları arasında ortak tutulabilir.
- Oturum geri yükleme, her sekmeyi kaydedildiği çalışma alanına geri yerleştirir.`,
          },
          {
            id: "hilal-boosts-and-bangs",
            title: "Hilal Boosts ve !bang Kestirmeleri",
            content: `- **Hilal Boosts (\`changes/browser/components/hilal/boosts/\`):** Site bazında görselleri bozmadan yeniden renklendirme, zorunlu koyu görünüm, yazı tipi ve boyut ayarı, **Zap** ile istenmeyen öğeleri kaldırma, **Focus** modu ve özel CSS enjeksiyonu sağlar. Boost'lar bağlantı olarak paylaşılabilir; otomatik Boost modu ise henüz özelleştirilmemiş açık renkli siteleri tarayıcı temasıyla uyumlu hale getirir.
- **HilalBangs (\`HilalBangs.sys.mjs\`):** Adres çubuğunda \`!w\`, \`!gh\`, \`!yt\`, \`!ddg\` gibi yerleşik veya kullanıcı tanımlı kestirmeleri doğrudan ilgili sitenin arama sayfasına yönlendirir.`,
          },
        ],
      },
      {
        id: "mobile",
        group: "systems",
        title: "Hilal Android",
        shortTitle: "Android Mimari",
        sourcePath: "docs/MOBILE.md",
        description:
          "GeckoView 153 ve Jetpack Compose üzerinde çalışan bağımsız Android tarayıcısının mimarisi ve yayın akışı.",
        subsections: [
          {
            id: "mobile-overview",
            title: "Modül Yapısı ve Motor",
            content: `Hilal Android masaüstü yamalarını kullanmaz; \`android/\` dizininde Kotlin ve Jetpack Compose ile sıfırdan yazılmıştır ve hem Material 3 Expressive hem Liquid Glass arayüz stillerini destekler:

- **Paket ve SDK:** \`com.vastsea.hilal\` · \`minSdk 26\`, \`targetSdk 36\`, \`compileSdk 37\`
- **Motor:** \`geckoview-omni-arm64-v8a:153\` (sıfır telemetrili \`geckoview-config.yaml\` ile)

\`\`\`text
android/app/src/main/java/com/vastsea/hilal/
├── HilalApplication.kt     # Tekil GeckoRuntime, Room v2 veritabanı, depolar ve kısayol/paylaşım veriyolları
├── MainActivity.kt         # http/https ve /boost/<id> intent yakalama, donanım klavye kısayolları, uygulama içi dil
├── gecko/GeckoProvider.kt  # Sıfır telemetri YAML üretimi + Dengeli / Sıkı / Maksimum motor profilleri
├── browser/                # Sekmeler, sabit karolar, sekme klasörleri, çalışma alanları ve Bölünmüş Görünüm
├── data/                   # Çoklu Boost motoru, BoostShareClient (/api/boosts), yer imi klasörleri ve ayarlar
├── search/                 # 25+ masaüstü uyumlu !bang kısayolu + açık sekme, çalışma alanı ve komut araması
├── addons/                 # Dahili uBlock Origin ve WebExtension aksiyon pencereleri
├── live/                   # Çevrimdışı hilal-live köprüsü (Boosts, çoklu Zap, Focus, Otomatik Boost, site rengi)
└── ui/                     # Renk Çarklı Boost editörü, Renk Paneli, Tablet Kenar Çubuğu, Karşılama Turu, Ayarlar
\`\`\``,
          },
          {
            id: "mobile-gestures-and-build",
            title: "Hareketler, Derleme ve Yayın",
            content: `Alttaki adres çubuğu (\`ui/browser/BarGestures.kt\`) tek elle kullanım için tasarlanmıştır: dokunma arama ve önerileri açar, sola/sağa kaydırma sekmeler arasında geçer, yukarı çekme sekme görünümünü açar, basılı tutma ise hızlı işlemleri gösterir. Sayfa tepesinde APZ uyumlu aşağı çekerek yenileme çalışır.

\`\`\`bash
cd android
./gradlew testDebugUnitTest assembleDebug
./gradlew installDebug
\`\`\`

\`android-vX.Y.Z\` etiketi gönderildiğinde \`.github/workflows/android-release.yml\` sürüm numarasını etiketten hesaplar (\`MAJOR * 10000 + MINOR * 100 + PATCH\`), imzalı APK ve Google Play AAB paketlerini üretir ve \`android-ota.yml\` canlı güncelleme bildirimini yeniler.`,
          },
        ],
      },
      {
        id: "privacy",
        group: "systems",
        title: "Gizlilik Profilleri ve Sınırlar",
        shortTitle: "Gizlilik",
        sourcePath: "docs/PRIVACY_LEVELS.md",
        description:
          "Dengeli, Sıkı ve Maksimum yerel sıkılaştırma profillerinin kapsadığı ayarlar ve açıkça vaat etmedikleri.",
        subsections: [
          {
            id: "privacy-levels",
            title: "Sıkılaştırma Profilleri",
            content: `Hilal'deki gizlilik seviyeleri ağ anonimliği değil, tarayıcı düzeyinde **yerel sıkılaştırma (hardening)** profilleridir. IP adresinizi gizlemez ve Tor veya VPN yerine geçmez.

| Özellik | Dengeli (Varsayılan) | Sıkı | Maksimum |
| --- | --- | --- | --- |
| uBlock Origin | Kurulu ve etkin | Kurulu ve etkin | Kurulu ve etkin |
| Masaüstü ve Android telemetrisi | Kapalı | Kapalı | Kapalı |
| Parmak izi direnci (RFP) | Etkin | Etkin | Etkin |
| Yalnızca HTTPS | Etkin | Etkin | Etkin |
| WebRTC | Yerel IP maskeli | Kapalı | Kapalı |
| First-Party Isolation | Kapalı | Etkin | Etkin |
| JavaScript | Açık | Açık | Devre dışı |
| Kapanışta temizlik | Çerez ve önbellek | Çerez ve önbellek | Tüm geçmiş ve indirmeler |

> **Maksimum** profili JavaScript'i kapattığı için modern web uygulamalarının çoğunu bozar; yalnızca güvenilmeyen ortamlarda salt okuma amacıyla kullanılmalıdır. Masaüstü ve Android sürümlerinin hiçbiri telemetri veya kullanım istatistiği göndermez.`,
          },
        ],
      },
    ],
  },
  en: {
    meta: {
      title: "Documentation",
      subtitle:
        "Technical reference for Hilal Browser's patch layer, build pipeline, package managers, and desktop and Android subsystems.",
      searchPlaceholder: "Search docs (hil, manifest, boost, android...)",
      noResults: "No matching heading or content found.",
      clearSearch: "Clear search",
      onThisPage: "On this page",
      copyCode: "Copy",
      copied: "Copied",
      viewSource: "Source doc in repo",
      prevLabel: "Previous",
      nextLabel: "Next",
      groups: {
        foundations: "Foundations",
        build: "Build & Distribution",
        systems: "Subsystems",
      },
    },
    sections: [
      {
        id: "architecture",
        group: "foundations",
        title: "Repository Architecture",
        shortTitle: "Architecture",
        sourcePath: "AGENTS.md",
        description:
          "Hilal is not a hard-fork of Firefox; it is a small, declarative patch and overlay repository on top of Firefox ESR.",
        subsections: [
          {
            id: "dual-tree-model",
            title: "Two-Tree Layout",
            content: `A workspace consists of two separate git trees:

1. **\`hilal-browser/\` (source of truth):** Small, text-only repository holding \`manifest.toml\`, \`upstream.lock\`, unified patches (\`changes/**/*.patch\`), direct overlay files (\`changes/**\`), build scripts, and the Android app (\`android/\`).
2. **\`hilal-browser/engine/\` (Firefox ESR checkout):** Full \`mozilla-firefox/firefox\` source tree. **Gitignored** from this repository and pinned to the exact Firefox ESR commit recorded in \`upstream.lock\`.

\`\`\`text
                    ./bin/hil apply
hilal-browser/  ─────────────►  engine/         (edit, build, and test here)
   ▲                              │
   │           ./bin/hil refresh  │
   └──────────────────────────────┘
\`\`\`

> Always edit desktop browser code inside \`engine/\`, verify the build, commit in \`engine/\`, and run \`./bin/hil refresh\` to bring the resulting patch diffs back into \`changes/\`.`,
          },
          {
            id: "repo-structure",
            title: "Directory Map",
            content: `\`\`\`text
hilal-browser/
├── changes/          # *.patch files and overlays mirroring the Firefox tree
├── manifest.toml     # Exact application sequence for patches and overlays
├── upstream.lock     # Pinned Firefox ESR version and commit hash
├── hil/              # Rust source for the patch manager CLI
├── bin/hil           # Compiled hil binary
├── scripts/          # Build wrappers, packaging, and Marionette UI smoke tests
├── android/          # Standalone Android browser built on GeckoView 153
├── www/              # Website, /update endpoint, and Boost share service
└── engine/           # (gitignored) Firefox ESR checkout
\`\`\``,
          },
          {
            id: "patch-manager",
            title: "The hil CLI",
            content: `\`hil\` is a standalone Rust tool that manages the Firefox checkout and patch stack:

| Command | Purpose |
| --- | --- |
| \`./bin/hil setup\` | Fetches Firefox into \`engine/\` and checks out the commit in \`upstream.lock\`. |
| \`./bin/hil apply\` | Applies every patch and syncs every overlay declared in \`manifest.toml\`. |
| \`./bin/hil apply --force\` | Resets \`engine/\` to the upstream base commit and reapplies everything cleanly. |
| \`./bin/hil refresh\` | Exports commits and overlay edits from \`engine/\` back into \`changes/\`. |
| \`./bin/hil validate\` | Verifies that every entry in \`manifest.toml\` exists and is well-formed. |
| \`./bin/hil status\` | Reports the locked commit, \`engine/\` HEAD, and modified files. |`,
          },
        ],
      },
      {
        id: "quickstart",
        group: "foundations",
        title: "Quickstart & Day-to-Day Workflow",
        shortTitle: "Quickstart",
        sourcePath: "docs/WORKFLOW.md",
        description:
          "Cloning the repository, preparing the Firefox ESR checkout, and iterating on browser chrome in seconds.",
        subsections: [
          {
            id: "initial-build",
            title: "First Build",
            content: `Install the [Firefox build prerequisites](https://firefox-source-docs.mozilla.org/setup/index.html) for your OS along with a stable Rust toolchain (\`rustup\`).

\`\`\`bash
git clone https://github.com/VastSea0/hilal-browser.git
cd hilal-browser

# Compile hil (or use the prebuilt bin/hil binary)
cargo build --release --manifest-path hil/Cargo.toml
cp hil/target/release/hil bin/hil

# Checkout Firefox ESR and apply Hilal's patches and overlays
./bin/hil setup
./bin/hil apply

# Build and launch (macOS example)
scripts/build-macos.sh
(cd engine && ./mach run)
\`\`\``,
          },
          {
            id: "fast-iteration",
            title: "Incremental Builds & Refreshing Patches",
            content: `Front-end work on the shell, sidebar, new tab page, or preferences does not require recompiling C++ or Rust:

| Scope | Command | Typical Time |
| --- | --- | --- |
| Front-end (JS, CSS, XHTML, FTL) | \`scripts/build-macos.sh faster\` | 2–5 s |
| C++ and Rust binaries | \`scripts/build-macos.sh binaries\` | 30–90 s |
| Full build | \`scripts/build-macos.sh\` | 15–45 min (initial) |

When your change works inside \`engine/\`, export it back to the main repository:

\`\`\`bash
./bin/hil refresh
git diff changes/
git commit -am "Describe logical change"
\`\`\`

> Never commit the \`engine/\` directory. Keep one logical change per commit in \`hilal-browser/\` and inspect \`git diff\` after every \`hil refresh\`.`,
          },
        ],
      },
      {
        id: "patches",
        group: "foundations",
        title: "Manifest & Conflict Resolution",
        shortTitle: "Patches & Manifest",
        sourcePath: "docs/UPSTREAM-SYNC.md",
        description:
          "How manifest.toml orders patches and overlays, how 3-way conflict resolution works, and how Firefox ESR bumps land.",
        subsections: [
          {
            id: "manifest-format",
            title: "manifest.toml Entries",
            content: `\`manifest.toml\` defines the exact sequence applied onto \`engine/\`:

\`\`\`toml
[browser]
name = "Hilal Browser"
codename = "hilal"
version = "0.4.0-alpha.4"

[branding]
active_profile = "hilal-default"

# Overlay: file or directory copied straight into engine/
[[patches]]
path   = "browser/branding/hilal"
reason = "Hilal branding assets"

# Patch: unified diff applied with git apply
[[patches]]
path   = "browser/base/hilal-chrome.patch"
reason = "Hilal Material 3 shell integration"
\`\`\`

Branding, icons, default preferences, and standalone Hilal modules are stored as **overlays** rather than patches so upstream Firefox changes rarely cause line-offset conflicts.`,
          },
          {
            id: "conflict-resolution",
            title: "Resolving Patch Conflicts & ESR Bumps",
            content: `\`.github/workflows/esr-watch.yml\` checks daily for new Firefox ESR point releases, tests the bump in CI, and opens an issue if a patch needs attention (current base: \`153.8.0esr\`). When a patch fails to apply:

\`\`\`bash
# 1. Reset engine/ and retry cleanly
./bin/hil apply --force

# 2. If offsets shifted, apply with 3-way conflict markers
cd engine
git apply --3way ../changes/browser/base/hilal-chrome.patch

# 3. Resolve conflicts, verify the build, commit in engine/, and refresh
git commit -am "Resolve hilal-chrome conflict"
cd ..
./bin/hil refresh
\`\`\``,
          },
        ],
      },
      {
        id: "build",
        group: "build",
        title: "Builds, CI & Packaging",
        shortTitle: "Builds & Packaging",
        sourcePath: "docs/PACKAGING.md",
        description:
          "Zero-cost Linux cross-compilation, signed MAR updates, Marionette UI smoke tests, and package manager manifests.",
        subsections: [
          {
            id: "zero-cost-ci",
            title: "Cross-Compilation & UI Smoke Suite",
            content: `Hilal is built, tested, signed, and shipped at zero cost without paid servers or paid Apple/Microsoft certificates:

- **Cross-compilation:** Linux builds natively on GitHub-hosted runners; macOS and Windows are cross-compiled on Linux using Mozilla's public SDK and sysroot toolchains (\`scripts/ci/build.sh\`).
- **Native OS smoke tests:** Every artifact is booted on its target OS (Linux under both X11 and Wayland, macOS, and Windows) and verified via Marionette in \`scripts/ci/ui-smoke.py\`.
- **First launch on macOS:** Releases are ad-hoc signed. If macOS flags the app as quarantined after moving it to Applications, run once:

\`\`\`bash
xattr -dr com.apple.quarantine "/Applications/Hilal Browser.app"
\`\`\``,
          },
          {
            id: "package-managers",
            title: "Package Managers & Updater",
            content: `On every tagged desktop release, \`scripts/generate-packaging.mjs\` updates all package manifests from \`SHA256SUMS\` and \`packaging-test.yml\` install-tests each one on its target OS:

| Channel | Manifest | Install |
| --- | --- | --- |
| Scoop (Windows) | \`bucket/hilal-browser.json\` | \`scoop bucket add hilal https://github.com/VastSea0/hilal-browser && scoop install hilal/hilal-browser\` |
| Homebrew (macOS) | \`Casks/hilal-browser.rb\` | \`brew tap vastsea0/hilal https://github.com/VastSea0/hilal-browser && brew install --cask vastsea0/hilal/hilal-browser\` |
| Flathub (Linux) | \`io.github.VastSea0.hilal-browser.yml\` | Built on \`org.mozilla.firefox.BaseApp\` |
| AUR (Arch Linux) | \`packaging/aur/hilal-browser-bin/\` | \`PKGBUILD\` and \`.SRCINFO\` generated per release |
| winget (Windows) | \`packaging/winget/manifests/\` | \`VastSea0.Hilal\` manifest directory |

Direct downloads verify updates with Hilal's own MAR keys through \`www/api/update.ts\` (\`docs/UPDATES.md\`). Package-manager builds disable the internal updater so the package manager stays in charge.`,
          },
          {
            id: "local-platform-builds",
            title: "Local Platform Scripts",
            content: `To compile locally on your own machine:

\`\`\`bash
# macOS (Apple Silicon)
scripts/build-macos.sh

# Linux (requires GTK 3, DBus, PulseAudio/ALSA, and Clang headers)
scripts/build-linux.sh

# Windows (inside MozillaBuild 4.0+ with VS 2022 C++ tools)
.\\scripts\\build-windows.ps1
\`\`\``,
          },
        ],
      },
      {
        id: "subsystems",
        group: "systems",
        title: "Desktop Subsystems",
        shortTitle: "Desktop Subsystems",
        sourcePath: "docs/BOOSTS.md",
        description:
          "Material 3 Expressive browser chrome, container-isolated workspaces, Hilal Boosts, and address bar bangs.",
        subsections: [
          {
            id: "hilal-shell",
            title: "HilalShell & Theme Bridge",
            content: `Hilal's chrome lives under \`changes/browser/base/content/hilal/\` and \`changes/browser/themes/shared/\`:

- **\`HilalShell.js\` / \`HilalShell.css\`:** Implements the top bar, address bar, switchable vertical sidebar or horizontal tab strip, custom app menu, and color panel.
- **Material 3 Expressive bridge (\`hilal-m3-firefox.css\`):** Propagates the brand seed (\`#0b57d0\` light / \`#a8c7fa\` dark), per-workspace accent, or active website theme color across panels, doorhangers, the Library window, and \`about:\` pages.
- **\`HilalKeyboardShortcuts.js\`:** User-editable bindings for both Hilal actions and native Firefox commands.`,
          },
          {
            id: "hilal-workspaces",
            title: "Isolated Workspaces (HilalWorkspaces)",
            content: `Workspaces map directly onto Firefox's \`ContextualIdentityService\` containers rather than acting as visual tab groups:

- Each workspace owns a dedicated \`userContextId\`, partitioning cookies, \`localStorage\`, \`IndexedDB\`, and active logins.
- Pinned tabs can optionally be shared across workspaces.
- Session restore preserves each tab's workspace membership across restarts.`,
          },
          {
            id: "hilal-boosts-and-bangs",
            title: "Hilal Boosts & !bang Shortcuts",
            content: `- **Hilal Boosts (\`changes/browser/components/hilal/boosts/\`):** Per-site recoloring without inverting images, forced dark mode, typography controls, an interactive element **Zap** tool, **Focus** mode, custom CSS, and shareable links. Automatic Boosts can also theme unboosted light sites to match the browser.
- **HilalBangs (\`HilalBangs.sys.mjs\`):** Built-in (\`!w\`, \`!gh\`, \`!yt\`, \`!ddg\`) and custom address-bar shortcuts that dispatch queries straight to a site's search endpoint.`,
          },
        ],
      },
      {
        id: "mobile",
        group: "systems",
        title: "Hilal for Android",
        shortTitle: "Android",
        sourcePath: "docs/MOBILE.md",
        description:
          "Architecture and release pipeline of the standalone GeckoView 153 and Jetpack Compose Android browser.",
        subsections: [
          {
            id: "mobile-overview",
            title: "Module Layout & Engine",
            content: `Hilal for Android does not share desktop patches; it is a standalone Kotlin and Jetpack Compose app in \`android/\` supporting both Material 3 Expressive and Liquid Glass chrome:

- **Package & SDK:** \`com.vastsea.hilal\` · \`minSdk 26\`, \`targetSdk 36\`, \`compileSdk 37\`
- **Engine:** \`geckoview-omni-arm64-v8a:153\` (configured via zero-telemetry \`geckoview-config.yaml\`)

\`\`\`text
android/app/src/main/java/com/vastsea/hilal/
├── HilalApplication.kt     # Single GeckoRuntime, Room v2 database, repositories, shortcut & share buses
├── MainActivity.kt         # http/https and /boost/<id> deep links, hardware keyboard shortcuts, per-app locale
├── gecko/GeckoProvider.kt  # Zero-telemetry YAML config + Balanced / Strict / Maximum hardening profiles
├── browser/                # Tabs, pinned tiles, tab folders, isolated workspaces, and Split View
├── data/                   # Multi-Boost engine, BoostShareClient (/api/boosts), bookmark folders, settings
├── search/                 # 25+ desktop-parity !bangs + omni-search across open tabs, workspaces, and commands
├── addons/                 # Bundled uBlock Origin and WebExtension action popups
├── live/                   # Offline hilal-live bridge (Boosts, Multi-Zap, Focus, Automatic Boosts, site color)
└── ui/                     # Color Wheel Boost editor, Color Panel, Tablet Sidebar, Welcome Tour, Settings
\`\`\``,
          },
          {
            id: "mobile-gestures-and-build",
            title: "Gestures, Building & Releases",
            content: `The bottom address bar (\`ui/browser/BarGestures.kt\`) is built around one-handed gestures: tap to search with upward-stacking suggestions, swipe horizontally to switch tabs, pull up for the tab overview, and long-press for quick actions. Pages also support APZ-aware pull-to-refresh.

\`\`\`bash
cd android
./gradlew testDebugUnitTest assembleDebug
./gradlew installDebug
\`\`\`

Pushing an \`android-vX.Y.Z\` tag triggers \`.github/workflows/android-release.yml\`, which derives \`versionCode = MAJOR * 10000 + MINOR * 100 + PATCH\`, builds the signed APK and Google Play AAB, and refreshes the \`android-ota\` release metadata.`,
          },
        ],
      },
      {
        id: "privacy",
        group: "systems",
        title: "Privacy Profiles & Scope",
        shortTitle: "Privacy",
        sourcePath: "docs/PRIVACY_LEVELS.md",
        description:
          "What Balanced, Strict, and Maximum hardening profiles configure locally — and what they explicitly do not claim.",
        subsections: [
          {
            id: "privacy-levels",
            title: "Hardening Matrix",
            content: `Hilal's privacy levels are local browser **hardening presets**, not network anonymity tools. They do not hide your IP address or replace Tor or a VPN.

| Capability | Balanced (Default) | Strict | Maximum |
| --- | --- | --- | --- |
| uBlock Origin | Bundled & active | Bundled & active | Bundled & active |
| Desktop & Android telemetry | Disabled | Disabled | Disabled |
| Fingerprinting resistance (RFP) | Enabled | Enabled | Enabled |
| HTTPS-Only mode | Enabled | Enabled | Enabled |
| WebRTC | Local IP masked | Disabled | Disabled |
| First-Party Isolation | Off | Enabled | Enabled |
| JavaScript | Enabled | Enabled | Disabled |
| Clear on shutdown | Cookies & cache | Cookies & cache | All history & downloads |

> **Maximum** disables JavaScript completely and breaks most stateful web apps; it is meant for read-only browsing in untrusted environments. Neither the desktop browser nor Hilal for Android sends any telemetry or usage statistics.`,
          },
        ],
      },
    ],
  },
};
