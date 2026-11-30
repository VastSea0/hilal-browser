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
    updated: "October 31, 2026",
    summary: [
      { icon: "computer", title: "Desktop", body: "Sends no usage statistics at all." },
      { icon: "mobile", title: "Android", body: "Sends one anonymous usage ping a day, which you can turn off." },
      { icon: "lock", title: "Your data", body: "History, bookmarks, workspaces and cookies stay on your device." },
    ],
    sections: [
      {
        title: "1. Overview & Open Source Transparency",
        intro:
          "Hilal Browser is an open-source, privacy-first mobile web browser developed by VastSea (Egehan Kahraman). Our entire source code is publicly accessible on [GitHub](https://github.com/VastSea0/hilal-browser). Anyone can independently audit what data is processed and how our network calls behave.",
      },
      {
        title: "2. Data Collected: Anonymous Usage Statistics",
        intro:
          "The Hilal desktop browser sends no usage statistics. To see how many people use which version, the Android app sends the following at most once a day:",
        list: [
          "A random installation ID created when the app first starts",
          "The app version and build number",
          "The Android API level, CPU architecture (for example `arm64-v8a`), and system language",
          "The selected search engine, theme, whether uBlock Origin is on, and a rough tab count (1, 2-5, 6-10, 11+)",
        ],
      },
      {
        title: "These statistics",
        list: [
          "Contain **no** name, email, phone number, device model, advertising ID (GAID), or hardware identifier.",
          "Are not linked to any person. Your IP address is not written to the statistics database; the hosting provider may keep requests in short-lived access logs.",
          "Are stored in Google Cloud Firestore through the project's server on Vercel and are not shared with anyone else.",
          "Can be turned off completely in Settings > “Anonymous usage statistics”.",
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
    updated: "31 Ekim 2026",
    summary: [
      { icon: "computer", title: "Masaüstü", body: "Hiçbir kullanım istatistiği göndermez." },
      { icon: "mobile", title: "Android", body: "Günde bir kez anonim bir kullanım bildirimi gönderir; kapatabilirsiniz." },
      { icon: "lock", title: "Verileriniz", body: "Geçmiş, yer imleri, çalışma alanları ve çerezler cihazınızda kalır." },
    ],
    sections: [
      {
        title: "1. Giriş ve Açık Kaynak Şeffaflığı",
        intro:
          "Hilal Browser, VastSea (Egehan Kahraman) tarafından geliştirilen, açık kaynak kodlu ve gizlilik odaklı bir mobil web tarayıcısıdır. Kaynak kodlarımızın tamamı [GitHub](https://github.com/VastSea0/hilal-browser) üzerinde herkese açıktır. Uygulamamızın hangi verileri nasıl işlediği, hangi ağ isteklerini gönderdiği herkes tarafından doğrudan incelenebilir.",
      },
      {
        title: "2. Toplanan Veriler: Anonim Kullanım İstatistikleri",
        intro:
          "Masaüstü Hilal Browser hiçbir kullanım istatistiği göndermez. Android uygulaması, kaç kişinin hangi sürümü kullandığını görmek için günde en fazla bir kez şu bilgileri gönderir:",
        list: [
          "Uygulama ilk açıldığında rastgele üretilen bir kurulum kimliği",
          "Uygulama sürümü ve derleme numarası",
          "Android API seviyesi, işlemci mimarisi (ör. `arm64-v8a`) ve sistem dili",
          "Seçili arama motoru, tema, uBlock Origin'in açık olup olmadığı ve yaklaşık sekme sayısı (1, 2-5, 6-10, 11+)",
        ],
      },
      {
        title: "Bu istatistikler",
        list: [
          "Ad, e-posta, telefon, cihaz modeli, reklam kimliği (GAID) veya donanım kimliği **içermez**.",
          "Hiçbir kişiyle ilişkilendirilmez. IP adresiniz istatistik veritabanına yazılmaz; barındırma sağlayıcısı istekleri kısa süreli erişim kayıtlarında tutabilir.",
          "Vercel üzerinde çalışan proje sunucusu aracılığıyla Google Cloud Firestore'da saklanır ve başka kimseyle paylaşılmaz.",
          "Ayarlar > “Anonim kullanım istatistikleri” seçeneği kapatılarak tamamen durdurulabilir.",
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
