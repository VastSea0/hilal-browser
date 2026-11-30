import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { Icon } from "./Icon";

export function useCopy(): [(text: string) => void, string | null] {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(text);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(null), 1800);
      },
      () => {}
    );
  };
  return [copy, copied];
}

export function CopyButton({ text, label, className = "" }: { text: string; label?: string; className?: string }) {
  const { t } = useI18n();
  const [copy, copied] = useCopy();
  const done = copied === text;
  return (
    <button
      type="button"
      className={`icon-btn icon-btn-s state ${done ? "text-primary" : ""} ${className}`}
      onClick={() => copy(text)}
      aria-label={done ? t.common.copied : (label ?? t.common.copy)}
      title={done ? t.common.copied : (label ?? t.common.copy)}
    >
      <Icon name={done ? "check" : "content_copy"} />
    </button>
  );
}

// A command line with a copy button.
export function Command({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`command ${className}`}>
      <span className="select-none text-primary" aria-hidden="true">
        $
      </span>
      <code>{text}</code>
      <CopyButton text={text} />
    </div>
  );
}
