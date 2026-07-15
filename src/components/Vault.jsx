import React, { useState } from 'react';
import { useDoc } from '../context/DocContext';
import { Lock, Unlock, Shield, Key, Sliders, ShieldCheck } from 'lucide-react';

const Vault = () => {
  const { 
    documents, 
    activeProfile, 
    vaultUnlocked, 
    setVaultUnlocked, 
    vaultPin, 
    setVaultPin, 
    activityLogs, 
    logActivity,
    consentAllowed,
    setConsentAllowed,
    toggleVaulted
  } = useDoc();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  
  // PIN change state
  const [currentPin, setCurrentPin] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState('');

  const vaultedDocs = documents
    .filter(d => d.familyMember === activeProfile)
    .filter(d => d.isVaulted);

  const handleKeypadPress = (num) => {
    if (pinInput.length >= 4) return;
    setPinError(false);
    const nextInput = pinInput + num;
    setPinInput(nextInput);

    if (nextInput.length === 4) {
      if (nextInput === vaultPin) {
        setVaultUnlocked(true);
        setPinInput('');
        logActivity('Vault directory decrypted successfully', activeProfile, 'success');
      } else {
        setPinError(true);
        setPinInput('');
        logActivity('Failed Vault passcode handshake warning', activeProfile, 'rose');
      }
    }
  };

  const handleClear = () => {
    setPinInput('');
    setPinError(false);
  };

  const handlePinChangeSubmit = (e) => {
    e.preventDefault();
    if (currentPin !== vaultPin) {
      setPinChangeMsg('Incorrect Current PIN');
      return;
    }
    if (newPinInput.length !== 4 || isNaN(newPinInput)) {
      setPinChangeMsg('PIN must be 4 digits');
      return;
    }

    setVaultPin(newPinInput);
    logActivity('Vault PIN updated successfully', activeProfile, 'success');
    setPinChangeMsg('PIN changed successfully!');
    setCurrentPin('');
    setNewPinInput('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
      
      {/* Vault Left Panel: Passcode or Encrypted List (7 Columns) */}
      <div className="glass-panel" style={{ gridColumn: 'span 7', minHeight: '480px', display: 'flex', flexDirection: 'column' }}>
        
        {!vaultUnlocked ? (
          /* Locked State Screen */
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--color-rose-glow)',
              color: 'var(--color-rose)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
              border: '2px solid rgba(244, 63, 94, 0.3)'
            }}>
              <Lock size={32} />
            </div>

            <h3 style={{ fontSize: '1.4rem', marginBottom: '6px' }}>Secure Vault Keypad</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '24px', textAlign: 'center' }}>
              Enter 4-Digit Passcode to decrypt records. (Default PIN: <strong>1234</strong>)
            </p>

            {/* PIN Indicator Circles */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
              {[0, 1, 2, 3].map(idx => (
                <div key={idx} style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  border: `2px solid ${pinError ? 'var(--color-rose)' : 'var(--color-primary)'}`,
                  backgroundColor: pinInput.length > idx ? (pinError ? 'var(--color-rose)' : 'var(--color-primary)') : 'transparent',
                  transform: pinError ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: pinInput.length > idx ? (pinError ? '0 0 10px var(--color-rose)' : '0 0 10px var(--color-primary)') : 'none',
                  transition: 'all 0.15s ease'
                }} />
              ))}
            </div>

            {pinError && (
              <div style={{ fontSize: '0.75rem', color: 'var(--color-rose)', marginBottom: '16px', fontWeight: 'bold' }}>
                Handshake mismatch. Please try again.
              </div>
            )}

            {/* Keypad Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              maxWidth: '220px',
              width: '100%'
            }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button 
                  key={num} 
                  className="btn btn-secondary" 
                  style={{ padding: '16px', fontSize: '1.1rem', borderRadius: '50%', aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifySelf: 'center', width: '54px', height: '54px' }}
                  onClick={() => handleKeypadPress(num.toString())}
                >
                  {num}
                </button>
              ))}
              <button className="btn btn-secondary" style={{ padding: '10px 4px', fontSize: '0.75rem', borderRadius: '50%', justifySelf: 'center', width: '54px', height: '54px' }} onClick={handleClear}>
                CLR
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '16px', fontSize: '1.1rem', borderRadius: '50%', justifySelf: 'center', width: '54px', height: '54px' }}
                onClick={() => handleKeypadPress('0')}
              >
                0
              </button>
              <div style={{ width: '54px', height: '54px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Key size={18} color="var(--text-muted)" />
              </div>
            </div>
          </div>
        ) : (
          /* Unlocked State Screen */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '14px' }}>
              <div>
                <h3 className="card-title" style={{ margin: 0 }}>
                  <Unlock size={20} color="var(--color-emerald)" /> Decrypted Vault Records
                </h3>
                <p className="card-subtitle" style={{ margin: 0 }}>Sensitive document tags are decrypted</p>
              </div>
              <button className="btn btn-danger" style={{ fontSize: '0.8rem', padding: '6px 14px' }} onClick={() => { setVaultUnlocked(false); logActivity('Vault locked manually', activeProfile, 'info'); }}>
                Lock Directory
              </button>
            </div>

            {/* List of Vaulted Documents */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto', maxHeight: '360px', paddingRight: '4px' }}>
              {vaultedDocs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                  <ShieldCheck size={36} color="var(--color-emerald)" style={{ marginBottom: '10px' }} />
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>No Vault Archives Locked</div>
                  <div style={{ fontSize: '0.75rem' }}>You can encrypt files in the Document Hub drawer.</div>
                </div>
              ) : (
                vaultedDocs.map(doc => (
                  <div key={doc.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{doc.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                        Number: <code>{doc.documentNumber}</code>
                      </div>
                    </div>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }} 
                      onClick={() => toggleVaulted(doc.id)}
                    >
                      Decrypt Access
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Vault Right Panel: Logs and Configuration Settings (5 Columns) */}
      <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Consent, Privacy, PIN config */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 className="card-title" style={{ fontSize: '1rem', margin: 0 }}>
            <Sliders size={18} color="var(--color-primary)" /> Security & Privacy Settings
          </h3>
          <p className="card-subtitle" style={{ margin: 0 }}>Local sandboxing policies</p>

          {/* Local indexing toggle */}
          <label style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
            cursor: 'pointer',
            padding: '10px',
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.03)'
          }}>
            <input 
              type="checkbox" 
              checked={consentAllowed}
              onChange={(e) => {
                setConsentAllowed(e.target.checked);
                logActivity(e.target.checked ? 'Enabled local indexing handshake' : 'Revoked cognitive indexing consent', activeProfile, 'warning');
              }}
              style={{ marginTop: '3px' }}
            />
            <div style={{ fontSize: '0.75rem' }}>
              <strong style={{ display: 'block', marginBottom: '2px' }}>Local cognitive indexing consent</strong>
              Allows SmartDoc AI parser to process documents client-side. No data exits this node.
            </div>
          </label>

          {/* Change PIN box */}
          <form onSubmit={handlePinChangeSubmit} style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Update Keypad Passcode</div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input 
                type="password" 
                maxLength="4"
                placeholder="Current PIN" 
                className="glass-input" 
                style={{ fontSize: '0.75rem', padding: '6px 10px' }}
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value)}
                required
              />
              <input 
                type="password" 
                maxLength="4"
                placeholder="New 4-Digit PIN" 
                className="glass-input" 
                style={{ fontSize: '0.75rem', padding: '6px 10px' }}
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                required
              />
            </div>
            
            <button type="submit" className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '8px' }}>
              Change PIN
            </button>

            {pinChangeMsg && (
              <div style={{ 
                fontSize: '0.7rem', 
                color: pinChangeMsg.includes('successfully') ? 'var(--color-emerald)' : 'var(--color-rose)', 
                fontWeight: 'bold', 
                textAlign: 'center' 
              }}>
                {pinChangeMsg}
              </div>
            )}
          </form>
        </div>

        {/* Audit Logs full screen */}
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <h3 className="card-title" style={{ fontSize: '1rem', margin: 0 }}>
              <Shield size={18} color="var(--color-secondary)" /> Complete Audit Logs
            </h3>
            <p className="card-subtitle" style={{ margin: 0 }}>Ledger of cryptographic activities</p>
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            overflowY: 'auto',
            maxHeight: '220px',
            paddingRight: '4px'
          }}>
            {activityLogs.map(log => (
              <div key={log.id} style={{ display: 'flex', gap: '8px', fontSize: '0.7rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '6px' }}>
                <div style={{ marginTop: '2px' }}>
                  {log.severity === 'success' && <div className="dot-glow-emerald" />}
                  {log.severity === 'warning' && <div className="dot-glow-amber" />}
                  {log.severity === 'rose' && <div className="dot-glow-rose" />}
                  {log.severity === 'info' && <div className="dot-glow-indigo" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: 'var(--text-primary)', lineHeight: '1.2' }}>{log.action}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.6rem', marginTop: '1px' }}>
                    {new Date(log.timestamp).toLocaleString()} • User: {log.profile}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Vault;
