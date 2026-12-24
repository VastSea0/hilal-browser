import { useI18n } from "../i18n";
import { REPO_URL } from "../lib/links";
import { Icon } from "../ui/Icon";

// The guides themselves are in the repository, next to the code.
const TEXT = {
  en: {
    title: "Documentation",
    lead: "The guides are on GitHub, next to the code they describe.",
    groups: [
      {
        title: "Use Hilal",
        guides: [
          ["docs/INSTALL-MACOS.md", "Install on macOS", "Why macOS says that the app is damaged, and the command that opens it."],
          ["docs/PRIVACY_LEVELS.md", "Protection levels", "What each level blocks, and what it can break."],
          ["docs/DRM.md", "Streaming with DRM", "Which protected videos and music play on which system."],
        ],
      },
      {
        title: "Work on Hilal",
        guides: [
          ["CONTRIBUTING.md", "Contribute", "Where everything is and how a change gets in."],
          ["docs/TRANSLATING.md", "Translate", "A few hundred short texts, and you don't have to build the browser."],
          ["docs/WORKFLOW.md", "Build and change the browser", "From an empty folder to your own build."],
          ["docs/BOOSTS.md", "Boosts", "How the browser recolors a page and how sharing works."],
          ["docs/GLASS.md", "Glass", "What the see-through window is made of on each system."],
          ["docs/MOBILE.md", "Android app", "How it is built and tested."],
          ["docs/ANDROID-LIVE-UPDATES.md", "Live updates on Android", "What can change without a new version of the app."],
          ["docs/BUG-REPORTER.md", "Bug reporter", "What it collects and how reports stay private."],
          ["docs/RELEASING.md", "Releases and updates", "How a version is made, signed and delivered."],
          ["docs/PACKAGING.md", "Package managers", "Scoop, Homebrew, AUR, winget and Flathub."],
          ["docs/ROADMAP.md", "Roadmap", "What is done and what comes next."],
        ],
      },
    ],
  },
  tr: {
    title: "Belgeler",
    lead: "Kılavuzlar GitHub'da, anlattıkları kodun yanında duruyor. Dilleri İngilizce.",
    groups: [
      {
        title: "Hilal'i kullanın",
        guides: [
          ["docs/INSTALL-MACOS.md", "macOS'a kurulum", "macOS'un uygulama için neden hasarlı dediği ve onu açan komut."],
          ["docs/PRIVACY_LEVELS.md", "Koruma seviyeleri", "Her seviye neyi engeller, neyi bozabilir."],
          ["docs/DRM.md", "DRM'li yayınlar", "Korumalı video ve müzikler hangi sistemde oynar."],
        ],
      },
      {
        title: "Hilal'e katkıda bulunun",
        guides: [
          ["CONTRIBUTING.md", "Katkı", "Ne nerede durur, bir değişiklik nasıl kabul edilir."],
          ["docs/TRANSLATING.md", "Çeviri", "Birkaç yüz kısa metin. Tarayıcıyı derlemeniz gerekmez."],
          ["docs/WORKFLOW.md", "Tarayıcıyı derleyin ve değiştirin", "Boş bir klasörden kendi derlemenize."],
          ["docs/BOOSTS.md", "Boost'lar", "Tarayıcı bir sayfayı nasıl boyar, paylaşım nasıl çalışır."],
          ["docs/GLASS.md", "Cam", "Saydam pencere her sistemde neden yapılmıştır."],
          ["docs/MOBILE.md", "Android uygulaması", "Nasıl yapıldığı ve test edildiği."],
          ["docs/ANDROID-LIVE-UPDATES.md", "Android'de canlı güncellemeler", "Uygulamanın yeni sürümü olmadan neler değişebilir."],
          ["docs/BUG-REPORTER.md", "Hata bildirici", "Neleri topladığı ve raporların nasıl gizli kaldığı."],
          ["docs/RELEASING.md", "Sürümler ve güncellemeler", "Bir sürüm nasıl yapılır, imzalanır ve ulaştırılır."],
          ["docs/PACKAGING.md", "Paket yöneticileri", "Scoop, Homebrew, AUR, winget ve Flathub."],
          ["docs/ROADMAP.md", "Yol haritası", "Neler bitti, sırada ne var."],
        ],
      },
    ],
  },
};

export default function DocsPage() {
  const { lang, t } = useI18n();
  const { title, lead, groups } = TEXT[lang];
  return (
    <div className="page space-y-16 pt-10 pb-8 sm:pt-16">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-display-lg font-[640]">{title}</h1>
        <p className="text-lead text-on-surface-variant">{lead}</p>
      </div>
      {groups.map(group => (
        <section key={group.title} aria-label={group.title} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 className="text-headline-md font-semibold">{group.title}</h2>
          <ul className="seglist seglist-low">
            {group.guides.map(([path, name, about]) => (
              <li key={path}>
                <a
                  href={`${REPO_URL}/blob/main/${path}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${name} (${t.common.newTab})`}
                  className="state flex items-center gap-4 rounded-[inherit] px-5 py-4"
                >
                  <span className="flex-1">
                    <span className="block text-title-md font-semibold">{name}</span>
                    <span className="block text-body-lg text-on-surface-variant">{about}</span>
                  </span>
                  <Icon name="open_in_new" size={20} className="shrink-0 text-on-surface-variant" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
