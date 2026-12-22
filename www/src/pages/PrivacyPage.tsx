import { useI18n } from "../i18n";
import { REPO_URL } from "../lib/releases";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { renderInline } from "../ui/inline";
import { Shape } from "../ui/Shape";

// The policy is legal text, copied word for word from public/privacy.html,
// which store listings link to. Change both together, and only with the
// policy itself.

interface Section {
  title: string;
  intro?: string;
  list?: string[];
  outro?: string;
}

const POLICY: Record<"en" | "tr", { title: string; updated: string; summary: { icon: IconName; title: string; body: string }[]; sections: Section[]; contact: string[] }> = {
  en: {
    title: "Privacy policy",
    updated: "December 18, 2026",
    summary: [
      { icon: "computer", title: "Desktop", body: "Sends no telemetry or usage statistics at all." },
      { icon: "mobile", title: "Android", body: "Sends no telemetry or usage statistics at all." },
      { icon: "lock", title: "Your data", body: "History, bookmarks, workspaces and cookies stay on your device." },
    ],
    sections: [
      {
        title: "1. Overview & Open Source Transparency",
        intro:
          "Hilal Browser is an open-source, privacy-first desktop and mobile web browser developed by VastSea (Egehan Kahraman). Our entire source code is publicly accessible on [GitHub](https://github.com/VastSea0/hilal-browser). Anyone can independently audit what data is processed and how our network calls behave.",
      },
      {
        title: "2. Zero Telemetry & Usage Statistics",
        intro:
          "Neither the desktop nor the Android edition of Hilal Browser sends any telemetry or usage statistics:",
        list: [
          "No installation IDs, daily usage pings, session counters, or automatic crash reports are generated or transmitted.",
          "Engine-level Gecko / Mozilla telemetry, health reports, studies (Normandy / Shield), captive-portal probes, and speculative connections are disabled by default.",
          "Search suggestions and signed GitHub live site-fix checks are off by default and run only when you explicitly turn them on in Settings or trigger a manual check.",
          "**Update checks (desktop):** Hilal asks hilal-browser.vercel.app whether a newer version exists. The request holds only what is needed to pick the right update: the Hilal version and build, platform, language, update channel, operating system version, processor features and memory size. It holds no ID, and Hilal does not store it. Copies installed with a package manager are updated by that package manager instead.",
          "Devices upgrading from older Android releases automatically purge any leftover local telemetry preference keys on first launch.",
        ],
      },
      {
        title: "3. Data We NEVER Collect",
        list: [
          "**No Browsing History or URLs:** The web pages you browse never leave your device, unless you share a Boost (section 4).",
          "**No Search Queries:** Searches and Hilal Bangs go straight to the destination website; we do not intercept or log them.",
          "**No Form Inputs or Passwords:** Stored strictly in on-device encrypted storage.",
          "**No Analytics SDKs:** The app contains no Firebase, Google Analytics, Facebook SDK, or similar tracking library.",
        ],
      },
      {
        title: "4. Data You Choose to Send",
        intro: "Two features send data to the Hilal project, and only when you use them. Neither runs in the background.",
        list: [
          "**Bug reports:** Hilal Bug Reporter is a separate app that you download and run yourself. It collects your Hilal versions, operating system, processor, memory, graphics card and language, Hilal's own settings, your list of add-ons, how your last session ended and recent crash details, plus what you write and the files you attach. It never reads your history, bookmarks, cookies, passwords, form data or open pages, and it removes your user name and home folder from file paths. You see the whole report before it is sent and can leave out any part of it.",
          "**Sending a report:** If you choose “Send to the Hilal team”, the report is encrypted on your computer before it is uploaded. Only the maintainer's private key, which is kept offline, can open it. We keep a report only until the problem is dealt with; to have yours deleted sooner, send us its ID (it looks like HBR-7K2M9QXA). If you send the report by email, Discord, X, Reddit or GitHub instead, it goes through that service, and that service's privacy policy applies.",
          "**Shared Boosts:** When you share a Boost, Hilal uploads it so that others can install it from a link: its name, the website it changes, its colors and styles, its icon, the display name you enter, if any, and on desktop a picture of the page, which the share window shows you first. Anyone with the link can see it. A shared Boost stays online until you ask us to remove it.",
        ],
        outro: "Uploads and update checks go to hilal-browser.vercel.app. The host, Vercel, sees your IP address, as any website does, and may keep it in short-lived request logs. Hilal does not save IP addresses with reports, Boosts or update checks.",
      },
      {
        title: "5. Local On-Device Storage",
        intro:
          "All bookmarks, workspaces, history, and cookies stay in your device's isolated application sandbox. You can purge everything instantly via Settings > “Clear Browsing Data”. In Private Mode, session state is held strictly in temporary RAM and disappears the moment tabs are closed.",
      },
      {
        title: "6. Monetization: Community Sponsors Only",
        list: [
          "**No Data Brokering:** We never sell, lease, or share data with third parties.",
          "**No In-App Advertising:** Zero ads.",
          "**Funding Model:** Supported solely through **voluntary community sponsorships and donations** (GitHub Sponsors).",
        ],
      },
      {
        title: "7. Permissions",
        list: [
          "`INTERNET` and `ACCESS_NETWORK_STATE`: To load websites and check connectivity.",
          "`CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `ACCESS_COARSE_LOCATION`, and `ACCESS_FINE_LOCATION`: Used only when a website asks for the camera, microphone, or location and you allow it. That data goes to the website, not to the project.",
        ],
        outro: "Contacts and file storage permissions are not requested.",
      },
    ],
    contact: ["8. Contact", "Developer: Egehan Kahraman / VastSea · Email: egehankahraman@gmail.com"],
  },
  tr: {
    title: "Gizlilik politikası",
    updated: "18 Aralık 2026",
    summary: [
      { icon: "computer", title: "Masaüstü", body: "Hiçbir telemetri veya kullanım istatistiği göndermez." },
      { icon: "mobile", title: "Android", body: "Hiçbir telemetri veya kullanım istatistiği göndermez." },
      { icon: "lock", title: "Verileriniz", body: "Geçmiş, yer imleri, çalışma alanları ve çerezler cihazınızda kalır." },
    ],
    sections: [
      {
        title: "1. Giriş ve Açık Kaynak Şeffaflığı",
        intro:
          "Hilal Browser, VastSea (Egehan Kahraman) tarafından geliştirilen, açık kaynak kodlu ve gizlilik odaklı bir masaüstü ve mobil web tarayıcısıdır. Kaynak kodlarımızın tamamı [GitHub](https://github.com/VastSea0/hilal-browser) üzerinde herkese açıktır. Uygulamamızın hangi verileri nasıl işlediği ve ağ isteklerinin nasıl davrandığı herkes tarafından doğrudan incelenebilir.",
      },
      {
        title: "2. Sıfır Telemetri ve Kullanım İstatistiği",
        intro:
          "Hilal Browser'ın masaüstü ve Android sürümlerinin hiçbiri telemetri veya kullanım istatistiği göndermez:",
        list: [
          "Kurulum kimliği, günlük kullanım bildirimi, oturum sayımı veya otomatik çökme raporu üretilmez ve gönderilmez.",
          "Gecko / Mozilla motor düzeyindeki telemetri, sağlık raporları, deneyler (Normandy / Shield), sabit ağ yoklamaları (captive portal) ve tahmini ön bağlantılar varsayılan olarak kapalıdır.",
          "Arama önerileri ve GitHub üzerindeki imzalı canlı site düzeltme kontrolleri varsayılan olarak kapalıdır; yalnızca siz Ayarlar'dan açtığınızda veya manuel kontrol başlattığınızda çalışır.",
          "**Güncelleme denetimi (masaüstü):** Hilal, yeni bir sürüm olup olmadığını hilal-browser.vercel.app adresine sorar. Bu istek yalnızca doğru güncellemeyi seçmek için gerekenleri içerir: Hilal sürümü ve derlemesi, platform, dil, güncelleme kanalı, işletim sistemi sürümü, işlemci özellikleri ve bellek miktarı. İstekte hiçbir kimlik yoktur ve Hilal bu isteği saklamaz. Bir paket yöneticisiyle kurulan kopyaları o paket yöneticisi günceller.",
          "Daha önceki Android sürümlerinden yükselten cihazlarda yerel ayarlarda kalmış olabilecek eski telemetri anahtarları ilk açılışta otomatik olarak silinir.",
        ],
      },
      {
        title: "3. Asla Toplanmayan ve İletilmeyen Veriler",
        list: [
          "**Tarama Geçmişi ve URL'ler:** Ziyaret ettiğiniz hiçbir web sayfası sunucularımıza iletilmez; tek istisna bir Boost'u paylaşmanızdır (4. bölüm).",
          "**Arama Sorguları:** Adres çubuğuna yazdığınız aramalar ve Hilal Bangs kısayolları doğrudan arama motoruna iletilir; tarafımızca kaydedilmez.",
          "**Form ve Şifre Bilgileri:** Yalnızca cihazınızda yerel tutulur.",
          "**Üçüncü Taraf Analitik SDK'ları:** Uygulamada Firebase, Google Analytics, Facebook SDK veya benzeri takip kütüphaneleri yoktur.",
        ],
      },
      {
        title: "4. Kendi İsteğinizle Gönderdiğiniz Veriler",
        intro: "İki özellik Hilal projesine veri gönderir, o da yalnızca siz kullandığınızda. İkisi de arka planda çalışmaz.",
        list: [
          "**Hata raporları:** Hilal Hata Bildirici, kendiniz indirip çalıştırdığınız ayrı bir uygulamadır. Hilal sürümlerinizi, işletim sisteminizi, işlemcinizi, belleğinizi, ekran kartınızı ve dilinizi, Hilal'in kendi ayarlarını, eklenti listenizi, son oturumunuzun nasıl kapandığını ve son çökmelerin ayrıntılarını; ayrıca yazdıklarınızı ve eklediğiniz dosyaları toplar. Geçmişinizi, yer imlerinizi, çerezlerinizi, parolalarınızı, form verilerinizi veya açık sayfalarınızı okumaz; dosya yollarından kullanıcı adınızı ve ev klasörünüzü çıkarır. Rapor gönderilmeden önce tamamını görürsünüz ve istediğiniz bölümünü çıkarabilirsiniz.",
          "**Raporu göndermek:** “Hilal ekibine gönder” seçeneğini seçerseniz rapor, yüklenmeden önce bilgisayarınızda şifrelenir. Onu yalnızca çevrim dışı saklanan geliştirici özel anahtarı açabilir. Bir raporu yalnızca sorun çözülene kadar saklarız; daha önce silinmesini isterseniz bize rapor kimliğini (HBR-7K2M9QXA gibi) gönderin. Raporu bunun yerine e-posta, Discord, X, Reddit veya GitHub ile gönderirseniz rapor o hizmetten geçer ve o hizmetin gizlilik politikası geçerli olur.",
          "**Paylaşılan Boost'lar:** Bir Boost'u paylaştığınızda Hilal, başkalarının bir bağlantıdan kurabilmesi için onu yükler: adını, değiştirdiği web sitesini, renklerini ve stillerini, simgesini, girdiyseniz görünen adınızı ve masaüstünde, paylaşım penceresinin size önce gösterdiği sayfa görüntüsünü. Bağlantıya sahip olan herkes onu görebilir. Paylaşılan bir Boost, kaldırmamızı isteyene kadar yayında kalır.",
        ],
        outro: "Yüklemeler ve güncelleme denetimleri hilal-browser.vercel.app adresine gider. Barındırma hizmeti Vercel, her web sitesi gibi IP adresinizi görür ve kısa süreli istek kayıtlarında tutabilir. Hilal; raporlar, Boost'lar veya güncelleme denetimleriyle birlikte IP adresi kaydetmez.",
      },
      {
        title: "5. Cihazınızda Yerel Olarak Saklanan Veriler",
        intro:
          "Yer imleriniz, geçmişiniz, Çalışma Alanları (Workspaces) ve çerezleriniz sadece kendi cihazınızın korumalı yerel belleğinde barındırılır. Ayarlar menüsündeki “Tarama Verilerini Temizle” butonuyla dilediğiniz an tek tıkla tamamen silebilirsiniz.",
      },
      {
        title: "6. Para Kazanma Yöntemimiz: Yalnızca Sponsorlar",
        intro: "Hilal Browser ticari bir veri madenciliği veya reklam şirketi değildir:",
        list: [
          "**Veri Satışı Yoktur:** Verileriniz hiçbir şirkete satılmaz veya kiralanmaz.",
          "**Reklam Ağı Yoktur:** Tarayıcı içinde reklam yer almaz.",
          "**Gelir Modeli:** Projemizin tek gelir kaynağı **gönüllü sponsorluklar ve bağışlardır** (GitHub Sponsors ve açık kaynak destekçileri).",
        ],
      },
      {
        title: "7. İzinler",
        list: [
          "`INTERNET` ve `ACCESS_NETWORK_STATE`: Web sitelerini açmak ve bağlantı durumunu görmek için.",
          "`CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `ACCESS_COARSE_LOCATION` ve `ACCESS_FINE_LOCATION`: Yalnızca bir web sitesi kamera, mikrofon veya konum istediğinde ve siz izin verdiğinizde kullanılır. Bu veriler o siteye gider, projeye gönderilmez.",
        ],
        outro: "Rehber ve dosya depolama izinleri istenmez.",
      },
    ],
    contact: ["8. İletişim", "Geliştirici: Egehan Kahraman / VastSea · E-posta: egehankahraman@gmail.com"],
  },
};

const SUMMARY_SHAPES = ["cookie9", "clover4", "sunny"] as const;

export default function PrivacyPage() {
  const { lang } = useI18n();
  const p = lang === "tr" ? POLICY.tr : POLICY.en;

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-display-lg font-[640]">{p.title}</h1>
        <p className="font-mono text-label-lg text-on-surface-variant">{p.updated}</p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3">
        {p.summary.map((item, i) => (
          <div key={item.title} className="space-y-3 rounded-[28px] bg-surface-container p-6">
            <span className="relative grid h-12 w-12 place-items-center">
              <Shape name={SUMMARY_SHAPES[i]} className="absolute inset-0 h-full w-full text-primary-container" />
              <Icon name={item.icon} size={24} className="relative text-on-primary-container" />
            </span>
            <h2 className="text-title-lg font-semibold">{item.title}</h2>
            <p className="text-body-lg text-on-surface-variant">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 max-w-3xl space-y-12">
        {p.sections.map(section => (
          <section key={section.title} className="space-y-4">
            <h2 className="text-headline-sm font-semibold">{section.title}</h2>
            {section.intro && <p className="text-body-lg text-on-surface-variant">{renderInline(section.intro)}</p>}
            {section.list && (
              <ul className="seglist">
                {section.list.map(item => (
                  <li key={item} className="px-5 py-3.5 text-body-lg text-on-surface-variant">
                    {renderInline(item)}
                  </li>
                ))}
              </ul>
            )}
            {section.outro && <p className="text-body-lg text-on-surface-variant">{section.outro}</p>}
          </section>
        ))}
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.contact[0]}</h2>
          <p className="text-body-lg text-on-surface-variant">{p.contact[1]}</p>
          <div className="flex flex-wrap gap-3">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn btn-tonal state">
              github.com/VastSea0/hilal-browser
              <Icon name="open_in_new" />
            </a>
            <a href={`${REPO_URL}/issues/new/choose`} target="_blank" rel="noreferrer" className="btn btn-outlined state">
              {lang === "tr" ? "Issue açın" : "Open an issue"}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
