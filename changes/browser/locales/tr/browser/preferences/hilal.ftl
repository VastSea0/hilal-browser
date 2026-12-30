# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

### Hilal's part of Settings

## Overview

hilal-settings-overview-title = Genel bakış
    .title = { hilal-settings-overview-title }
hilal-settings-overview =
    .heading = { hilal-settings-overview-title }
hilal-settings-overview-look =
    .label = Görünüm
hilal-settings-overview-privacy =
    .label = Gizlilik
hilal-settings-overview-level =
    .label = { hilal-welcome-privacy-label }
hilal-settings-overview-more =
    .label = Diğer
hilal-settings-overview-workspaces =
    .label = { hilal-settings-workspaces-title }
hilal-settings-overview-import =
    .label = Başka bir tarayıcıdan aktar

## Appearance

hilal-settings-theme-mode =
    .label = Tema
hilal-settings-theme-mode-installed =
    .label = Tema
    .description = Hilal, yüklediğiniz bir temayı kullanıyor.
hilal-settings-theme-mode-system =
    .label = { hilal-welcome-theme-system }
hilal-settings-theme-mode-light =
    .label = { hilal-welcome-theme-light }
hilal-settings-theme-mode-dark =
    .label = { hilal-welcome-theme-dark }
hilal-settings-accent-mode =
    .label = Vurgu rengi
hilal-settings-accent-mode-workspace = Alana göre
hilal-settings-accent-mode-global = Tek renk
hilal-settings-accent =
    .label = Renk
# Variables:
#   $name (String) - the name of the workspace
hilal-settings-accent-of-workspace =
    .label = “{ $name }” çalışma alanının rengi
hilal-settings-accent-own =
    .label = Başka bir renk
hilal-settings-glass =
    .label = Pencere
    .description =
        { PLATFORM() ->
            [macos] Cam, masaüstünü kenar çubuğunun ve araç çubuğunun arkasında gösterir. Paneller { -brand-short-name } yeniden başladığında camlaşır.
            [windows] Windows 11’de cam, masaüstünü kenar çubuğunun ve araç çubuğunun arkasında gösterir.
           *[other] Cam, kenar çubuğuna ve araç çubuğuna hafif bir parıltı verir.
        }
hilal-settings-automatic-boosts =
    .label = Otomatik Boost
    .description = Boost uygulamadığınız siteler tarayıcının rengini alır.
hilal-settings-automatic-boosts-off =
    .label = { hilal-auto-boost-off }
hilal-settings-automatic-boosts-compatible =
    .label = { hilal-auto-boost-compatible }
    .description = Kendi koyu teması olan siteler olduğu gibi kalır
hilal-settings-automatic-boosts-all =
    .label = { hilal-auto-boost-all }
hilal-settings-icon =
    .label = Uygulama simgesi
hilal-settings-icon-follows-accent =
    .label = Vurgu rengine uysun
# Variables:
#   $name (String) - a color, or "default" for Hilal's own icon
hilal-settings-icon-choice =
    .title =
        { $name ->
            [default] Özgün
           *[other] { hilal-color-name }
        }
    .aria-label = { hilal-settings-icon-choice.title }

## Home and startup

hilal-settings-newtab =
    .label = { -firefox-home-brand-name }
hilal-settings-newtab-customize =
    .label = { -firefox-home-brand-name } sayfasını özelleştir
    .description = Arka plan, saat ve kısayollar
hilal-settings-command-bar =
    .label = Yeni sekme yerine arama çubuğu
    .description =
        { PLATFORM() ->
            [macos] ⌘T, bulunduğunuz sayfanın üzerinde bir arama çubuğu açar. Yeni sekme yalnızca orada seçtiğiniz şey için açılır.
           *[other] Ctrl+T, bulunduğunuz sayfanın üzerinde bir arama çubuğu açar. Yeni sekme yalnızca orada seçtiğiniz şey için açılır.
        }

## Search

hilal-settings-bangs =
    .label = Bang kısayolları
    .description = Aramaya !w gibi bir bang ekleyerek doğrudan bir siteye gidin: “!w hilal” Vikipedi’de arar. Hepsini görmek için adres çubuğuna ! yazın. Kendi bang’iniz için, anahtar sözcüğü ünlem işaretiyle başlayan bir arama motoru ekleyin.

## Privacy

hilal-settings-level =
    .label = { hilal-welcome-privacy-label }
    .description = Seviye, izleyici korumasını ve sitelerin neleri görüp yapabileceğini belirler. Sıkı seviyeler siteleri bozabilir ve hiçbiri IP adresinizi gizlemez.
hilal-settings-level-standard =
    .label = { hilal-welcome-privacy-standard }
    .description = { hilal-welcome-privacy-standard-desc }
hilal-settings-level-strict =
    .label = { hilal-welcome-privacy-strict }
    .description = { hilal-welcome-privacy-strict-desc }
hilal-settings-level-extreme =
    .label = { hilal-welcome-privacy-extreme }
    .description = { hilal-welcome-privacy-extreme-desc }

## Tabs and browsing

hilal-settings-layout-sidebar =
    .label = { hilal-welcome-tabs-sidebar }
    .title = Sekmeler ve araç çubuğu yanda, kenar çubuğunda
    .description = Sekmeler ve araç çubuğu yanda
hilal-settings-hide-toolbar =
    .label = Araç çubuğunu gizle
    .description = İmleç pencerenin üst kenarına gelince görünür.
hilal-settings-density =
    .label = Araç çubuğu ve sekmelerin boyutu
hilal-settings-customize-toolbar =
    .label = { hilal-editor-title }
hilal-settings-links-from-apps =
    .label = Diğer uygulamalardan gelen bağlantılar
    .description = Küçük pencere yalnızca sayfayı ve onu bir sekmeye taşıyan düğmeyi gösterir.
hilal-settings-links-from-apps-window =
    .label = Küçük pencere
hilal-settings-links-from-apps-tab =
    .label = Yeni sekme
hilal-settings-links-from-apps-next =
    .label = Geçerli sekmenin yanında yeni sekme
hilal-settings-peek =
    .label = Bağlantılara göz at
    .description =
        { PLATFORM() ->
            [macos] Bir bağlantıyı sayfanın üzerinde bir kartta açmak için Option tuşuna basarak tıklayın.
           *[other] Bir bağlantıyı sayfanın üzerinde bir kartta açmak için Alt tuşuna basarak tıklayın.
        }
hilal-settings-archive =
    .label = Kullanılmayan sekmeleri arşivle
    .description = Bu süre boyunca bakmadığınız sekmeler son kapatılan sekmelere taşınır. İğnelenmiş sekmeler ve sekme grupları kalır.
hilal-settings-archive-off =
    .label = Hiçbir zaman
hilal-settings-archive-12h =
    .label = 12 saat
hilal-settings-archive-24h =
    .label = 1 gün
hilal-settings-archive-7d =
    .label = 1 hafta

## Workspaces

hilal-settings-workspaces-title = Çalışma alanları
    .title = { hilal-settings-workspaces-title }
hilal-settings-workspaces =
    .heading = { hilal-settings-workspaces-title }
hilal-settings-workspaces-enabled =
    .label = Çalışma alanlarını kullan
    .description = Kişisel, iş ve sosyal sekmelerinizi ayrı tutun. Her alanın kendi rengi, çerezleri ve oturumları olur.
hilal-settings-workspaces-pinned-tabs =
    .label = İğnelenmiş sekmeleri her çalışma alanında göster
hilal-settings-workspaces-tab-groups =
    .label = Sekme gruplarını her çalışma alanında göster
hilal-settings-workspace-add =
    .label = Yeni çalışma alanı
# Variables:
#   $name (String) - the name of the workspace
hilal-settings-workspace-edit =
    .title = Düzenle: { $name }
    .aria-label = Düzenle: { $name }
hilal-settings-workspace-delete =
    .title = Sil: { $name }
    .aria-label = Sil: { $name }

## Accessibility

hilal-settings-shortcuts-link =
    .label = Klavye kısayollarını değiştir
