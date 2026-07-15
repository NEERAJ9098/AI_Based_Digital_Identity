import React, { useState, useRef } from 'react';
import { useDoc } from '../context/DocContext';
import { searchDocumentsWithAI } from '../services/geminiService';
import {
  Search, Sparkles, AlertCircle,
  Lightbulb, Loader, Lock, Unlock, X, Calendar
} from 'lucide-react';

/* ─── Category badge color helper ───────────────────────────────────────── */
const categoryBadge = (cat) => {
  const map = {
    Identity: 'badge-indigo',
    Finance: 'badge-amber',
    Health: 'badge-emerald',
    Insurance: 'badge-rose',
    Vehicle: 'badge-teal',
    Education: 'badge-blue',
  };
  return map[cat] ?? 'badge-teal';
};

/* ─── Expiry pill helper ─────────────────────────────────────────────────── */
const ExpiryPill = ({ expiryDate }) => {
  if (!expiryDate || expiryDate === 'N/A') {
    return <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>No expiry</span>;
  }
  const today = new Date();
  const exp = new Date(expiryDate);
  const diff = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));

  let color = 'var(--color-emerald)';
  let label = `${diff}d left`;
  if (diff <= 0) { color = 'var(--color-rose)'; label = 'Expired'; }
  else if (diff <= 30) { color = 'var(--color-rose)'; }
  else if (diff <= 180) { color = 'var(--color-amber)'; }

  return (
    <span style={{
      fontSize: '0.68rem', fontWeight: '600', color,
      display: 'flex', alignItems: 'center', gap: '3px'
    }}>
      <Calendar size={10} />
      {label}
    </span>
  );
};

/* ─── Main Component ─────────────────────────────────────────────────────── */
const AISearch = () => {
  const { documents, activeProfile, vaultUnlocked } = useDoc();

  const [query, setQuery] = useState('');
  const [explanation, setExplanation] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const inputRef = useRef(null);

  const hasApiKey = !!(import.meta.env.VITE_GEMINI_API_KEY && import.meta.env.VITE_GEMINI_API_KEY !== 'your_gemini_api_key_here');

  const presets = [
    '📋 Show my identity documents',
    '🔍 Find expiring documents',
    '🏥 Show health & medical records',
    '💳 Find my PAN card',
    '🛂 Find my passport',
    '💰 Show bank and finance documents',
  ];

  const runSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSearched(false);
    setError(null);
    setResults([]);
    setExplanation('');

    try {
      if (hasApiKey) {
        // Use Gemini for intelligent search
        const { matched, explanation: exp } = await searchDocumentsWithAI(
          searchQuery,
          documents,
          activeProfile
        );
        setResults(matched);
        setExplanation(exp);
      } else {
        // Fallback: local keyword matching
        await new Promise(r => setTimeout(r, 400)); // tiny delay for UX
        const lower = searchQuery.toLowerCase();
        const profileDocs = documents.filter(d => d.familyMember === activeProfile);
        const matched = profileDocs.filter(d =>
          d.title.toLowerCase().includes(lower) ||
          d.category.toLowerCase().includes(lower) ||
          d.docType.toLowerCase().includes(lower) ||
          d.summary.toLowerCase().includes(lower)
        );
        setResults(matched);
        setExplanation(
          matched.length > 0
            ? `Keyword search matched ${matched.length} document(s) for "${searchQuery}". Configure a Gemini API key for smarter AI-powered search.`
            : `No documents found for "${searchQuery}". Try different keywords.`
        );
      }
    } catch (err) {
      setError(err?.message ?? 'Search failed. Please check your API key.');
      // Fallback to keyword on error
      const lower = searchQuery.toLowerCase();
      const profileDocs = documents.filter(d => d.familyMember === activeProfile);
      const matched = profileDocs.filter(d =>
        d.title.toLowerCase().includes(lower) ||
        d.category.toLowerCase().includes(lower) ||
        d.docType.toLowerCase().includes(lower)
      );
      setResults(matched);
      setExplanation(`Fallback keyword search returned ${matched.length} result(s).`);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  const handlePresetClick = (preset) => {
    const cleanPreset = preset.replace(/^[\p{Emoji}\s]+/u, '').trim();
    setQuery(cleanPreset);
    runSearch(cleanPreset);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* ── Search Header ── */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(20,184,166,0.08) 0%, rgba(99,102,241,0.04) 100%)',
        textAlign: 'center',
        padding: '40px 24px 28px',
        border: '1px solid rgba(20,184,166,0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative background orb */}
        <div style={{
          position: 'absolute', top: '-60px', right: '-60px',
          width: '200px', height: '200px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(20,184,166,0.12), transparent)',
          pointerEvents: 'none'
        }} />

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '7px',
          padding: '5px 14px', borderRadius: '20px',
          background: hasApiKey ? 'var(--color-secondary-glow)' : 'var(--color-amber-glow)',
          color: hasApiKey ? 'var(--color-secondary)' : 'var(--color-amber)',
          fontSize: '0.72rem', fontWeight: '700', marginBottom: '18px', letterSpacing: '0.03em'
        }}>
          <Sparkles size={12} />
          {hasApiKey ? 'Gemini AI · Natural Language Search' : 'Keyword Search · Add API key for AI'}
        </div>

        <h2 style={{ fontSize: '1.9rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>
          Search Your Documents
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '480px', margin: '0 auto 28px', lineHeight: 1.6 }}>
          {hasApiKey
            ? 'Ask in plain language — Gemini AI understands intent and finds the right documents instantly.'
            : 'Searching by keyword. Add a Gemini API key to enable natural language search.'}
        </p>

        {/* ── Search Input ── */}
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', maxWidth: '620px', margin: '0 auto 18px' }}>
          <input
            ref={inputRef}
            type="text"
            placeholder={hasApiKey ? "e.g. 'Find documents expiring soon' or 'Show my insurance'" : "Search by keyword…"}
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="glass-input"
            style={{
              padding: '16px 130px 16px 50px',
              fontSize: '1rem',
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.12)'
            }}
          />
          <Search size={20} color="var(--text-muted)" style={{
            position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)'
          }} />
          {query && (
            <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              style={{
                position: 'absolute', right: '118px', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                display: 'flex', alignItems: 'center', padding: '4px'
              }}>
              <X size={14} />
            </button>
          )}
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="btn btn-primary"
            style={{
              position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)',
              borderRadius: '9999px', padding: '9px 20px', fontSize: '0.82rem', gap: '6px'
            }}
          >
            {loading ? <Loader size={14} style={{ animation: 'rotate-slow 0.8s linear infinite' }} /> : <Search size={14} />}
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        {/* ── Preset Chips ── */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {presets.map(p => (
            <button
              key={p}
              onClick={() => handlePresetClick(p)}
              disabled={loading}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-glass)',
                borderRadius: '9999px',
                padding: '6px 14px',
                fontSize: '0.73rem',
                color: 'var(--text-secondary)',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease',
                fontFamily: 'var(--font-body)',
                opacity: loading ? 0.5 : 1,
              }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = 'var(--color-secondary)'; e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'rgba(20,184,166,0.07)'; } }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-glass)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div style={{
          background: 'rgba(244,63,94,0.07)', border: '1px solid rgba(244,63,94,0.25)',
          borderRadius: '10px', padding: '12px 16px',
          display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '0.8rem'
        }}>
          <AlertCircle size={15} color="var(--color-rose)" style={{ flexShrink: 0, marginTop: '1px' }} />
          <span style={{ color: 'var(--text-secondary)' }}><strong style={{ color: 'var(--color-rose)' }}>Search error:</strong> {error}</span>
        </div>
      )}

      {/* ── Results Section ── */}
      {searched && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.4s ease' }}>

          {/* AI Explanation */}
          <div className="glass-panel" style={{
            display: 'flex', gap: '14px', alignItems: 'flex-start',
            background: 'rgba(99,102,241,0.03)',
            borderLeft: '4px solid var(--color-primary)',
            padding: '14px 18px'
          }}>
            <Lightbulb size={22} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                {hasApiKey ? 'Gemini AI Query Analysis' : 'Search Result'}
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                {explanation}
              </p>
            </div>
            <span style={{
              marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)',
              background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)',
              padding: '3px 8px', borderRadius: '6px', flexShrink: 0
            }}>
              {results.length} result{results.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Results Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {results.length === 0 ? (
              <div style={{
                gridColumn: '1/-1', textAlign: 'center', padding: '50px 20px',
                color: 'var(--text-muted)'
              }}>
                <AlertCircle size={38} style={{ marginBottom: '12px', opacity: 0.5 }} />
                <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '6px' }}>
                  No Matching Documents Found
                </div>
                <div style={{ fontSize: '0.8rem' }}>
                  Try broader terms like "insurance", "health", "finance", or "identity".
                </div>
              </div>
            ) : (
              results.map((doc, i) => {
                const isLocked = doc.isVaulted && !vaultUnlocked;
                return (
                  <div
                    key={doc.id}
                    className="glass-card"
                    onClick={() => setSelectedDoc(doc)}
                    style={{
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
                      border: '1px solid var(--border-glass)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <span className={`badge ${categoryBadge(doc.category)}`} style={{ fontSize: '0.6rem' }}>
                          {doc.category}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {doc.isVaulted && (
                            <span title={isLocked ? 'Vault Locked' : 'Vault Unlocked'}>
                              {isLocked
                                ? <Lock size={12} color="var(--color-rose)" />
                                : <Unlock size={12} color="var(--color-emerald)" />}
                            </span>
                          )}
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{doc.fileSize}</span>
                        </div>
                      </div>

                      <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>
                        {doc.title}
                      </h4>

                      <p style={{
                        fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4,
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                        overflow: 'hidden', marginBottom: '10px'
                      }}>
                        {isLocked ? '🔒 Content hidden — unlock vault to view.' : doc.summary}
                      </p>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {isLocked ? '••••-••••' : doc.documentNumber}
                      </span>
                      <ExpiryPill expiryDate={doc.expiryDate} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ── Document Detail Modal ── */}
      {selectedDoc && (
        <div
          className="modal-overlay"
          onClick={e => { if (e.target === e.currentTarget) setSelectedDoc(null); }}
        >
          <div className="glass-panel modal-content">
            <button
              onClick={() => setSelectedDoc(null)}
              style={{
                position: 'absolute', right: '16px', top: '16px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-glass)',
                borderRadius: '8px', padding: '6px 10px', cursor: 'pointer',
                color: 'var(--text-secondary)', fontSize: '0.75rem',
                display: 'flex', alignItems: 'center', gap: '4px'
              }}
            >
              <X size={13} /> Close
            </button>

            {/* Header */}
            <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.3rem' }}>{selectedDoc.title}</h3>
                <span className={`badge ${categoryBadge(selectedDoc.category)}`}>{selectedDoc.category}</span>
                {selectedDoc.isVaulted && (
                  <span className="badge badge-rose" style={{ fontSize: '0.6rem' }}>
                    {vaultUnlocked ? '🔓 Decrypted' : '🔒 Vault Locked'}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '5px' }}>
                {selectedDoc.docType} · Owner: <strong>{selectedDoc.familyMember}</strong> · ID: <code style={{ color: '#c4b5fd', fontSize: '0.75em' }}>{selectedDoc.id}</code>
              </p>
            </div>

            {selectedDoc.isVaulted && !vaultUnlocked ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <Lock size={40} color="var(--color-rose)" style={{ marginBottom: '12px', opacity: 0.7 }} />
                <div style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '8px' }}>Vault Locked</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Unlock the Secure Vault to view this document's details.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Summary */}
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-secondary)', marginBottom: '6px' }}>AI Summary</div>
                  <p style={{
                    fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.6,
                    background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.04)'
                  }}>
                    {selectedDoc.summary}
                  </p>
                </div>

                {/* Key Details */}
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-secondary)', marginBottom: '8px' }}>Extracted Details</div>
                  <div style={{ border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', overflow: 'hidden' }}>
                    {[
                      ['Document Number', <code key="document-number" style={{ fontFamily: 'monospace', color: '#c4b5fd' }}>{selectedDoc.documentNumber}</code>],
                      ['Issue Date', selectedDoc.issueDate],
                      ['Expiry Date', selectedDoc.expiryDate === 'N/A' ? <span key="non-expiring" style={{ color: 'var(--text-muted)' }}>Non-expiring</span> : <span key="expiry-date" style={{ color: 'var(--color-amber)', fontWeight: '600' }}>{selectedDoc.expiryDate}</span>],
                      ...Object.entries(selectedDoc.details ?? {})
                    ].map(([key, val], i) => (
                      <div key={i} style={{
                        display: 'flex', padding: '8px 12px', fontSize: '0.8rem',
                        borderBottom: '1px solid rgba(255,255,255,0.03)',
                        background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent'
                      }}>
                        <span style={{ color: 'var(--text-secondary)', width: '45%', flexShrink: 0 }}>{key}</span>
                        <span style={{ color: 'var(--text-primary)' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Terms */}
                {selectedDoc.difficultTerms?.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-secondary)', marginBottom: '8px' }}>Simple Term Glossary</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedDoc.difficultTerms.map((t, i) => (
                        <div key={i} style={{
                          background: 'rgba(99,102,241,0.04)',
                          borderLeft: '3px solid var(--color-primary)',
                          padding: '8px 12px', borderRadius: '0 8px 8px 0'
                        }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '2px' }}>{t.term}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t.definition}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AISearch;
