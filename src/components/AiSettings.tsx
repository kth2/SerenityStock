import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { humanMessage } from "@/lib/messages";
import { useI18n } from "@/lib/i18n";
import {
  AI_PRESETS,
  getKeyForUrl,
  loadAiConfig,
  saveAiConfig,
  testAiConnection,
  type AiConfig,
  type AiProtocol,
} from "@/lib/serenity/ai";

interface AiSettingsProps {
  open: boolean;
  onClose: () => void;
  onSaved: (config: AiConfig | null) => void;
}

type TestState = { status: "idle" | "testing" | "ok" | "error"; message?: string };

const HINT_ZH: Record<string, string> = {
  gemini: "到 aistudio.google.com，点 Get API key，免费领取。",
  openrouter: "到 openrouter.ai/keys 领取，也有免费模型。",
  groq: "到 console.groq.com 免费领取。",
  openai: "到 platform.openai.com 领取，需要付费。",
  ollama: "不需要密钥。启动 Ollama 时要设置 OLLAMA_ORIGINS。",
  custom: "任何兼容 OpenAI 或 Gemini 格式的接口都可以。",
};

export function AiSettings({ open, onClose, onSaved }: AiSettingsProps) {
  const { tx, lang } = useI18n();
  const [presetId, setPresetId] = useState("gemini");
  const [protocol, setProtocol] = useState<AiProtocol>("gemini");
  const [baseUrl, setBaseUrl] = useState(AI_PRESETS[0].baseUrl);
  const [model, setModel] = useState(AI_PRESETS[0].model);
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [test, setTest] = useState<TestState>({ status: "idle" });

  // Hydrate from stored config each time the panel opens.
  useEffect(() => {
    if (!open) return;
    const existing = loadAiConfig();
    if (existing) {
      const matched = AI_PRESETS.find(
        (p) => p.baseUrl === existing.baseUrl && p.protocol === existing.protocol,
      );
      setPresetId(matched?.id ?? "custom");
      setProtocol(existing.protocol);
      setBaseUrl(existing.baseUrl);
      setModel(existing.model);
      setApiKey(existing.apiKey);
    }
    setTest({ status: "idle" });
  }, [open]);

  function applyPreset(id: string) {
    setPresetId(id);
    setTest({ status: "idle" });
    const preset = AI_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setProtocol(preset.protocol);
    if (preset.id === "custom") {
      // Give a blank, obviously-editable form for a fully custom endpoint.
      setBaseUrl("");
      setModel("");
      setApiKey("");
    } else {
      setBaseUrl(preset.baseUrl);
      setModel(preset.model);
      // Recall the key stored for THIS endpoint (keys are per-API-URL).
      setApiKey(getKeyForUrl(preset.baseUrl));
    }
  }

  // Any hand-edit to the URL or model means the config is no longer a preset —
  // reflect that in the highlighted chip so edits visibly register.
  function editUrl(value: string) {
    setBaseUrl(value);
    setPresetId("custom");
    setTest({ status: "idle" });
  }
  function editModel(value: string) {
    setModel(value);
    setPresetId("custom");
    setTest({ status: "idle" });
  }

  // Recall the stored key when a manually-typed URL loses focus.
  function recallKeyForUrl(url: string) {
    const stored = getKeyForUrl(url);
    if (stored) setApiKey(stored);
  }

  const preset = AI_PRESETS.find((p) => p.id === presetId);
  const config: AiConfig = { protocol, baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), model: model.trim() };
  const canSave = Boolean(config.baseUrl && config.model);

  async function runTest() {
    if (!canSave) return;
    setTest({ status: "testing" });
    try {
      await testAiConnection(config);
      setTest({ status: "ok", message: "Connection works." });
    } catch (err) {
      setTest({ status: "error", message: err instanceof Error ? err.message : "Test failed." });
    }
  }

  function handleSave() {
    saveAiConfig(config);
    onSaved(config);
    onClose();
  }

  function handleDisable() {
    saveAiConfig(null);
    setApiKey("");
    onSaved(null);
    onClose();
  }

  if (!open) return null;

  const label = "mb-1.5 block text-sm font-medium";
  const presetName = (p: (typeof AI_PRESETS)[number]) =>
    lang === "zh" ? p.label.replace("(free tier)", "（有免费额度）").replace("(local)", "（本机）").replace("Custom endpoint…", "自定义接口") : p.label;

  return (
    <Sheet title={tx("连接你自己的 AI 模型", "Connect your own AI model")} onClose={onClose}>
      <p className="mb-4 text-[15px] leading-relaxed text-muted-foreground">
        {tx(
          "内置公司不需要 AI。连接后，还能研究名单以外的公司和主题，以及使用“推演”。Gemini 和 Groq 都有免费额度。",
          "Built-in companies need no AI. Connecting one lets you research other names and run What if. Gemini and Groq both have free tiers.",
        )}
      </p>

      <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-muted/50 p-3.5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm leading-relaxed">
          {tx("密钥只保存在这个浏览器里，直接发给你选的服务商。本应用没有服务器，看不到它。", "Your key stays in this browser and goes straight to the provider you choose. This app has no server and never sees it.")}
        </p>
      </div>

      <span className={label}>{tx("选择服务商", "Provider")}</span>
      <div className="mb-2 grid grid-cols-2 gap-2">
        {AI_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => applyPreset(p.id)}
            aria-pressed={presetId === p.id}
            className={`min-h-12 rounded-lg border px-3 py-2 text-left text-sm ${
              presetId === p.id ? "border-primary bg-primary/10" : "border-border text-muted-foreground"
            }`}
          >
            {presetName(p)}
          </button>
        ))}
      </div>
      {preset && <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{lang === "zh" ? (HINT_ZH[preset.id] ?? preset.keyHint) : preset.keyHint}</p>}

      <label htmlFor="ai-key" className={label}>
        {tx("API 密钥", "API key")}
      </label>
      <div className="relative mb-5">
        <Input
          id="ai-key"
          type={showKey ? "text" : "password"}
          value={apiKey}
          onChange={(e) => {
            setApiKey(e.target.value);
            setTest({ status: "idle" });
          }}
          placeholder={presetId === "ollama" ? tx("本机模型可留空", "Leave blank for local models") : tx("粘贴你的密钥", "Paste your key")}
          className="pr-12"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => setShowKey((v) => !v)}
          className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-muted-foreground hover:text-foreground"
          aria-label={showKey ? tx("隐藏密钥", "Hide key") : tx("显示密钥", "Show key")}
        >
          {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <details className="mb-5 rounded-xl border border-border" open={presetId === "custom" || undefined}>
        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-medium">{tx("接口地址与模型", "API address and model")}</summary>
        <div className="space-y-4 px-4 pb-4">
          {presetId === "custom" && (
            <div>
              <span className={label}>{tx("接口格式", "API format")}</span>
              <div className="flex gap-2">
                {(["openai", "gemini"] as AiProtocol[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setProtocol(p)}
                    aria-pressed={protocol === p}
                    className={`min-h-11 flex-1 rounded-lg border px-3 text-sm ${protocol === p ? "border-primary bg-primary/10" : "border-border text-muted-foreground"}`}
                  >
                    {p === "openai" ? tx("兼容 OpenAI", "OpenAI-compatible") : "Gemini"}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <label htmlFor="ai-url" className={label}>{tx("接口地址", "API URL")}</label>
            <Input
              id="ai-url"
              value={baseUrl}
              onChange={(e) => editUrl(e.target.value)}
              onBlur={(e) => recallKeyForUrl(e.target.value)}
              placeholder="https://api.example.com/v1"
              spellCheck={false}
              autoCapitalize="none"
            />
          </div>
          <div>
            <label htmlFor="ai-model" className={label}>{tx("模型名称", "Model")}</label>
            <Input id="ai-model" value={model} onChange={(e) => editModel(e.target.value)} placeholder="gemini-flash-lite-latest" spellCheck={false} autoCapitalize="none" />
          </div>
        </div>
      </details>

      <div role="status" aria-live="polite">
        {test.status !== "idle" && (
          <p
            className={`mb-4 flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm leading-relaxed ${
              test.status === "ok" ? "bg-bullish/10 text-bullish" : test.status === "error" ? "bg-bearish/10 text-bearish" : "bg-muted/50"
            }`}
          >
            {test.status === "testing" && <Loader2 className="mt-1 h-4 w-4 shrink-0 animate-spin" />}
            {test.status === "testing" ? tx("正在测试…", "Testing…") : test.status === "ok" ? tx("连接成功。", "Connection works.") : humanMessage(test.message ?? "", lang)}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-12" onClick={runTest} disabled={!canSave || test.status === "testing"}>
          {tx("测试连接", "Test")}
        </Button>
        <Button className="h-12" onClick={handleSave} disabled={!canSave}>
          {tx("保存并启用", "Save and turn on")}
        </Button>
      </div>
      {loadAiConfig() && (
        <Button variant="ghost" className="mt-2 h-11 w-full text-muted-foreground" onClick={handleDisable}>
          {tx("关闭 AI", "Turn off AI")}
        </Button>
      )}

      <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
        {tx("AI 的回答来自它训练时的知识，没有联网查证，因此都会标注，请自行核实。", "AI answers come from training knowledge without live sources, so they are always labelled. Verify them yourself.")}
      </p>
    </Sheet>
  );
}
