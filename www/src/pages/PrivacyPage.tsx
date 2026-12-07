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
    updated: "December 7, 2026",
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
          "No installation IDs, daily usage pings, session counters, or crash reports are generated or transmitted.",
          "Engine-level Gecko / Mozilla telemetry, health reports, studies (Normandy / Shield), captive-portal probes, and speculative connections are disabled by default.",
          "Search suggestions and signed GitHub live site-fix checks are off by default and run only when you explicitly turn them on in Settings or trigger a manual check.",
          "Devices upgrading from older Android releases automatically purge any leftover local telemetry preference keys on first launch.",
        ],
      },
      {
        title: "3. Data We NEVER Collect",
        list: [
          "**No Browsing History or URLs:** The web pages you browse never leave your device.",
          "**No Search Queries:** Searches and Hilal Bangs go straight to the destination website; we do not intercept or log them.",
          "**No Form Inputs or Passwords:** Stored strictly in on-device encrypted storage.",
          "**No Analytics SDKs:** The app contains no Firebase, Google Analytics, Facebook SDK, or similar tracking library.",
        ],
      },
      {
        title: "4. Local On-Device Storage",
        intro:
          "All bookmarks, workspaces, history, and cookies stay in your device's isolated application sandbox. You can purge everything instantly via Settings > “Clear Browsing Data”. In Private Mode, session state is held strictly in temporary RAM and disappears the moment tabs are closed.",
      },
      {
        title: "5. Monetization: Community Sponsors Only",
        list: [
          "**No Data Brokering:** We never sell, lease, or share data with third parties.",
          "**No In-App Advertising:** Zero ads.",
          "**Funding Model:** Supported solely through **voluntary community sponsorships and donations** (GitHub Sponsors).",
        ],
      },
      {
        title: "6. Permissions",
        list: [
          "`INTERNET` and `ACCESS_NETWORK_STATE`: To load websites and check connectivity.",
          "`CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `ACCESS_COARSE_LOCATION`, and `ACCESS_FINE_LOCATION`: Used only when a website asks for the camera, microphone, or location and you allow it. That data goes to the website, not to the project.",
        ],
        outro: "Contacts and file storage permissions are not requested.",
      },
    ],
    contact: ["7. Contact", "Developer: Egehan Kahraman / VastSea"],
  },
  tr: {
    title: "Gizlilik politikası",
    updated: "7 Aralık 2026",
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
          "Kurulum kimliği, günlük kullanım bildirimi, oturum sayımı veya çökme raporu üretilmez ve gönderilmez.",
          "Gecko / Mozilla motor düzeyindeki telemetri, sağlık raporları, deneyler (Normandy / Shield), sabit ağ yoklamaları (captive portal) ve tahmini ön bağlantılar varsayılan olarak kapalıdır.",
          "Arama önerileri ve GitHub üzerindeki imzalı canlı site düzeltme kontrolleri varsayılan olarak kapalıdır; yalnızca siz Ayarlar'dan açtığınızda veya manuel kontrol başlattığınızda çalışır.",
          "Daha önceki Android sürümlerinden yükselten cihazlarda yerel ayarlarda kalmış olabilecek eski telemetri anahtarları ilk açılışta otomatik olarak silinir.",
        ],
      },
      {
        title: "3. Asla Toplanmayan ve İletilmeyen Veriler",
        list: [
          "**Tarama Geçmişi ve URL'ler:** Ziyaret ettiğiniz hiçbir web sayfası sunucularımıza iletilmez.",
          "**Arama Sorguları:** Adres çubuğuna yazdığınız aramalar ve Hilal Bangs kısayolları doğrudan arama motoruna iletilir; tarafımızca kaydedilmez.",
          "**Form ve Şifre Bilgileri:** Yalnızca cihazınızda yerel tutulur.",
          "**Üçüncü Taraf Analitik SDK'ları:** Uygulamada Firebase, Google Analytics, Facebook SDK veya benzeri takip kütüphaneleri yoktur.",
        ],
      },
      {
        title: "4. Cihazınızda Yerel Olarak Saklanan Veriler",
        intro:
          "Yer imleriniz, geçmişiniz, Çalışma Alanları (Workspaces) ve çerezleriniz sadece kendi cihazınızın korumalı yerel belleğinde barındırılır. Ayarlar menüsündeki “Tarama Verilerini Temizle” butonuyla dilediğiniz an tek tıkla tamamen silebilirsiniz.",
      },
      {
        title: "5. Para Kazanma Yöntemimiz: Yalnızca Sponsorlar",
        intro: "Hilal Browser ticari bir veri madenciliği veya reklam şirketi değildir:",
        list: [
          "**Veri Satışı Yoktur:** Verileriniz hiçbir şirkete satılmaz veya kiralanmaz.",
          "**Reklam Ağı Yoktur:** Tarayıcı içinde reklam yer almaz.",
          "**Gelir Modeli:** Projemizin tek gelir kaynağı **gönüllü sponsorluklar ve bağışlardır** (GitHub Sponsors ve açık kaynak destekçileri).",
        ],
      },
      {
        title: "6. İzinler",
        list: [
          "`INTERNET` ve `ACCESS_NETWORK_STATE`: Web sitelerini açmak ve bağlantı durumunu görmek için.",
          "`CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `ACCESS_COARSE_LOCATION` ve `ACCESS_FINE_LOCATION`: Yalnızca bir web sitesi kamera, mikrofon veya konum istediğinde ve siz izin verdiğinizde kullanılır. Bu veriler o siteye gider, projeye gönderilmez.",
        ],
        outro: "Rehber ve dosya depolama izinleri istenmez.",
      },
    ],
    contact: ["7. İletişim", "Geliştirici: Egehan Kahraman / VastSea"],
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
