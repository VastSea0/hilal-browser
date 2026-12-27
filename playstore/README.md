# Google Play

Hilal'in Google Play'deki metinleri, resimleri ve Play Console formlarına
verilecek yanıtlar. Uygulama değişince burası da değişmelidir.

| Dosya | Play Console'daki yeri |
|---|---|
| `tr-TR/`, `en-US/` | Uygulama adı (en çok 30 karakter), kısa açıklama (80) ve tam açıklama (4000) |
| `icon.png` | Uygulama simgesi. `branding/make-icons.py` yazar. |
| `feature.png` | Öne çıkan grafik |
| `tr-TR/screens/`, `en-US/screens/` | Telefon ekran görüntüleri |

Yeni bir sürüm için: `android-vX.Y.Z` etiketini gönderin, Android Release iş
akışının sakladığı `.aab` dosyasını yükleyin ve sürüm notu olarak
`android/changelog.md` dosyasındaki o sürümün bölümünü kısaltıp kullanın (en çok
500 karakter).

## Mağaza ayarları

| Alan | Yanıt |
|---|---|
| Kategori | İletişim |
| E-posta | `egehankahraman@gmail.com` |
| Web sitesi | `https://hilal-browser.vercel.app` |
| Gizlilik politikası | `https://hilal-browser.vercel.app/privacy.html` |

## Uygulama içeriği

| Form | Yanıt |
|---|---|
| Reklamlar | Uygulamada reklam yok |
| Uygulama erişimi | Bütün işlevler giriş yapmadan kullanılır |
| Hedef kitle | 13-17 yaş, 18 yaş ve üzeri |
| Haber, sağlık, finans, devlet uygulaması | Hayır |
| İçerik derecelendirmesi | Tür: Diğer uygulamalar. Hilal'in kendisinde şiddet, cinsellik, kumar, satın alma ya da kullanıcılar arasında mesajlaşma yok; web tarayıcısı olduğunu soran soruya “evet” deyin. |

## Veri güvenliği

Hilal kullanım istatistiği, kurulum kimliği ya da çökme raporu göndermez.
Geçmiş, yer imleri, sekmeler ve ayarlar telefonda kalır. Formda bildirilecek tek
veri, kullanıcının kendi isteğiyle paylaştığı Boost'tur:

| Soru | Yanıt |
|---|---|
| Uygulama veri topluyor mu? | Evet, yalnızca şunu: Uygulama etkinliği > Kullanıcının oluşturduğu diğer içerikler |
| Hangi veri? | Paylaşılan Boost: sitenin adresi, Boost'un ayarları, adı ve sayfanın küçük bir resmi |
| Zorunlu mu? | Hayır, yalnızca kullanıcı “Paylaş”a bastığında |
| Amaç | Uygulama işlevselliği |
| Başkalarıyla paylaşılıyor mu? | Hayır. Bağlantıyı kime vereceğini kullanıcı seçer. |
| Aktarımda şifreleniyor mu? | Evet |
| Silinmesi istenebilir mi? | Evet, gizlilik politikasındaki e-posta adresinden |

Kamera, mikrofon ve konum izinleri yalnızca bir web sitesi istediğinde sorulur.
Bu veriler o siteye gider, Hilal'e gelmez.
