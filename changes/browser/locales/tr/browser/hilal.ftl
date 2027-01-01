# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

## Buttons and menus of the window

hilal-new-tab-button =
    .tooltiptext = Yeni sekme
hilal-new-tab-group-button =
    .tooltiptext = Yeni sekme grubu
hilal-closed-tabs-button =
    .tooltiptext = Son kapatılan sekmeler

hilal-workspaces =
    .aria-label = Çalışma alanları
hilal-workspaces-button =
    .tooltiptext = Çalışma alanları
hilal-new-workspace-button =
    .tooltiptext = Yeni çalışma alanı

hilal-copy-link-button =
    .label = Bağlantıyı kopyala
    .tooltiptext = { hilal-copy-link-button.label }
hilal-link-copied = Bağlantı kopyalandı
hilal-switch-to-workspace = { $workspace } çalışma alanına geç
hilal-open-as-tab-button =
    .label = Sekme olarak aç
    .tooltiptext = Sekme olarak aç

hilal-menu-workspaces =
    .label = Çalışma alanları
    .accesskey = Ç
hilal-menu-new-workspace =
    .label = Yeni çalışma alanı…
    .accesskey = Y
hilal-menu-edit-workspace =
    .label = Çalışma alanını düzenle…
    .accesskey = d
hilal-menu-previous-workspace =
    .label = Önceki çalışma alanı
    .accesskey = Ö
hilal-menu-next-workspace =
    .label = Sonraki çalışma alanı
    .accesskey = S
hilal-menu-hide-toolbars =
    .label = Araç çubuklarını gizle
    .accesskey = g
hilal-menu-toolbar-in-sidebar =
    .label = Araç çubuğu kenar çubuğunda
    .accesskey = r

## Workspaces

hilal-ws-menu-move-tab =
    .label = Geçerli sekmeyi buraya taşı
hilal-ws-menu-copy-tab =
    .label = Geçerli sekmeyi buraya kopyala
hilal-ws-menu-left =
    .label = Sola taşı
hilal-ws-menu-right =
    .label = Sağa taşı
hilal-ws-menu-edit =
    .label = Düzenle…
hilal-ws-menu-delete =
    .label = Sil…

hilal-ws-dialog-new-title = Yeni çalışma alanı
hilal-ws-dialog-edit-title = Çalışma alanını düzenle
hilal-ws-dialog-emoji = Emoji
hilal-ws-dialog-color = Renk
hilal-ws-dialog-shape = Şekil
hilal-ws-dialog-shape-choice =
    .aria-label = Şekil { $number }
hilal-ws-dialog-name = Ad
hilal-ws-dialog-name-input =
    .placeholder = Çalışma alanı adı
hilal-ws-dialog-cancel = Vazgeç
hilal-ws-dialog-create = Oluştur
hilal-ws-dialog-save = Kaydet
hilal-ws-dialog-delete = Sil
hilal-ws-dialog-emoji-input =
    .placeholder = Başka bir emoji
    .aria-label = Başka bir emoji
hilal-ws-dialog-shape-own =
    .aria-label = Kendi şekliniz
hilal-ws-dialog-draw = Kendiniz çizin
hilal-ws-dialog-draw-hint = Dış hattı elinizi kaldırmadan, tek çizgiyle çizin.
hilal-ws-dialog-draw-done = Şekliniz kullanılıyor. Değiştirmek için yeniden çizin.
hilal-ws-dialog-draw-retry = Daha büyük, kapalı bir dış hat çizin.
hilal-ws-delete-title = Çalışma alanını sil
hilal-ws-delete-message = “{ $name }” çalışma alanı, çerezleri ve site verileriyle birlikte silinsin mi? Sekmeleri başka bir çalışma alanına taşınır.
hilal-arc-space = Alan { $number }
hilal-arc-favorites = Favoriler
hilal-arc-folder = Klasör
hilal-zen-password-title = Zen Browser’dan parolaları içe aktar
hilal-zen-password-message = Zen Browser’ın ana parolasını girin.
hilal-zen-password-wrong = Zen Browser’ın ana parolası bu değil. Yeniden deneyin.

## Colors, glass and automatic Boosts

hilal-color-name =
    { $name ->
        [purple] Mor
        [blue] Mavi
        [turquoise] Turkuaz
        [green] Yeşil
        [yellow] Sarı
        [orange] Turuncu
        [red] Kırmızı
        [pink] Pembe
        [lavender] Lavanta
        [indigo] Çivit mavisi
        [cyan] Camgöbeği
        [teal] Petrol yeşili
        [olive] Zeytin yeşili
        [brown] Kahverengi
        [crimson] Kızıl
        [slate] Arduvaz grisi
       *[custom] Özel renk
    }
hilal-color-choice =
    .title = { hilal-color-name }
    .aria-label = { hilal-color-name }
hilal-color-custom =
    .title = Özel renk
    .aria-label = Özel renk

hilal-colors-button =
    .label = Renkler
    .tooltiptext = { hilal-colors-button.label }
hilal-colors-accent = Vurgu rengi
hilal-colors-page-accent = Bu sayfa tarayıcıyı renklendiriyor
hilal-colors-follow-site =
    .label = Sitenin rengini kullan
    .description = Tarayıcı bulunduğunuz sayfanın rengini alır
# Variables:
#   $host (String) - the site's host name
hilal-colors-this-site =
    .label = Bu sitede
    .description = { $host } için otomatik Boost
hilal-colors-darken-pages =
    .label = Koyu modda açık sayfaları koyulaştır
hilal-auto-boost-title = Otomatik Boost
hilal-auto-boost-off = Kapalı
hilal-auto-boost-compatible = Uyumlu
hilal-auto-boost-all = Tüm siteler
hilal-glass-panel-title = Cam
hilal-glass-panel-off = Düz
hilal-glass-panel-glass = Cam
hilal-glass-panel-clear = Şeffaf
hilal-glass-panel-opacity = Renk tonu
hilal-glass-panel-gradient = Gradyan
hilal-glass-gradient-none =
    .title = Gradyan yok
    .aria-label = Gradyan yok
hilal-glass-gradient-workspace =
    .title = Çalışma alanının rengi
    .aria-label = Çalışma alanının rengi
hilal-glass-gradient-aurora =
    .title = Kutup ışıkları
    .aria-label = Kutup ışıkları
hilal-glass-gradient-sunset =
    .title = Gün batımı
    .aria-label = Gün batımı
hilal-glass-gradient-ocean =
    .title = Okyanus
    .aria-label = Okyanus

## Araç Çubuğunu Özelleştir

hilal-editor-title = Araç çubuğunu özelleştir
hilal-editor-hint = Düğmeleri istediğiniz yere sürükleyin ya da eklemek için tıklayın. Klavyede Alt ve ok tuşları araç çubuğundaki düğmeyi taşır, Delete kaldırır.
hilal-editor-undo = Geri al
hilal-editor-reset = Varsayılanlara dön
hilal-editor-cancel = Vazgeç
hilal-editor-done = Bitti
hilal-editor-remove =
    .title = Kaldır
    .aria-label = Kaldır
hilal-editor-tabs =
    .aria-label = Araç çubuğunu özelleştir
hilal-editor-items = Düğmeler
hilal-editor-layout = Düzen
hilal-editor-sidebar = Kenar çubuğu
hilal-editor-look = Görünüm

# Said by screen readers. Variables:
#   $item (String) - the name of the button
hilal-editor-added = { $item } araç çubuğunda
hilal-editor-removed = { $item } kaldırıldı
hilal-editor-moved = { $item } taşındı

hilal-editor-extensions = Araç çubuğundaki eklentiler
hilal-editor-overflow-hint = Her zaman gerekmeyen düğmeler için.

hilal-editor-window = Pencere
hilal-editor-window-vertical = Sekmeler yanda
hilal-editor-window-sidebar = Her şey yanda
hilal-editor-window-horizontal = Sekmeler üstte
hilal-editor-buttons = Araç çubuğu
hilal-editor-preset-default = Varsayılan
hilal-editor-preset-minimal = Sade
hilal-editor-preset-classic = Klasik
hilal-editor-preset-full = Her şey elinizin altında

hilal-editor-sidebar-closed = Kapalıyken
hilal-editor-sidebar-hidden = Gizli
hilal-editor-sidebar-icons = Yalnız simgeler
hilal-editor-sidebar-hover = Üzerine gelince açılır
hilal-editor-sidebar-side = Taraf
hilal-editor-sidebar-left = Sol
hilal-editor-sidebar-right = Sağ
hilal-editor-workspaces =
    .label = Çalışma alanları
hilal-editor-sidebar-buttons = Alttaki düğmeler

hilal-editor-density = Boyut
hilal-editor-density-compact = Sıkışık
hilal-editor-density-normal = Normal
hilal-editor-density-touch = Dokunmatik
hilal-editor-address-bar = Adres çubuğu
hilal-editor-address-centered = Ortalı
hilal-editor-address-wide = Tam genişlik
hilal-editor-copy-link =
    .label = Bağlantıyı kopyalayan düğme
hilal-editor-boosts =
    .label = Boost düğmesi
hilal-editor-bookmarks = Yer imleri araç çubuğu
hilal-editor-bookmarks-always = Her zaman
hilal-editor-bookmarks-newtab = Yeni sekmelerde
hilal-editor-bookmarks-never = Hiçbir zaman
hilal-editor-autohide =
    .label = Araç çubuklarını otomatik gizle
hilal-editor-menu-bar =
    .label = Menü çubuğu
hilal-editor-title-bar =
    .label = Sistemin başlık çubuğu

## Peek

hilal-peek =
    .aria-label = Göz atma
hilal-peek-context =
    .label = Bağlantıya göz at
    .accesskey = G
hilal-peek-close =
    .tooltiptext = Kapat
hilal-peek-expand =
    .tooltiptext = Sekme olarak aç
hilal-peek-split =
    .tooltiptext = Bölünmüş görünümde tut

## Media card

hilal-media-tab =
    .tooltiptext = Sekmeye git
hilal-media-previous =
    .tooltiptext = Önceki
hilal-media-next =
    .tooltiptext = Sonraki
hilal-media-play =
    .tooltiptext = Oynat
hilal-media-pause =
    .tooltiptext = Duraklat
hilal-media-mute =
    .tooltiptext = Sesi kapat
hilal-media-unmute =
    .tooltiptext = Sesi aç
hilal-media-dismiss =
    .tooltiptext = Gizle

## New tab page

hilal-newtab-title = Yeni Sekme
hilal-newtab-default-workspace = Varsayılan
hilal-newtab-search-input =
    .placeholder = Web’de arayın veya adres yazın
    .aria-label = Web’de arayın veya adres yazın
hilal-newtab-search-clear =
    .title = Temizle
    .aria-label = Temizle
hilal-newtab-search-submit =
    .title = Ara
    .aria-label = Ara
hilal-newtab-bookmarks = Yer imleri
hilal-newtab-history = Geçmiş
hilal-newtab-downloads = İndirilenler
hilal-newtab-settings-chip = Ayarlar
hilal-newtab-add-shortcut = Kısayol ekle
hilal-newtab-edit-shortcut =
    .title = Düzenle: { $title }
    .aria-label = Düzenle: { $title }
hilal-newtab-dialog-title = Kısayol ekle
hilal-newtab-dialog-edit-title = Kısayolu düzenle
hilal-newtab-field-name = Ad
hilal-newtab-field-name-input =
    .placeholder = ör. GitHub
hilal-newtab-field-url = Adres
hilal-newtab-field-url-input =
    .placeholder = ör. github.com
hilal-newtab-dialog-cancel = Vazgeç
hilal-newtab-dialog-save = Kaydet
hilal-newtab-dialog-delete = Kaldır

hilal-newtab-customize-button =
    .title = Bu sayfayı özelleştir
    .aria-label = Bu sayfayı özelleştir
hilal-newtab-sheet-title = Özelleştir
hilal-newtab-sheet-close =
    .title = Kapat
    .aria-label = Kapat
hilal-newtab-sheet-background = Arka plan
hilal-newtab-bg-none =
    .title = Sade
    .aria-label = Sade
hilal-newtab-bg-tint =
    .title = Çalışma alanının rengi
    .aria-label = Çalışma alanının rengi
hilal-newtab-bg-sage =
    .title = Adaçayı
    .aria-label = Adaçayı
hilal-newtab-bg-sky =
    .title = Gökyüzü
    .aria-label = Gökyüzü
hilal-newtab-bg-lavender =
    .title = Lavanta
    .aria-label = Lavanta
hilal-newtab-bg-rose =
    .title = Gül
    .aria-label = Gül
hilal-newtab-bg-sand =
    .title = Kum
    .aria-label = Kum
hilal-newtab-bg-slate =
    .title = Kurşuni
    .aria-label = Kurşuni
hilal-newtab-bg-image =
    .title = Kendi görseliniz
    .aria-label = Kendi görseliniz
hilal-newtab-bg-choose-image = Görsel seç…
hilal-newtab-sheet-clock = Saat
hilal-newtab-clock-shapes =
    .label = Şekiller
hilal-newtab-clock-auto = Otomatik
hilal-newtab-clock-12 = 12 saat
hilal-newtab-clock-24 = 24 saat
hilal-newtab-date =
    .label = Tarih
hilal-newtab-shortcuts =
    .label = Kısayollar
hilal-newtab-chips =
    .label = Yer imleri, geçmiş ve diğerleri
hilal-newtab-sheet-reset = Sıfırla
hilal-newtab-seeds-title = Görselinizden çalışma alanı rengi
hilal-newtab-seed =
    .title = { $number }. renk
    .aria-label = { $number }. renk

## Welcome page

hilal-welcome-skip = Kurulumu atla
hilal-welcome-back = Geri
hilal-welcome-next = Devam
hilal-welcome-finish = Gezinmeye başla
hilal-welcome-step = Adım { $current } / { $total }
hilal-welcome-start = Başlayın
hilal-welcome-intro-title = { -brand-short-name }’e hoş geldiniz
hilal-welcome-intro-sub = Birkaç seçimden sonra gezinmeye hazırsınız.

hilal-welcome-arc-title = Arc’tan mı geliyorsunuz?
hilal-welcome-arc-sub = Alanlarınızı, iğnelenmiş sekmelerinizi ve Favorilerinizi getirin. Her Alan, kendi rengi ve oturumlarıyla bir çalışma alanı olur.
hilal-welcome-arc-import = Arc’tan içe aktar

hilal-welcome-look-title = Görünümü seçin
hilal-welcome-look-sub = Bunları daha sonra Ayarlar’dan değiştirebilirsiniz.
hilal-welcome-theme-label = Tema
hilal-welcome-theme-system = Sistem
hilal-welcome-theme-light = Açık
hilal-welcome-theme-dark = Koyu
hilal-welcome-tabs-label = Sekmeler
hilal-welcome-tabs-sidebar = Kenar çubuğu
hilal-welcome-tabs-sidebar-desc = Her şey kenar çubuğunda; sayfalar tam yükseklikte, yeni sekmeler için arama çubuğu
hilal-welcome-tabs-vertical = Dikey
hilal-welcome-tabs-vertical-desc = Sekmeler solda kenar çubuğunda
hilal-welcome-tabs-horizontal = Yatay
hilal-welcome-tabs-horizontal-desc = Sekmeler pencerenin üstünde

hilal-welcome-privacy-title = Gizlilik ve arama
hilal-welcome-privacy-sub = Sıkı seviyeler daha fazla izlemeyi engeller ama bazı siteleri bozabilir.
hilal-welcome-privacy-label = Koruma seviyesi
hilal-welcome-privacy-standard = Dengeli
hilal-welcome-privacy-standard-desc = Sıkı izleyici koruması, yalnızca HTTPS ve izleme bağlantısı temizliği. Arama önerileri kapalı.
hilal-welcome-privacy-strict = Sıkı
hilal-welcome-privacy-strict-desc = Ayrıca WebRTC’yi ve parola kaydetmeyi kapatır, hangi siteden geldiğinizi gizler. Çoğu görüntülü arama çalışmaz.
hilal-welcome-privacy-extreme = Maksimum
hilal-welcome-privacy-extreme-desc = Ayrıca JavaScript’i kapatır, kamerayı, mikrofonu ve konumu engeller, parmak izi çıkarmayı zorlaştırır ve geçmişi kaydetmez. Birçok site çalışmaz.
hilal-welcome-search-label = Arama motoru

hilal-welcome-ready-title = Neredeyse bitti
hilal-welcome-ready-sub = Bunları şimdi ya da daha sonra Ayarlar’dan yapabilirsiniz.
hilal-welcome-workspaces =
    .label = Başlangıç çalışma alanlarını oluştur
    .description = Kişisel, İş ve Sosyal; her birinin kendi çerezleri ve oturumları olur.
hilal-welcome-default =
    .label = { -brand-short-name }’i varsayılan tarayıcı yap
    .description = Diğer uygulamalardaki bağlantılar burada açılır.
hilal-welcome-import = Başka bir tarayıcıdan içe aktar
hilal-welcome-import-desc = Yer imleri, geçmiş ve parolalar.
hilal-welcome-import-button = İçe aktar
hilal-welcome-workspace-label-personal = Kişisel
hilal-welcome-workspace-label-work = İş
hilal-welcome-workspace-label-social = Sosyal

## About dialog

hilal-about-community = { -brand-short-name }, gönüllülerin <label data-l10n-name="hilal-about-firefox-link">Firefox</label> üzerine geliştirdiği özgür ve açık kaynaklı bir tarayıcıdır. <label data-l10n-name="hilal-about-contributors-link">Geliştirenleri görün</label>.
hilal-about-helpus = Yardım etmek ister misiniz? <label data-l10n-name="hilal-about-contribute-link">GitHub’da katkıda bulunun</label> ya da <label data-l10n-name="hilal-about-issue-link">bir sorun bildirin</label>.
hilal-about-source-link = Kaynak kodu
