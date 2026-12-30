import { useCallback, useEffect, useState } from "react";
import { BrainCircuit, GraduationCap, Microscope, Sun, Table2 } from "lucide-react";
import { AiSettings } from "@/components/AiSettings";
import { AnalyzeTab } from "@/components/AnalyzeTab";
import { Header } from "@/components/Header";
import { LearnTab } from "@/components/LearnTab";
import { MarketMindTab } from "@/components/MarketMindTab";
import { CompaniesTab } from "@/components/TickerTable";
import { TodayTab } from "@/components/TodayTab";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FilingsContext } from "@/lib/filingsContext";
import { announceAiConfig } from "@/hooks/useAiConfig";
import { useData } from "@/hooks/useData";
import { useI18n } from "@/lib/i18n";

const TABS = [
  { id: "today", key: "tab.dashboard", icon: Sun },
  { id: "analyze", key: "tab.analyze", icon: Microscope },
  { id: "tickers", key: "tab.tickers", icon: Table2 },
  { id: "whatif", key: "tab.marketmind", icon: BrainCircuit },
  { id: "learn", key: "tab.skill", icon: GraduationCap },
] as const;
type TabId = (typeof TABS)[number]["id"];

const tabFromHash = (): TabId => TABS.find((t) => `#${t.id}` === window.location.hash)?.id ?? "today";

export default function App() {
  const { data, analyses, quotes, filings, loading, error, offline, refreshing, refresh } = useData();
  const { t, tx } = useI18n();
  const [tab, setTabState] = useState<TabId>(tabFromHash);
  const [ticker, setTicker] = useState<string | null>(null);
  const [request, setRequest] = useState<{ query: string; n: number } | null>(null);
  const [companiesView, setCompaniesView] = useState<"talk" | "notes" | "dates">("talk");
  const [aiOpen, setAiOpen] = useState(false);

  // The tab lives in the address, so Back works and a tab can be bookmarked.
  useEffect(() => {
    const sync = () => setTabState(tabFromHash());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const setTab = useCallback((id: string) => {
    if (`#${id}` !== window.location.hash) window.location.hash = id;
    setTabState(id as TabId);
    window.scrollTo({ top: 0 });
  }, []);

  const analyze = useCallback(
    (query: string) => {
      setRequest((r) => ({ query, n: (r?.n ?? 0) + 1 }));
      setTab("analyze");
    },
    [setTab],
  );
  const openCompanies = useCallback(
    (view: "notes" | "dates") => {
      setTicker(null);
      setCompaniesView(view);
      setTab("tickers");
    },
    [setTab],
  );
  const openTicker = useCallback(
    (id: string) => {
      setCompaniesView("talk");
      setTicker(id);
      setTab("tickers");
    },
    [setTab],
  );
  const openAi = useCallback(() => setAiOpen(true), []);

  const missing = loading ? (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-28" />
      <Skeleton className="h-64" />
    </div>
  ) : (
    <div className="rounded-xl border border-bearish/40 bg-bearish/10 p-6 text-center">
      <p className="font-medium">{t("data.unavailable")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("data.unavailableNote")}</p>
      <Button variant="outline" className="mt-4 h-11" onClick={() => refresh()} disabled={refreshing} title={error ?? undefined}>
        {tx("再试一次", "Try again")}
      </Button>
    </div>
  );

  return (
    <FilingsContext.Provider value={filings}>
    <div className="flex min-h-[100dvh] flex-col">
      <Header offline={offline} onOpenAi={openAi} />

      <Tabs value={tab} onValueChange={setTab} className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-5 sm:pb-12">
        <TabsList
          aria-label={tx("主要页面", "Main sections")}
          className="fixed inset-x-0 bottom-0 z-30 grid h-auto grid-cols-5 gap-0 rounded-none border-t border-border bg-card px-1 pb-[env(safe-area-inset-bottom)] pt-1 sm:static sm:mb-6 sm:flex sm:justify-start sm:gap-1 sm:rounded-lg sm:border-0 sm:bg-muted/60 sm:p-1"
        >
          {TABS.map(({ id, key, icon: Icon }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="min-h-[52px] min-w-0 flex-col gap-1 px-0.5 py-1 text-xs sm:min-h-9 sm:flex-row sm:gap-1.5 sm:px-3 sm:text-sm"
            >
              <Icon className="h-5 w-5 shrink-0 sm:h-4 sm:w-4" />
              <span className="max-w-full truncate sm:hidden">{t(`${key}.short`)}</span>
              <span className="hidden sm:inline">{t(key)}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {data?.isSample && (
          <p className="mb-4 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm leading-relaxed">{t("banner.sample")}</p>
        )}

        <TabsContent value="today">
          {data ? (
            <TodayTab
              data={data}
              refresh={refresh}
              refreshing={refreshing}
              onAnalyze={analyze}
              onTicker={openTicker}
              onLearn={() => setTab("learn")}
              onCompanies={openCompanies}
              onWhatIf={() => setTab("whatif")}
            />
          ) : (
            missing
          )}
        </TabsContent>

        {/* These two can be mid-run, so leaving the tab must not discard them. */}
        <TabsContent value="analyze" keepMounted>
          <AnalyzeTab data={data} analyses={analyses} quotes={quotes} request={request} onOpenAiSettings={openAi} />
        </TabsContent>
        <TabsContent value="whatif" keepMounted>
          <MarketMindTab data={data} quotes={quotes} onOpenAiSettings={openAi} />
        </TabsContent>

        <TabsContent value="tickers">
          {data ? (
            <CompaniesTab data={data} quotes={quotes} selected={ticker} onSelect={setTicker} onAnalyze={analyze} initialView={companiesView} />
          ) : (
            missing
          )}
        </TabsContent>

        <TabsContent value="learn">
          <LearnTab onAnalyze={analyze} />
        </TabsContent>
      </Tabs>

      <AiSettings open={aiOpen} onClose={() => setAiOpen(false)} onSaved={announceAiConfig} />
    </div>
    </FilingsContext.Provider>
  );
}
