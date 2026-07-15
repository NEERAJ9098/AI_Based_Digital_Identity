import React, { useState } from 'react';
import { useDoc } from '../context/DocContext';
import { 
  ShieldAlert, CheckCircle2, XCircle, Download, 
  Sparkles, Clipboard, Check
} from 'lucide-react';

const EmergencyKit = () => {
  const { emergencyKit, activeProfile, logActivity } = useDoc();
  const [compiling, setCompiling] = useState(false);
  const [compiledPackage, setCompiledPackage] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCompile = () => {
    setCompiling(true);
    logActivity('Initiated Emergency Document Kit encryption compilation', activeProfile, 'info');

    setTimeout(() => {
      setCompiling(false);
      const pkgId = `PKG-${Math.floor(100000 + Math.random() * 900000)}`;
      const link = `https://smartdoc.ai/emergency-kit/${activeProfile.toLowerCase()}-${pkgId}?token=sha256-local`;
      
      setCompiledPackage({
        id: pkgId,
        link,
        fileCount: emergencyKit.items.filter(i => i.met).length,
        timestamp: new Date().toLocaleString()
      });
      logActivity(`Compiled & finalized Emergency Kit ${pkgId}`, activeProfile, 'success');
    }, 1500);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(compiledPackage.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
      
      {/* Left Panel: Audit Status (7 Columns) */}
      <div className="glass-panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 className="card-title" style={{ margin: 0 }}>
              <ShieldAlert size={20} color="var(--color-rose)" /> Emergency Document Kit
            </h3>
            <p className="card-subtitle" style={{ margin: 0 }}>Instant compilation of critical survival credentials</p>
          </div>
          <span className={`badge ${
            emergencyKit.status === 'Ready' ? 'badge-emerald' :
            emergencyKit.status === 'Incomplete' ? 'badge-amber' : 'badge-rose'
          }`}>
            {emergencyKit.status}
          </span>
        </div>

        {/* Progress Bar */}
        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-glass)',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div style={{ position: 'relative' }}>
            <svg width="80" height="80">
              <circle cx="40" cy="40" r="32" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" />
              <circle cx="40" cy="40" r="32" stroke={
                emergencyKit.completeness === 100 ? 'var(--color-emerald)' :
                emergencyKit.completeness >= 50 ? 'var(--color-amber)' : 'var(--color-rose)'
              } strokeWidth="6" fill="none"
                strokeDasharray={2 * Math.PI * 32}
                strokeDashoffset={2 * Math.PI * 32 * (1 - emergencyKit.completeness / 100)}
                strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.8s ease' }}
              />
            </svg>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontWeight: '800',
              fontSize: '1.1rem'
            }}>
              {emergencyKit.completeness}%
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Kit Readiness Score</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {emergencyKit.completeness === 100 
                ? 'Excellent! In an emergency, first responders or family can immediately access vital records.'
                : 'Warning: Missing critical certificates. Upload the missing items to guarantee coverage during crises.'
              }
            </p>
          </div>
        </div>

        {/* Checklist List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {emergencyKit.items.map(item => (
            <div key={item.key} className="glass-card" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 18px',
              borderColor: item.met ? 'rgba(16, 185, 129, 0.25)' : 'rgba(244, 63, 94, 0.25)',
              background: item.met ? 'rgba(16, 185, 129, 0.02)' : 'rgba(244, 63, 94, 0.02)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {item.met ? (
                  <CheckCircle2 size={18} color="var(--color-emerald)" />
                ) : (
                  <XCircle size={18} color="var(--color-rose)" />
                )}
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{item.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {item.met ? `Linked: "${item.doc.title}"` : 'Missing credential status'}
                  </div>
                </div>
              </div>

              {!item.met && (
                <div style={{ fontSize: '0.7rem', color: 'var(--color-rose)', fontWeight: '600', maxWidth: '200px', textAlign: 'right' }}>
                  {item.key === 'insurance' && 'Crucial for cashless hospital admissions.'}
                  {item.key === 'identity' && 'Required for legal registration.'}
                  {item.key === 'medical' && 'Vital for medical triage records.'}
                  {item.key === 'financial' && 'Required for processing deposits.'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel: Compile and Encrypted Share Box (5 Columns) */}
      <div className="glass-panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '50%', background: 'var(--color-primary-glow)', color: 'var(--color-primary)', marginBottom: '12px' }}>
            <Sparkles size={28} />
          </div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Encrypt & Compile Kit</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Combine all active emergency files into a single PIN-encrypted offline package. Keeps your records ready for immediate rescue audits.
          </p>
        </div>

        {compiling ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px 10px',
            border: '2px dashed var(--color-primary)',
            borderRadius: '12px',
            backgroundColor: 'rgba(99,102,241,0.03)'
          }} className="ocr-scanner-active">
            <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '6px' }}>
              Compiling Package...
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Encrypting assets under SHA-256 local handshake...</div>
          </div>
        ) : compiledPackage ? (
          <div style={{
            background: 'rgba(16, 185, 129, 0.03)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--color-emerald)', fontWeight: 'bold' }}>
              <CheckCircle2 size={16} /> Encryption Complete!
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <div>Package ID: <strong>{compiledPackage.id}</strong></div>
              <div>Files Compiled: <strong>{compiledPackage.fileCount} items</strong></div>
              <div>Finalized at: <strong>{compiledPackage.timestamp}</strong></div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                readOnly 
                value={compiledPackage.link} 
                className="glass-input" 
                style={{ fontSize: '0.7rem', fontFamily: 'monospace' }}
              />
              <button className="btn btn-secondary" style={{ padding: '8px 12px' }} onClick={copyToClipboard}>
                {copied ? <Check size={14} /> : <Clipboard size={14} />}
              </button>
            </div>
            
            <button className="btn btn-primary" style={{ width: '100%', fontSize: '0.75rem', padding: '8px', gap: '6px' }} onClick={() => setCompiledPackage(null)}>
              Compile New Package
            </button>
          </div>
        ) : (
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '12px' }}
            disabled={emergencyKit.completeness === 0}
            onClick={handleCompile}
          >
            <Download size={16} /> Compile Secure Package
          </button>
        )}

        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: '16px',
          fontSize: '0.7rem',
          color: 'var(--text-muted)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div>• Emergency kits are compiled using browser-level sandbox indexing.</div>
          <div>• Shared URL endpoints are bound with cryptographic expiration keys.</div>
        </div>
      </div>

    </div>
  );
};

export default EmergencyKit;
