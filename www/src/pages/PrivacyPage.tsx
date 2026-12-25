import { useI18n } from "../i18n";
import en from "../privacy/en.html?raw";
import tr from "../privacy/tr.html?raw";

// privacy.html has the same text for readers without scripts.
const POLICY = { en, tr };

export default function PrivacyPage() {
  const { lang } = useI18n();
  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      <article className="policy" dangerouslySetInnerHTML={{ __html: POLICY[lang] }} />
    </div>
  );
}
