import process from "node:process";
import { OpenAICompatibleProvider } from "./providers/openai-compatible.js";
import type { LlmProvider } from "./types.js";

export interface PoolEnv {
  GROQ_API_KEY?: string;
  CEREBRAS_API_KEY?: string;
  GEMINI_API_KEY?: string;
  GEMINI_API_KEY_2?: string;
  OPENROUTER_API_KEY?: string;
  GITHUB_TOKEN?: string;
  TOGETHER_API_KEY?: string;
  MISTRAL_API_KEY?: string;
  HYPERBOLIC_API_KEY?: string;
  ALLOW_PAID_GEMINI?: string;
  YAD_PAID_API_KEY?: string;
  YAD_PAID_BASE_URL?: string;
  YAD_PAID_MODEL?: string;
  YAD_PAID_PRIMARY?: string;
  YAD_PRIMARY_PROVIDER?: string;
  YAD_CUSTOM_API_KEY?: string;
  YAD_CUSTOM_BASE_URL?: string;
  YAD_CUSTOM_MODEL?: string;
  OLLAMA_BASE_URL?: string;
  OLLAMA_MODEL?: string;
  OLLAMA_API_KEY?: string;
  OLLAMA_JUDGE_MODEL?: string;
  GROQ_MODEL?: string;
  CEREBRAS_MODEL?: string;
  GEMINI_MODEL?: string;
  OPENROUTER_MODEL?: string;
  GITHUB_MODELS_MODEL?: string;
  GITHUB_MODELS_URL?: string;
  TOGETHER_MODEL?: string;
  MISTRAL_MODEL?: string;
  HYPERBOLIC_MODEL?: string;
  [key: string]: string | undefined;
}

/**
 * Bouwt de geordende provider-pool uit de omgeving. Eén eerlijk account per
 * provider (geen account-farming). Tier 0 = gratis-cloud, 1 = betaald-waar-het-telt,
 * 2 = Ollama als bodemloze lokale terugval. Ollama zit er altijd in als bodem.
 */
/**
 * Staat de harde lokale stand aan? Los gezet zodat elke plek die iets naar buiten stuurt
 * dezelfde vraag kan stellen, en de belofte niet op één plek wél en elders niet geldt.
 */
export function staatOpAlleenLokaal(env: PoolEnv = process.env as PoolEnv): boolean {
  const v = String((env as Record<string, string | undefined>)["YAD_LOKAAL"] ?? "").toLowerCase();
  return v === "1" || v === "aan";
}

/** Draait dit adres op deze computer zelf? */
export function isLokaleUrl(url: string): boolean {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]" || h.endsWith(".localhost");
  } catch {
    return false;
  }
}

/**
 * Het adres van Ollama zoals de chat-aanroep het nodig heeft. De meeste handleidingen, ook
 * onze eigen README, noemen OLLAMA_BASE_URL zonder /v1, terwijl de chat daar wel onder hangt:
 * zonder /v1 gaf elke opdracht een 404. Staat er al een versiestuk in het pad (/v1,
 * /v1beta/openai), dan blijft het adres zoals het is.
 */
export function ollamaBaseUrl(env: PoolEnv): string {
  const basis = (env.OLLAMA_BASE_URL ?? "http://localhost:11434").trim().replace(/\/+$/, "");
  const pad = basis.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, "");
  return /(^|\/)v\d+[a-z0-9]*(\/|$)/i.test(pad) ? basis : `${basis}/v1`;
}

export function buildPool(env: PoolEnv = process.env as PoolEnv): LlmProvider[] {
  const providers: LlmProvider[] = [];

  /**
   * LOKALE STAND: niets van de pagina verlaat deze machine.
   *
   * WAAROM DIT EEN HARDE STAND IS EN GEEN VOORKEUR:
   * Er bestond al een manier om een provider vooraan te zetten (YAD_PRIMARY_PROVIDER),
   * en je zou denken dat "ollama eerst" genoeg is. Dat is het niet. De cloudproviders
   * blijven dan in de pool staan als terugval, en zodra het lokale model traag is of
   * even niet antwoordt, schuift hij door en gaat de paginatekst alsnog naar buiten.
   * De gebruiker merkt daar niets van.
   *
   * Een privacybelofte die stilletjes kan breken is erger dan geen belofte, want er
   * wordt wél op vertrouwd. Daarom sluit deze stand alle andere providers UIT in plaats
   * van ze naar achteren te schuiven: dan is er niets om naar door te schuiven en kan de
   * belofte niet stil sneuvelen. Lukt het lokaal niet, dan faalt de taak zichtbaar, en
   * dat is precies wat je wilt weten.
   *
   * Wat er anders wél naar het model gaat, en waarom dit dus uitmaakt: de volledige URL,
   * 1500 tekens paginatekst, de opdracht van de gebruiker, en soms een schermafbeelding.
   */
  const alleenLokaal = staatOpAlleenLokaal(env);
  if (alleenLokaal) {
    const basis = ollamaBaseUrl(env);
    // Deze stand sloot wél elke cloudprovider uit, maar keek niet naar WAAR Ollama draait.
    // Op deze machine wees OLLAMA_BASE_URL naar een eigen server in Frankfurt, over gewoon
    // http. De stand die belooft dat er niets weggaat, stuurde dan dus alsnog de volledige
    // paginatekst onversleuteld het internet op. Precies de stille breuk waar de tekst
    // hierboven tegen waarschuwt, alleen een verdieping lager. Daarom nu hard weigeren in
    // plaats van doorgaan: een kapotte belofte is erger dan een taak die zichtbaar faalt.
    if (!isLokaleUrl(basis)) {
      throw new Error(
        `YAD_LOKAAL staat aan, maar OLLAMA_BASE_URL wijst naar ${basis}. Dat is geen adres op ` +
          `deze computer, dus de paginatekst zou alsnog naar buiten gaan. Zet OLLAMA_BASE_URL op ` +
          `http://localhost:11434/v1, of zet YAD_LOKAAL uit als je bewust een eigen server gebruikt.`,
      );
    }
    return [
      new OpenAICompatibleProvider({
        name: "ollama",
        baseUrl: basis,
        // Standaard bewust een KLEIN model. De benchmark bij buildExternalOllamaPool
        // hieronder is gemeten op een i7-6700 met 32 GB: 7b deed daar 13-27 seconden per
        // stap. Op een gewone laptop met 8 GB past een 7b niet eens naast de browser,
        // dus daar is een 3b het startpunt. Wie meer geheugen heeft zet OLLAMA_MODEL zelf hoger.
        model: env.OLLAMA_MODEL ?? "qwen2.5:3b",
        apiKey: env.OLLAMA_API_KEY,
        tier: 0,
        // Ruim: lokaal draaien is traag, en een time-out die te krap staat zou de stand
        // onbruikbaar maken om de verkeerde reden.
        timeoutMs: 300_000,
      }),
    ];
  }

  // Welke provider is door de gebruiker als 'sterkste, altijd eerst' gemarkeerd?
  // Die krijgt tier -1 (vóór de gratis pool). Backward-compat: YAD_PAID_PRIMARY.
  const paidPrimary = (env.YAD_PAID_PRIMARY ?? "").toLowerCase() === "true";
  const primaryName = env.YAD_PRIMARY_PROVIDER || (paidPrimary ? "paid" : "");
  const tierFor = (name: string, base: number): number =>
    primaryName && name === primaryName ? -1 : base;

  // Gratis-cloud-providers (Gemini/Groq/Cerebras/OpenRouter/GitHub Models/Together/
  // Mistral/Hyperbolic) — zie buildFreeCloudProviders() hieronder, gedeeld met buildCheapPool().
  providers.push(...buildFreeCloudProviders(env, tierFor));

  // Eigen / andere provider: elke OpenAI-compatibele API (door de gebruiker
  // ingevoerd). Alleen http/https als doel (geen file:/localhost-only-eis, want
  // het kan een eigen LAN-endpoint zijn). Halal/veilig: dit is de eigen sleutel
  // van de gebruiker op de eigen machine (BYOK).
  if (env.YAD_CUSTOM_API_KEY && env.YAD_CUSTOM_BASE_URL && /^https?:\/\//i.test(env.YAD_CUSTOM_BASE_URL)) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "custom",
        baseUrl: env.YAD_CUSTOM_BASE_URL,
        apiKey: env.YAD_CUSTOM_API_KEY,
        model: env.YAD_CUSTOM_MODEL ?? "gpt-4o-mini",
        tier: tierFor("custom", 0),
      }),
    );
  }
  if (env.YAD_PAID_API_KEY) {
    // Primair (tier -1) als de gebruiker 'altijd eerst' koos: beste kwaliteit op
    // lastige sites, je betaalt per stap. Anders tier 1: vangnet, alleen als de
    // gratis pool faalt (goedkoopst).
    providers.push(
      new OpenAICompatibleProvider({
        name: "paid",
        baseUrl: env.YAD_PAID_BASE_URL ?? "https://openrouter.ai/api/v1",
        apiKey: env.YAD_PAID_API_KEY,
        model: env.YAD_PAID_MODEL ?? "anthropic/claude-3.5-sonnet",
        tier: tierFor("paid", 1),
      }),
    );
  }

  // Ollama als bodem (alleen nuttig als lokaal geinstalleerd, maar nooit "op").
  providers.push(
    new OpenAICompatibleProvider({
      name: "ollama",
      baseUrl: ollamaBaseUrl(env),
      model: env.OLLAMA_MODEL ?? "qwen2.5:7b-instruct",
      apiKey: env.OLLAMA_API_KEY,
      tier: 2,
    }),
  );

  return providers;
}

/**
 * Bouwt de gratis-cloud-providers zelf (Gemini/Groq/Cerebras/OpenRouter/GitHub Models/
 * Together/Mistral/Hyperbolic), los van buildPool() en buildCheapPool() zodat beide
 * dezelfde onderliggende lijst gebruiken — geen dubbele providerdefinities die uit
 * elkaar kunnen groeien. tierFor wordt meegegeven zodat de aanroeper zijn eigen
 * primary-voorkeur (of geen voorkeur, voor de cheap-pool) kan toepassen.
 */
function buildFreeCloudProviders(
  env: PoolEnv,
  tierFor: (name: string, base: number) => number,
): LlmProvider[] {
  const providers: LlmProvider[] = [];

  // Gemini staat EERST in de pool (laagste insertie-index binnen tier 0) zodat
  // KEY_3 → KEY_4 → KEY_1 → KEY_2 worden geprobeerd vóór Groq/Cerebras.
  // Halal-discipline: KEY + KEY_2 zijn gratis (AI Studio); KEY_3..9 zijn uit een
  // betaald GCP-project en doen mee als ALLOW_PAID_GEMINI=true (settingsToEnv
  // zet dat automatisch als de gebruiker ze inschakelt in het paneel).
  const geminiModel = env.GEMINI_MODEL ?? "gemini-3.6-flash";
  const geminiKeys: Array<{ key: string; name: string }> = [];
  if ((env.ALLOW_PAID_GEMINI ?? "").toLowerCase() === "true") {
    // Betaalde sleutels gaan EERST (de gebruiker koos ze bewust als primair)
    for (let i = 3; i <= 9; i++) {
      const k = env[`GEMINI_API_KEY_${i}`];
      if (k) geminiKeys.push({ key: k, name: `gemini${i}` });
    }
  }
  if (env.GEMINI_API_KEY) geminiKeys.push({ key: env.GEMINI_API_KEY, name: "gemini" });
  if (env.GEMINI_API_KEY_2) geminiKeys.push({ key: env.GEMINI_API_KEY_2, name: "gemini2" });
  for (const g of geminiKeys) {
    providers.push(
      new OpenAICompatibleProvider({
        name: g.name,
        baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
        apiKey: g.key,
        model: geminiModel,
        tier: tierFor(g.name, 0),
      }),
    );
  }

  if (env.GROQ_API_KEY) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "groq",
        baseUrl: "https://api.groq.com/openai/v1",
        apiKey: env.GROQ_API_KEY,
        model: env.GROQ_MODEL ?? "openai/gpt-oss-120b",
        tier: tierFor("groq", 0),
      }),
    );
  }
  if (env.CEREBRAS_API_KEY) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "cerebras",
        baseUrl: "https://api.cerebras.ai/v1",
        apiKey: env.CEREBRAS_API_KEY,
        model: env.CEREBRAS_MODEL ?? "gpt-oss-120b",
        tier: tierFor("cerebras", 0),
      }),
    );
  }
  if (env.OPENROUTER_API_KEY) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "openrouter",
        baseUrl: "https://openrouter.ai/api/v1",
        apiKey: env.OPENROUTER_API_KEY,
        model: env.OPENROUTER_MODEL ?? "minimax/minimax-m3:free",
        tier: tierFor("openrouter", 0),
      }),
    );
  }
  // GitHub Models: aparte gratis pool voor GitHub-gebruikers (OpenAI-compatibel,
  // auth met GITHUB_TOKEN). Geeft extra ademruimte als de andere tier-0 vol zitten.
  if (env.GITHUB_TOKEN) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "github-models",
        baseUrl: (env.GITHUB_MODELS_URL ?? "https://models.github.ai/inference").replace(/\/+$/, ""),
        apiKey: env.GITHUB_TOKEN,
        model: env.GITHUB_MODELS_MODEL ?? "openai/gpt-4o-mini",
        tier: tierFor("github-models", 0),
      }),
    );
  }
  if (env.TOGETHER_API_KEY) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "together",
        baseUrl: "https://api.together.xyz/v1",
        apiKey: env.TOGETHER_API_KEY,
        model: env.TOGETHER_MODEL ?? "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo",
        tier: tierFor("together", 0),
      }),
    );
  }
  if (env.MISTRAL_API_KEY) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "mistral",
        baseUrl: "https://api.mistral.ai/v1",
        apiKey: env.MISTRAL_API_KEY,
        model: env.MISTRAL_MODEL ?? "open-mistral-nemo",
        tier: tierFor("mistral", 0),
      }),
    );
  }
  if (env.HYPERBOLIC_API_KEY) {
    providers.push(
      new OpenAICompatibleProvider({
        name: "hyperbolic",
        baseUrl: "https://api.hyperbolic.xyz/v1",
        apiKey: env.HYPERBOLIC_API_KEY,
        model: env.HYPERBOLIC_MODEL ?? "meta-llama/Llama-3.3-70B-Instruct",
        tier: tierFor("hyperbolic", 0),
      }),
    );
  }

  return providers;
}

/**
 * Cheap-pool voor Judge-verificatie en predicaat-generatie: dat werk hoort niet mee te
 * concurreren met het echte plan-werk om dezelfde gratis cloud-quota's. Klein lokaal
 * model eerst (kost geen cloud-quota), dan dezelfde gratis-cloud-providers als de
 * hoofd-pool (uniform op tier 0, geen primary-voorkeur hier), dan het grotere lokale
 * model als laatste bodem. In lokale stand (YAD_LOKAAL) gewoon dezelfde ene provider
 * als buildPool(), er is dan toch maar één plek waar iets naartoe mag.
 */
export function buildCheapPool(env: PoolEnv = process.env as PoolEnv): LlmProvider[] {
  if (staatOpAlleenLokaal(env)) return buildPool(env);

  const providers: LlmProvider[] = [
    // Klein, snel lokaal model EERST: kost geen enkele gratis cloud-quota.
    new OpenAICompatibleProvider({
      name: "ollama-cheap",
      baseUrl: ollamaBaseUrl(env),
      model: env.OLLAMA_JUDGE_MODEL ?? "qwen2.5:3b-instruct",
      apiKey: env.OLLAMA_API_KEY,
      tier: -1,
      // Ruimer dan een normale cheap-call zou moeten kosten (klein model, kort antwoord),
      // maar lokaal draaien op CPU blijft onvoorspelbaar traag onder belasting.
      timeoutMs: 90_000,
    }),
  ];

  // Cloud-tiers als vangnet, uniform op tier 0 (geen primary-voorkeur hier).
  providers.push(...buildFreeCloudProviders(env, () => 0));

  // Laatste bodem: hetzelfde grotere lokale model als de hoofd-pool, voor het geval zowel
  // het kleine cheap-model als alle cloud-tiers falen. Nooit "op".
  providers.push(
    new OpenAICompatibleProvider({
      name: "ollama",
      baseUrl: ollamaBaseUrl(env),
      model: env.OLLAMA_MODEL ?? "qwen2.5:7b-instruct",
      apiKey: env.OLLAMA_API_KEY,
      tier: 2,
    }),
  );

  return providers;
}

/**
 * Losse, Ollama-ONLY pool voor extern/klant-verkeer (YAD_EXTERNAL_MODE). Bewust
 * gescheiden van buildPool(): externe opdrachten mogen NOOIT de eigen gratis/betaalde
 * sleutels van de koning aanspreken (Groq/Gemini/etc. blijven privé). Gebruikt een
 * eigen model-env (YAD_EXTERNAL_OLLAMA_MODEL) zodat de koning's eigen OLLAMA_MODEL
 * (bodem-terugval, kan een zwaarder model zijn) hier niet door wordt beïnvloed.
 * Benchmark 2026-07-19 op i7-6700/32GB CPU-only: qwen2.5:32b ~85-105s/stap (te traag
 * voor interactieve runs), qwen2.5:7b ~13-27s/stap (bruikbaar) — vandaar de 7b-default.
 * Geeft een LEGE array terug als Ollama niet geconfigureerd is (geen stille fallback).
 */
export function buildExternalOllamaPool(env: PoolEnv = process.env as PoolEnv): LlmProvider[] {
  if (!env.OLLAMA_BASE_URL) return [];
  return [
    new OpenAICompatibleProvider({
      name: "ollama-external",
      baseUrl: ollamaBaseUrl(env),
      model: env["YAD_EXTERNAL_OLLAMA_MODEL"] ?? "qwen2.5:7b",
      apiKey: env.OLLAMA_API_KEY,
      tier: 0,
      timeoutMs: 300_000,
    }),
  ];
}
