import { Languages, Settings2, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAiConfig } from "@/hooks/useAiConfig";
import { aiConfigured } from "@/lib/serenity/ai";
import { useI18n } from "@/lib/i18n";

export function Header({ offline, onOpenAi }: { offline: boolean; onOpenAi: () => void }) {
  const { t, tx, lang, toggle } = useI18n();
  const aiOn = aiConfigured(useAiConfig());
  const btn =
    "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted/60 hover:text-foreground";
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 py-1.5 pl-4 pr-2">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold leading-tight">Serenity Stock</h1>
          <p className="truncate text-[13px] text-muted-foreground">{t("app.subtitle")}</p>
        </div>
        <div className="flex shrink-0 items-center">
          {offline && (
            <Badge variant="warning" className="gap-1">
              <WifiOff className="h-3 w-3" /> {t("badge.offline")}
            </Badge>
          )}
          <button onClick={onOpenAi} className={btn} aria-label={aiOn ? tx("AI 设置，已连接", "AI settings, connected") : tx("AI 设置，未连接", "AI settings, not connected")}>
            <Settings2 className="h-4 w-4" />
            AI
            <span className={`h-2 w-2 rounded-full ${aiOn ? "bg-bullish" : "border border-muted-foreground"}`} />
          </button>
          <button onClick={toggle} className={btn} aria-label={lang === "en" ? "切换到中文" : "Switch to English"}>
            <Languages className="h-4 w-4" />
            {t("lang.toggle")}
          </button>
        </div>
      </div>
    </header>
  );
}
