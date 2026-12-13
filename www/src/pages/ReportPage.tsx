import { useI18n } from "../i18n";
import { DISCORD_URL, ISSUES_URL, REPO_URL } from "../lib/releases";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { renderInline } from "../ui/inline";
import { Shape } from "../ui/Shape";

// Hilal Bug Reporter (reporter/ in the repository) is published by
// .github/workflows/bug-reporter.yml as the rolling "bug-reporter" release,
// so these file names stay the same from build to build.
const DOWNLOAD = `${REPO_URL}/releases/download/bug-reporter`;
const RELEASE = `${REPO_URL}/releases/tag/bug-reporter`;

const FILES: { os: string; icon: IconName; file: string; extra?: string }[] = [
  { os: "Windows", icon: "desktop_windows", file: "Hilal-Bug-Reporter-windows-x86_64.exe" },
  { os: "macOS", icon: "laptop_mac", file: "Hilal-Bug-Reporter-macos.zip" },
  { os: "Linux", icon: "terminal", file: "Hilal-Bug-Reporter-linux-x86_64.AppImage", extra: "Hilal-Bug-Reporter-linux-x86_64.tar.gz" },
];
const SHAPES = ["cookie9", "clover4", "sunny"] as const;

const TEXT = {
  en: {
    title: "Report a bug",
    lead: "Hilal Bug Reporter is a small app, separate from the browser, that gathers what we need to fix a problem: your Hilal version, system, profile settings and recent crashes. You describe what happened, add screenshots, look over everything, and choose how to send it.",
    download: "Download",
    tarball: "or the .tar.gz",
    allFiles: "All files and checksums",
    stepsTitle: "How it works",
    steps: [
      "Open Hilal Bug Reporter. It looks up your Hilal installation while you write.",
      "Say what went wrong and how to make it happen again. Add screenshots or paste one from the clipboard.",
      "Review the collected details. Untick any section you do not want to share.",
      "Send it encrypted to the Hilal team, or save it as a .zip file and send it by email, WhatsApp, Discord or another app.",
    ],
    collectsTitle: "What it reads",
    collects: [
      "Hilal's version, build and how it was installed (AppImage, Flatpak, installer, app).",
      "Operating system, processor, memory, graphics card and desktop settings that change how Hilal looks, such as dark mode and transparency.",
      "Profile health: which profile Hilal uses, Hilal's own settings, add-on names and versions, and how the last session ended.",
      "The details of recent crash reports, without the page address.",
    ],
    neverTitle: "What it never reads",
    never: "Browsing history, bookmarks, cookies, passwords, form data, open pages, or any file you did not attach. Your home folder and user name are removed from paths.",
    sendTitle: "Sending",
    send: "**Send to the Hilal team** encrypts the whole report on your computer with a key only the maintainer holds, so it is unreadable on the way and in storage. Reports up to 4 MB can be sent this way; larger ones can be saved and sent as a file.",
    unsignedTitle: "If your system warns you",
    unsigned: [
      "**Windows** may say it does not recognize the app: choose “More info”, then “Run anyway”.",
      "**macOS:** the app is not signed by Apple. If it does not open, run `xattr -dr com.apple.quarantine \"Hilal Bug Reporter.app\"` once in Terminal.",
      "**Linux:** make the AppImage executable (`chmod +x`), or use the .tar.gz.",
    ],
    other: "Prefer to write yourself?",
    issue: "Open an issue",
  },
  tr: {
    title: "Hata bildir",
    lead: "Hilal Hata Bildirici, tarayıcıdan ayrı küçük bir uygulamadır ve bir sorunu çözmek için gerekenleri toplar: Hilal sürümünüz, sisteminiz, profil ayarlarınız ve son çökmeler. Ne olduğunu anlatır, ekran görüntüsü ekler, her şeyi gözden geçirir ve nasıl göndereceğinizi seçersiniz.",
    download: "İndir",
    tarball: "veya .tar.gz",
    allFiles: "Tüm dosyalar ve sağlama toplamları",
    stepsTitle: "Nasıl çalışır",
    steps: [
      "Hilal Hata Bildirici'yi açın. Siz yazarken Hilal kurulumunuzu inceler.",
      "Neyin yanlış gittiğini ve nasıl tekrar oluştuğunu yazın. Ekran görüntüsü ekleyin veya panodan yapıştırın.",
      "Toplanan bilgileri gözden geçirin. Paylaşmak istemediğiniz bölümün işaretini kaldırın.",
      "Raporu şifreli olarak Hilal ekibine gönderin ya da .zip dosyası olarak kaydedip e-posta, WhatsApp, Discord veya başka bir uygulamayla gönderin.",
    ],
    collectsTitle: "Neleri okur",
    collects: [
      "Hilal'in sürümü, derlemesi ve nasıl kurulduğu (AppImage, Flatpak, kurulum programı, uygulama).",
      "İşletim sistemi, işlemci, bellek, ekran kartı ve Hilal'in görünümünü değiştiren masaüstü ayarları (koyu mod, saydamlık gibi).",
      "Profil durumu: Hilal'in kullandığı profil, Hilal'in kendi ayarları, eklenti adları ve sürümleri, son oturumun nasıl kapandığı.",
      "Son çökme raporlarının ayrıntıları (sayfa adresi olmadan).",
    ],
    neverTitle: "Asla okumadıkları",
    never: "Tarama geçmişi, yer imleri, çerezler, parolalar, form verileri, açık sayfalar ve sizin eklemediğiniz hiçbir dosya. Ev klasörünüz ve kullanıcı adınız dosya yollarından çıkarılır.",
    sendTitle: "Gönderme",
    send: "**Hilal ekibine gönder** seçeneği raporun tamamını bilgisayarınızda, yalnızca geliştiricinin elindeki bir anahtarla şifreler; rapor yolda da depoda da okunamaz. 4 MB'a kadar olan raporlar bu yolla gönderilebilir; daha büyükleri dosya olarak kaydedip gönderebilirsiniz.",
    unsignedTitle: "Sisteminiz uyarı verirse",
    unsigned: [
      "**Windows** uygulamayı tanımadığını söyleyebilir: “Ek bilgi”, ardından “Yine de çalıştır” seçeneğini seçin.",
      "**macOS:** uygulama Apple tarafından imzalanmamıştır. Açılmazsa Terminal'de bir kez `xattr -dr com.apple.quarantine \"Hilal Bug Reporter.app\"` komutunu çalıştırın.",
      "**Linux:** AppImage dosyasını çalıştırılabilir yapın (`chmod +x`) veya .tar.gz dosyasını kullanın.",
    ],
    other: "Kendiniz yazmak mı istersiniz?",
    issue: "Issue açın",
  },
};

export default function ReportPage() {
  const { lang } = useI18n();
  const p = lang === "tr" ? TEXT.tr : TEXT.en;

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-display-lg font-[640]">{p.title}</h1>
        <p className="text-body-lg text-on-surface-variant">{p.lead}</p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3">
        {FILES.map((f, i) => (
          <div key={f.os} className="flex flex-col gap-4 rounded-[28px] bg-surface-container p-6">
            <span className="relative grid h-12 w-12 place-items-center">
              <Shape name={SHAPES[i]} className="absolute inset-0 h-full w-full text-primary-container" />
              <Icon name={f.icon} size={24} className="relative text-on-primary-container" />
            </span>
            <h2 className="text-title-lg font-semibold">{f.os}</h2>
            <div className="mt-auto flex flex-wrap items-center gap-3">
              <a href={`${DOWNLOAD}/${f.file}`} className="btn btn-filled state">
                <Icon name="download" />
                {p.download}
              </a>
              {f.extra && (
                <a href={`${DOWNLOAD}/${f.extra}`} className="text-label-lg text-primary underline">
                  {p.tarball}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4">
        <a href={RELEASE} target="_blank" rel="noreferrer" className="text-label-lg text-primary underline">
          {p.allFiles}
        </a>
      </p>

      <div className="mt-14 max-w-3xl space-y-12">
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.stepsTitle}</h2>
          <ol className="seglist">
            {p.steps.map((step, i) => (
              <li key={step} className="px-5 py-3.5 text-body-lg text-on-surface-variant">
                <span className="mr-2 font-semibold text-on-surface">{i + 1}.</span>
                {step}
              </li>
            ))}
          </ol>
        </section>
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.collectsTitle}</h2>
          <ul className="seglist">
            {p.collects.map(item => (
              <li key={item} className="px-5 py-3.5 text-body-lg text-on-surface-variant">
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.neverTitle}</h2>
          <p className="text-body-lg text-on-surface-variant">{p.never}</p>
        </section>
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.sendTitle}</h2>
          <p className="text-body-lg text-on-surface-variant">{renderInline(p.send)}</p>
        </section>
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.unsignedTitle}</h2>
          <ul className="seglist">
            {p.unsigned.map(item => (
              <li key={item} className="px-5 py-3.5 text-body-lg text-on-surface-variant">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        </section>
        <section className="space-y-4">
          <h2 className="text-headline-sm font-semibold">{p.other}</h2>
          <div className="flex flex-wrap gap-3">
            <a href={`${ISSUES_URL}/new/choose`} target="_blank" rel="noreferrer" className="btn btn-tonal state">
              {p.issue}
              <Icon name="open_in_new" />
            </a>
            <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn-outlined state">
              Discord
              <Icon name="open_in_new" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
