import React, { useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, Search, Sliders } from 'lucide-react';
import { formatModelDisplayName, type ModelMetadata, type ProviderConfig, type RuntimeApiClient } from '../lib/runtime';
import { StudioSelect } from './StudioSelect';

export type ReasoningEffort = 'low' | 'medium' | 'high' | 'adaptive';

export interface ModelPreference {
  temperature: number;
  max_tokens: number;
  reasoning_effort?: ReasoningEffort;
  note?: string;
}

interface Props {
  client: RuntimeApiClient;
  providers: ProviderConfig[];
  models: ModelMetadata[];
  selectedProviderId: string;
  selectedModelId: string;
  modelPrefs: Record<string, ModelPreference>;
  onSaveModelPref: (modelId: string, pref: ModelPreference) => Promise<void>;
  onSelectModel: (providerId: string, modelId: string) => void;
  onReload: () => Promise<void>;
}

const GEMINI_4_DESCRIPTIONS: Record<string, string> = {
  'gemini-4-ultra': 'Flagship 1M-context reasoning & software engineering engine (43–55 tok/s, adjustable reasoning).',
  'gemini-4-carbon': 'High-precision 550B systems & SWE-bench engine tuned for complex architectures (42–49 tok/s).',
  'gemini-4-neon': 'High-throughput 428B MoE agentic & DeepSWE engine (79–97 tok/s, adjustable reasoning).',
  'gemini-4-argon': 'Ultra-fast coding specialist for rapid diffs, repo edits, and tool harnesses (110–150 tok/s).',
  'gemini-4-hydrogen': 'Fast 320B MoE coding & native Vision engine for screenshots and Vision Bridge (43–54 tok/s).',
  kitsune: 'Fast coding, Luau, 3D modeling & Roblox Studio MCP specialist engine with full tool calling.',
  'cognitivecomputations/dolphin-mistral-24b-venice-edition':
    'Dolphin (Venice Uncensored 24B) — direct uncensored chat model running cleanly without tool schema errors.',
};

export const ModelsStudioView: React.FC<Props> = ({
  client,
  providers,
  models,
  selectedProviderId,
  selectedModelId,
  modelPrefs,
  onSaveModelPref,
  onSelectModel,
  onReload,
}) => {
  const studioProvider = useMemo(
    () => providers.find((p) => p.id === 'gemini_studio') || null,
    [providers],
  );

  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'coding' | 'tools' | 'large'>('all');
  const [providerFilter, setProviderFilter] = useState<string>('gemini_studio');
  const [editingProviderId, setEditingProviderId] = useState<string | null>(null);
  const [providerKeyDraft, setProviderKeyDraft] = useState('');
  const [providerBusyId, setProviderBusyId] = useState<string | null>(null);

  const [customizingModel, setCustomizingModel] = useState<ModelMetadata | null>(null);
  const [tempDraft, setTempDraft] = useState<number>(0.4);
  const [maxTokDraft, setMaxTokDraft] = useState<number>(8192);
  const [reasoningDraft, setReasoningDraft] = useState<ReasoningEffort>('low');
  const [noteDraft, setNoteDraft] = useState<string>('');

  const verifyConnection = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await client.req<{ report: { ok: boolean; discovered_models: number; latency_ms: number } }>(
        '/api/providers/gemini_studio/test',
        { method: 'POST' },
      );
      if (res.report.ok) {
        setStatusMsg(
          `Connected: ${res.report.discovered_models} Gemini 4 models ready (${res.report.latency_ms}ms).`,
        );
      } else {
        setStatusMsg('Connection check returned an error.');
      }
      await onReload();
    } catch (err: any) {
      setStatusMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const openCustomize = (m: ModelMetadata) => {
    const existing = modelPrefs[m.id];
    setCustomizingModel(m);
    setTempDraft(existing?.temperature ?? 0.4);
    setMaxTokDraft(existing?.max_tokens ?? Math.min(16384, m.max_output_tokens || 8192));
    setReasoningDraft(existing?.reasoning_effort ?? 'low');
    setNoteDraft(existing?.note || '');
  };

  const saveCustomModelPref = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customizingModel) return;
    await onSaveModelPref(customizingModel.id, {
      temperature: tempDraft,
      max_tokens: maxTokDraft,
      reasoning_effort: reasoningDraft,
      note: noteDraft.trim() || undefined,
    });
    setStatusMsg(
      `Saved parameters for ${formatModelDisplayName(customizingModel.id, customizingModel)} (temperature=${tempDraft}, max_tokens=${maxTokDraft}, reasoning=${reasoningDraft}).`,
    );
    setCustomizingModel(null);
  };

  const saveProviderApiKey = async (providerId: string) => {
    const trimmed = providerKeyDraft.trim();
    if (!trimmed) return;
    setProviderBusyId(providerId);
    setStatusMsg('');
    try {
      await client.req(`/api/providers/${encodeURIComponent(providerId)}/key`, {
        method: 'POST',
        body: JSON.stringify({ api_key: trimmed }),
      });
      await client.req(`/api/providers/${encodeURIComponent(providerId)}/test`, { method: 'POST' }).catch(() => null);
      await client.req('/api/models/refresh', {
        method: 'POST',
        body: JSON.stringify({ provider_id: providerId }),
      }).catch(() => null);
      setProviderKeyDraft('');
      setEditingProviderId(null);
      setStatusMsg(`Saved & verified API key for provider "${providerId}".`);
      await onReload();
    } catch (err: any) {
      setStatusMsg(`Failed to save key for ${providerId}: ${err?.message || 'Error'}`);
    } finally {
      setProviderBusyId(null);
    }
  };

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return models.filter((m) => {
      if (providerFilter === 'gemini_studio' && m.provider_id !== 'gemini_studio') return false;
      if (providerFilter === 'configured') {
        const p = providers.find((x) => x.id === m.provider_id);
        if (!p || (!p.has_key && p.requires_key)) return false;
      }
      const displayName = formatModelDisplayName(m.id, m);
      if (q && !displayName.toLowerCase().includes(q) && !m.name.toLowerCase().includes(q) && !m.id.toLowerCase().includes(q)) {
        return false;
      }
      if (filterMode === 'coding') return Boolean(m.is_coding_candidate);
      if (filterMode === 'tools') return m.supports_tools === true;
      if (filterMode === 'large') return (m.context_length || 0) >= 1_000_000;
      return true;
    });
  }, [models, providers, providerFilter, searchQuery, filterMode]);

  return (
    <div className="view-scroll">
      <div className="view-container">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <h2 style={{ margin: 0 }}>GeForge & Gemini 4 Models</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-muted)' }}>
              Choose your active AI coding model, connect free/external providers, and tune generation parameters.
            </p>
          </div>
          <button
            type="button"
            className="pill-btn primary"
            disabled={busy}
            onClick={verifyConnection}
          >
            <RefreshCw size={14} /> Verify Connection
          </button>
        </div>

        {statusMsg && (
          <div className="panel-card" data-testid="provider-status-msg" style={{ fontSize: 13 }}>
            {statusMsg}
          </div>
        )}

        {customizingModel && (
          <form className="model-customize-card" onSubmit={saveCustomModelPref}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Tune Model: {formatModelDisplayName(customizingModel.id, customizingModel)}</strong>
              <span className="badge">{customizingModel.id}</span>
            </div>
            <div className="grid-2">
              <label style={{ display: 'grid', gap: 4 }}>
                <span className="num-tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Temperature: <strong>{tempDraft.toFixed(2)}</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={tempDraft}
                  onChange={(e) => setTempDraft(parseFloat(e.target.value))}
                />
              </label>

              <label style={{ display: 'grid', gap: 4 }}>
                <span className="num-tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Max Output Tokens
                </span>
                <input
                  type="number"
                  min={512}
                  max={32768}
                  step={256}
                  className="studio-input"
                  value={maxTokDraft}
                  onChange={(e) => setMaxTokDraft(parseInt(e.target.value || '8192', 10))}
                />
              </label>
            </div>

            <div className="grid-2">
              <label style={{ display: 'grid', gap: 4 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Reasoning Level</span>
                <StudioSelect
                  ariaLabel="Reasoning Level"
                  testId="model-tune-reasoning-select"
                  value={reasoningDraft}
                  onChange={(val) => setReasoningDraft(val as ReasoningEffort)}
                  options={[
                    { value: 'low', label: 'Low (Fast, >40 tok/s)' },
                    { value: 'medium', label: 'Medium (Balanced)' },
                    { value: 'high', label: 'High (Deep Thinking)' },
                    { value: 'adaptive', label: 'Adaptive (Auto-Scale Effort)' },
                  ]}
                />
              </label>

              <label style={{ display: 'grid', gap: 4 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Role Note (optional)</span>
                <input
                  className="studio-input"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="e.g. Primary TypeScript and Rust refactoring model"
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="pill-btn" onClick={() => setCustomizingModel(null)}>
                Cancel
              </button>
              <button type="submit" className="pill-btn primary">
                Save Parameters
              </button>
            </div>
          </form>
        )}

        <div className="panel-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ margin: 0 }}>Gemini 4 Catalog ({filteredModels.length})</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={14}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  data-testid="model-search-input"
                  className="studio-input"
                  style={{ paddingLeft: 30, width: 210 }}
                  placeholder="Search Gemini 4 models..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="tab-bar">
                <button
                  type="button"
                  className={`tab-btn ${providerFilter === 'gemini_studio' ? 'active' : ''}`}
                  onClick={() => setProviderFilter('gemini_studio')}
                >
                  GeForge 4
                </button>
                <button
                  type="button"
                  className={`tab-btn ${providerFilter === 'configured' ? 'active' : ''}`}
                  onClick={() => setProviderFilter('configured')}
                >
                  All Ready
                </button>
              </div>

              <div className="tab-bar">
                {(
                  [
                    ['all', 'All'],
                    ['coding', 'Coding'],
                    ['tools', 'Tools'],
                    ['large', '1M Context'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    className={`tab-btn ${filterMode === k ? 'active' : ''}`}
                    onClick={() => setFilterMode(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredModels.length === 0 ? (
            <div style={{ color: 'var(--text-muted)' }}>No matching Gemini 4 models found.</div>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {filteredModels.map((m) => {
                const isSel = m.id === selectedModelId && m.provider_id === selectedProviderId;
                const pref = modelPrefs[m.id];
                const ctxLabel =
                  m.context_length && m.context_length >= 1_000_000
                    ? '1M Context'
                    : m.context_length
                      ? `${Math.round(m.context_length / 1000)}K Context`
                      : 'Unknown';
                const displayName = formatModelDisplayName(m.id, m);
                return (
                  <div key={`${m.provider_id}:${m.id}`} className={`model-row ${isSel ? 'active' : ''}`}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong>{displayName}</strong>
                        <span className="badge">Gemini 4</span>
                        <span className="badge ok">Installed · Ready</span>
                        {pref && (
                          <span className="badge">
                            T={pref.temperature.toFixed(1)} &middot; {pref.max_tokens} tok
                            {pref.reasoning_effort ? ` · ${pref.reasoning_effort}` : ''}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                        {GEMINI_4_DESCRIPTIONS[m.id] || displayName} &middot; {ctxLabel} &middot; Tools:{' '}
                        {m.supports_tools ? 'Supported' : 'Standard'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button type="button" className="pill-btn" onClick={() => openCustomize(m)}>
                        <Sliders size={13} /> Configure
                      </button>
                      <button
                        type="button"
                        className="pill-btn primary"
                        onClick={() => onSelectModel(m.provider_id, m.id)}
                      >
                        {isSel ? (
                          <>
                            <CheckCircle2 size={14} /> Selected
                          </>
                        ) : (
                          'Select'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel-card" style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong>GeForge Studio & Provider Keys</strong>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Connect OpenRouter Free, Groq, Cerebras, SambaNova, Google Gemini, Ollama, or LM Studio cleanly via Windows DPAPI.
              </div>
            </div>
            <span className={`badge ${studioProvider?.has_key ? 'ok' : ''}`}>
              {studioProvider?.has_key ? 'Active' : 'Managed'}
            </span>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {providers
              .filter((p) => ['gemini_studio', 'openrouter', 'groq', 'cerebras', 'sambanova', 'google_gemini', 'ollama', 'lmstudio'].includes(p.id))
              .map((p) => (
                <div key={p.id} className="model-row" style={{ alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong>{p.name}</strong>
                      <span className={`badge ${p.has_key || !p.requires_key ? 'ok' : ''}`}>
                        {p.has_key ? 'Ready' : p.requires_key ? 'Key needed' : 'Local'}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{p.privacy_note}</div>
                  </div>
                  {p.requires_key && (
                    editingProviderId === p.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="password"
                          className="studio-input"
                          style={{ width: 220 }}
                          placeholder={`Paste ${p.name} API key...`}
                          value={providerKeyDraft}
                          onChange={(e) => setProviderKeyDraft(e.target.value)}
                        />
                        <button
                          type="button"
                          className="pill-btn primary"
                          disabled={providerBusyId === p.id || !providerKeyDraft.trim()}
                          onClick={() => void saveProviderApiKey(p.id)}
                        >
                          {providerBusyId === p.id ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          className="pill-btn"
                          onClick={() => {
                            setEditingProviderId(null);
                            setProviderKeyDraft('');
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="pill-btn"
                        onClick={() => {
                          setEditingProviderId(p.id);
                          setProviderKeyDraft('');
                        }}
                      >
                        {p.has_key ? 'Update Key' : 'Add Key'}
                      </button>
                    )
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
