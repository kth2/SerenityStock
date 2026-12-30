import { useState } from "react";
import { createPortal } from "react-dom";
import { Sheet } from "@/components/ui/sheet";
import { TERM_BY_ID, type GlossaryTerm } from "@/lib/learn/glossary";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function TermBody({ term }: { term: GlossaryTerm }) {
  const { lang, tx } = useI18n();
  return (
    <div className="space-y-3 text-[15px] leading-relaxed">
      <p>{term.def[lang]}</p>
      <p className="rounded-lg bg-muted/50 px-3 py-2.5 text-foreground/90">
        <span className="block text-xs font-medium text-accent">{tx("读公司时怎么用", "How it helps you read a company")}</span>
        {term.why[lang]}
      </p>
    </div>
  );
}

/** A word you can tap to have explained, without leaving the page. */
export function Term({ id, children, className }: { id: string; children?: React.ReactNode; className?: string }) {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const term = TERM_BY_ID[id];
  if (!term) return <>{children}</>;
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={cn(
          "inline rounded-sm text-left underline decoration-accent/70 decoration-dotted underline-offset-4 hover:decoration-accent",
          className,
        )}
      >
        {children ?? term.name[lang]}
      </button>
      {open &&
        createPortal(
          <Sheet title={term.name[lang]} onClose={() => setOpen(false)}>
            <TermBody term={term} />
          </Sheet>,
          document.body,
        )}
    </>
  );
}
