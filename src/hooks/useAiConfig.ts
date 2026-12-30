import { useEffect, useState } from "react";
import { loadAiConfig, type AiConfig } from "@/lib/serenity/ai";

const EVENT = "serenity:ai-config";

/** Tell every mounted view that the AI settings changed. */
export function announceAiConfig() {
  window.dispatchEvent(new Event(EVENT));
}

/** The saved AI settings, kept in step across tabs of the app and browser. */
export function useAiConfig(): AiConfig | null {
  const [config, setConfig] = useState<AiConfig | null>(() => loadAiConfig());
  useEffect(() => {
    const sync = () => setConfig(loadAiConfig());
    const events = [EVENT, "focus", "storage"];
    events.forEach((e) => window.addEventListener(e, sync));
    return () => events.forEach((e) => window.removeEventListener(e, sync));
  }, []);
  return config;
}
