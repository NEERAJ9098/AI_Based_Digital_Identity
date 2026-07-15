import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDoc } from '../context/DocContext';
import { sendChatMessage } from '../services/geminiService';
import {
  Send, Sparkles, Bot, User,
  AlertCircle, Trash2, ChevronDown, Zap
} from 'lucide-react';

/* ─── Simple Markdown Renderer ──────────────────────────────────────────── */
const renderMarkdown = (text) => {
  if (!text) return null;
  // Split by newlines, handle bold (**), italic (*), and `code`
  return text.split('\n').map((line, i) => {
    const parts = [];
    let remaining = line;
    let key = 0;

    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      const codeMatch = remaining.match(/`(.+?)`/);

      let firstIndex = Infinity;
      let matchType = null;

      if (boldMatch && boldMatch.index < firstIndex) {
        firstIndex = boldMatch.index;
        matchType = 'bold';
      }
      if (codeMatch && codeMatch.index < firstIndex) {
        firstIndex = codeMatch.index;
        matchType = 'code';
      }

      if (!matchType) {
        parts.push(<span key={key++}>{remaining}</span>);
        break;
      }

      if (firstIndex > 0) {
        parts.push(<span key={key++}>{remaining.slice(0, firstIndex)}</span>);
      }

      if (matchType === 'bold') {
        parts.push(<strong key={key++} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{boldMatch[1]}</strong>);
        remaining = remaining.slice(firstIndex + boldMatch[0].length);
      } else if (matchType === 'code') {
        parts.push(
          <code key={key++} style={{
            fontFamily: 'monospace',
            background: 'rgba(99,102,241,0.15)',
            padding: '1px 5px',
            borderRadius: '4px',
            fontSize: '0.82em',
            color: '#c4b5fd'
          }}>{codeMatch[1]}</code>
        );
        remaining = remaining.slice(firstIndex + codeMatch[0].length);
      }
    }

    const isBullet = line.trimStart().startsWith('•') || line.trimStart().startsWith('-');

    return (
      <div key={i} style={{
        marginBottom: line.trim() === '' ? '6px' : '2px',
        paddingLeft: isBullet ? '8px' : '0',
      }}>
        {parts}
      </div>
    );
  });
};

/* ─── API Key Warning Banner ─────────────────────────────────────────────── */
const ApiKeyBanner = () => (
  <div style={{
    background: 'rgba(245,158,11,0.08)',
    border: '1px solid rgba(245,158,11,0.3)',
    borderRadius: '10px',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    marginBottom: '16px',
    fontSize: '0.8rem'
  }}>
    <AlertCircle size={16} color="var(--color-amber)" style={{ flexShrink: 0, marginTop: '1px' }} />
    <div>
      <strong style={{ color: 'var(--color-amber)', display: 'block', marginBottom: '4px' }}>
        Gemini API Key Required
      </strong>
      <span style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
        Add your key to the <code style={{ color: '#c4b5fd', background: 'rgba(99,102,241,0.1)', padding: '1px 4px', borderRadius: '3px' }}>.env</code> file as{' '}
        <code style={{ color: '#c4b5fd', background: 'rgba(99,102,241,0.1)', padding: '1px 4px', borderRadius: '3px' }}>VITE_GEMINI_API_KEY</code>.
        Get a free key at{' '}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer"
          style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
          aistudio.google.com
        </a>
      </span>
    </div>
  </div>
);

/* ─── Main Component ─────────────────────────────────────────────────────── */
const AIAssistant = () => {
  const { documents, activeProfile, expiryAlerts, checklists } = useDoc();

  const [selectedDocId, setSelectedDocId] = useState('global');
  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: `Hello! I'm your **SmartDoc AI** assistant powered by **Google Gemini**.\n\nI can:\n• Explain your documents in simple language\n• Identify expiring documents that need renewal\n• Check what's missing for passport, home loan, etc.\n• Answer any question about your document portfolio\n\nSelect a document from the dropdown above to ask focused questions, or just ask me anything!`
    }
  ]);
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const hasApiKey = !!(import.meta.env.VITE_GEMINI_API_KEY && import.meta.env.VITE_GEMINI_API_KEY !== 'your_gemini_api_key_here');

  const profileDocs = documents.filter(d => d.familyMember === activeProfile);

  const presets = [
    { label: '📋 Summarize my documents', scope: 'global' },
    { label: '⚠️ What should I renew?', scope: 'global' },
    { label: '🛂 Passport checklist status', scope: 'global' },
    { label: '📄 What is this document?', scope: 'doc' },
    { label: '📖 Explain terms simply', scope: 'doc' },
    { label: '🔒 Is this document secure?', scope: 'doc' },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, streamingText]);

  const triggerGeminiResponse = useCallback(async (userMessage) => {
    setStreaming(true);
    setStreamingText('');

    // Determine effective context: inject selected doc info into query if specific doc chosen
    const currentDoc = documents.find(d => d.id === selectedDocId);
    let enrichedMessage = userMessage;
    if (selectedDocId !== 'global' && currentDoc) {
      enrichedMessage = `[Context: User is asking about the document "${currentDoc.title}" — ${JSON.stringify(currentDoc)}]\n\nUser question: ${userMessage}`;
    }

    let accumulated = '';
    try {
      await sendChatMessage({
        chatHistory,
        userMessage: enrichedMessage,
        documents,
        activeProfile,
        expiryAlerts,
        checklists,
        onChunk: (chunk) => {
          accumulated += chunk;
          setStreamingText(accumulated);
        },
      });

      setChatHistory(prev => [...prev, { sender: 'ai', text: accumulated }]);
    } catch (_err) {
      const errMsg = _err?.message?.includes('API_KEY_INVALID') || _err?.message?.includes('API key')
        ? 'Invalid API key. Please check your VITE_GEMINI_API_KEY in the .env file.'
        : `Gemini error: ${_err?.message ?? 'Unknown error'}`;
      setChatHistory(prev => [...prev, { sender: 'ai', text: `⚠️ ${errMsg}`, isError: true }]);
    } finally {
      setStreaming(false);
      setStreamingText('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [chatHistory, documents, selectedDocId, activeProfile, expiryAlerts, checklists]);

  const handleSend = (e) => {
    if (e) e.preventDefault();
    const msg = input.trim();
    if (!msg || streaming) return;
    setInput('');
    setChatHistory(prev => [...prev, { sender: 'user', text: msg }]);
    triggerGeminiResponse(msg);
  };

  const handlePresetClick = (label) => {
    if (streaming) return;
    setChatHistory(prev => [...prev, { sender: 'user', text: label }]);
    triggerGeminiResponse(label);
  };

  const handleClearChat = () => {
    setChatHistory([{
      sender: 'ai',
      text: `Hello! I'm your **SmartDoc AI** assistant powered by **Google Gemini**.\n\nAsk me anything about your document portfolio!`
    }]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0', height: 'calc(100vh - 134px)', minHeight: '500px' }}>
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '20px' }}>

        {/* ── Top Bar ── */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '14px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--color-primary), #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 14px rgba(99,102,241,0.35)'
            }}>
              <Bot size={18} color="#fff" />
            </div>
            <div>
              <h3 className="card-title" style={{ margin: 0, fontSize: '1rem' }}>
                SmartDoc AI Chat
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <div style={{
                  width: '6px', height: '6px', borderRadius: '50%',
                  background: hasApiKey ? 'var(--color-emerald)' : 'var(--color-amber)',
                  boxShadow: `0 0 6px ${hasApiKey ? 'var(--color-emerald)' : 'var(--color-amber)'}`
                }} />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {hasApiKey ? 'Gemini 2.5 Flash · Live' : 'API key not configured'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Context selector */}
            <div style={{ position: 'relative' }}>
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="glass-input"
                style={{ width: '190px', fontSize: '0.75rem', padding: '7px 10px', paddingRight: '28px', background: 'rgba(15,23,42,0.95)' }}
              >
                <option value="global">🌐 All Documents</option>
                {profileDocs.map(d => (
                  <option key={d.id} value={d.id}>📄 {d.title}</option>
                ))}
              </select>
              <ChevronDown size={12} color="var(--text-muted)" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>

            <button
              onClick={handleClearChat}
              className="btn btn-secondary"
              style={{ padding: '7px 10px', fontSize: '0.75rem', gap: '5px' }}
              title="Clear chat"
            >
              <Trash2 size={13} /> Clear
            </button>
          </div>
        </div>

        {/* ── API Key Warning ── */}
        {!hasApiKey && <ApiKeyBanner />}

        {/* ── Chat Bubbles ── */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          paddingRight: '4px',
          marginBottom: '14px'
        }}>
          {chatHistory.map((chat, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: chat.sender === 'user' ? 'flex-end' : 'flex-start',
                gap: '10px',
                animation: 'fadeIn 0.3s ease'
              }}
            >
              {/* AI Avatar */}
              {chat.sender === 'ai' && (
                <div style={{
                  width: '30px', height: '30px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--color-primary), #7c3aed)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, boxShadow: '0 0 10px rgba(99,102,241,0.3)'
                }}>
                  <Bot size={15} color="#fff" />
                </div>
              )}

              {/* Message Bubble */}
              <div style={{
                maxWidth: '78%',
                background: chat.sender === 'user'
                  ? 'linear-gradient(135deg, #6366f1, #4f46e5)'
                  : chat.isError
                    ? 'rgba(244,63,94,0.06)'
                    : 'rgba(255,255,255,0.03)',
                border: chat.sender === 'user'
                  ? 'none'
                  : chat.isError
                    ? '1px solid rgba(244,63,94,0.25)'
                    : '1px solid var(--border-glass)',
                padding: '12px 16px',
                borderRadius: chat.sender === 'user' ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
                fontSize: '0.87rem',
                lineHeight: '1.55',
                color: 'var(--text-primary)',
              }}>
                {chat.sender === 'ai'
                  ? renderMarkdown(chat.text)
                  : chat.text
                }
              </div>

              {/* User Avatar */}
              {chat.sender === 'user' && (
                <div style={{
                  width: '30px', height: '30px', borderRadius: '50%',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid var(--border-glass)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <User size={14} color="var(--text-secondary)" />
                </div>
              )}
            </div>
          ))}

          {/* Streaming / Typing Indicator */}
          {streaming && (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', animation: 'fadeIn 0.2s ease' }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary), #7c3aed)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, boxShadow: '0 0 10px rgba(99,102,241,0.3)'
              }}>
                <Bot size={15} color="#fff" />
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-glass)',
                padding: '12px 16px',
                borderRadius: '4px 18px 18px 18px',
                fontSize: '0.87rem',
                lineHeight: '1.55',
                color: 'var(--text-primary)',
                maxWidth: '78%',
                minWidth: '60px',
                minHeight: '42px'
              }}>
                {streamingText
                  ? renderMarkdown(streamingText)
                  : (
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center', padding: '2px 0' }}>
                      {[0, 0.2, 0.4].map((delay, i) => (
                        <div key={i} style={{
                          width: '6px', height: '6px', borderRadius: '50%',
                          background: 'var(--color-primary)',
                          boxShadow: '0 0 6px var(--color-primary)',
                          animation: `pulse-glow 1.2s infinite ${delay}s`
                        }} />
                      ))}
                    </div>
                  )
                }
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* ── Preset Prompt Chips ── */}
        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {presets
            .filter(p => p.scope === 'global' || selectedDocId !== 'global')
            .map((p, idx) => (
              <button
                key={idx}
                onClick={() => handlePresetClick(p.label)}
                disabled={streaming}
                style={{
                  background: 'rgba(99,102,241,0.07)',
                  border: '1px solid rgba(99,102,241,0.2)',
                  borderRadius: '20px',
                  padding: '5px 12px',
                  fontSize: '0.72rem',
                  color: 'var(--color-primary)',
                  cursor: streaming ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  fontFamily: 'var(--font-body)',
                  opacity: streaming ? 0.5 : 1,
                }}
                onMouseEnter={e => { if (!streaming) { e.target.style.background = 'rgba(99,102,241,0.15)'; e.target.style.borderColor = 'var(--color-primary)'; } }}
                onMouseLeave={e => { e.target.style.background = 'rgba(99,102,241,0.07)'; e.target.style.borderColor = 'rgba(99,102,241,0.2)'; }}
              >
                {p.label}
              </button>
            ))}
        </div>

        {/* ── Input Bar ── */}
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              ref={inputRef}
              type="text"
              placeholder={
                !hasApiKey
                  ? 'Configure API key first…'
                  : streaming
                    ? 'Gemini is thinking…'
                    : selectedDocId !== 'global'
                      ? `Ask about "${profileDocs.find(d => d.id === selectedDocId)?.title ?? 'document'}"…`
                      : 'Ask anything about your documents…'
              }
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={streaming || !hasApiKey}
              className="glass-input"
              style={{ borderRadius: '12px', paddingRight: '14px', paddingLeft: '14px' }}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || streaming || !hasApiKey}
            className="btn btn-primary"
            style={{ padding: '10px 20px', borderRadius: '12px', gap: '7px', flexShrink: 0 }}
          >
            {streaming
              ? <Zap size={16} style={{ animation: 'pulse-glow 1s infinite' }} />
              : <Send size={16} />}
            <span style={{ fontSize: '0.85rem' }}>{streaming ? 'Thinking…' : 'Send'}</span>
          </button>
        </form>

        {/* Powered by footer */}
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Sparkles size={10} />
            Powered by Google Gemini 2.5 Flash · Responses generated by AI · Verify critical documents independently
          </span>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
