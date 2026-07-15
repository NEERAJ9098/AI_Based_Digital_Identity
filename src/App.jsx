import React, { useState } from 'react';
import { useDoc } from './context/DocContext';
import Dashboard from './components/Dashboard';
import DocumentHub from './components/DocumentHub';
import AISearch from './components/AISearch';
import AIAssistant from './components/AIAssistant';
import Vault from './components/Vault';
import EmergencyKit from './components/EmergencyKit';

import { 
  LayoutDashboard, FileText, Search, MessageSquare, 
  Lock, Unlock, ShieldAlert, Bell, Users, Globe, 
  Menu, X, ShieldCheck, Sparkles
} from 'lucide-react';

const App = () => {
  const [tab, setTab] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const { 
    activeProfile, 
    setActiveProfile, 
    vaultUnlocked, 
    setVaultUnlocked, 
    expiryAlerts,
    logActivity
  } = useDoc();

  const activeAlerts = expiryAlerts.filter(a => a.familyMember === activeProfile);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'documents', label: 'Upload & Vault', icon: <FileText size={18} /> },
    { id: 'search', label: 'AI Search', icon: <Search size={18} />, gemini: true },
    { id: 'assistant', label: 'AI Assistant', icon: <MessageSquare size={18} />, gemini: true },
    { id: 'vault', label: 'Secure Vault', icon: vaultUnlocked ? <Unlock size={18} /> : <Lock size={18} /> },
    { id: 'emergency', label: 'Emergency Kit', icon: <ShieldAlert size={18} /> }
  ];

  const handleProfileChange = (profileName) => {
    setActiveProfile(profileName);
    logActivity(`Switched active profile context to: "${profileName}"`, profileName, 'info');
  };

  const handleQuickLock = () => {
    if (vaultUnlocked) {
      setVaultUnlocked(false);
      logActivity('Vault locked via quick-action', activeProfile, 'info');
    } else {
      setTab('vault');
    }
  };

  const tabLabels = {
    dashboard: 'Dashboard',
    documents: 'Upload & Vault Hub',
    search: 'AI Search',
    assistant: 'AI Assistant',
    vault: 'Secure Vault',
    emergency: 'Emergency Kit'
  };

  return (
    <div className="app-shell">
      
      {/* Mobile overlay */}
      <div 
        className={`sidebar-overlay ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Sidebar Panel */}
      <aside className={`sidebar-container ${mobileMenuOpen ? 'is-open' : ''}`}>
        
        {/* Brand Logo */}
        <div style={{
          padding: '22px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '11px',
            background: 'linear-gradient(135deg, var(--color-primary), #7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: '0 0 18px rgba(99,102,241,0.4)',
            flexShrink: 0
          }}>
            <ShieldCheck size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', fontWeight: '800', lineHeight: 1 }}>
              SmartDoc <span style={{ color: 'var(--color-secondary)' }}>AI</span>
            </h1>
            <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Digital ID Vault
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`nav-item ${tab === item.id ? 'active' : ''}`}
            >
              <span style={{ 
                color: tab === item.id ? 'var(--color-primary)' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center'
              }}>
                {item.icon}
              </span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.gemini && (
                <span style={{
                  fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.04em',
                  background: 'linear-gradient(135deg, #6366f1, #14b8a6)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  border: '1px solid rgba(99,102,241,0.3)', borderRadius: '4px',
                  padding: '1px 4px'
                }}>
                  AI
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Gemini Badge */}
        <div style={{
          margin: '0 12px 8px',
          padding: '10px 12px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(20,184,166,0.05))',
          border: '1px solid rgba(99,102,241,0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Sparkles size={13} color="var(--color-primary)" />
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: '700', color: 'var(--text-primary)' }}>Powered by Gemini</div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Google AI · gemini-2.5-flash</div>
          </div>
        </div>

        {/* Local Sandbox Notice */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.04)',
          fontSize: '0.7rem',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
        }}>
          <Globe size={12} color="var(--color-emerald)" />
          <span>Local Sandbox · E2E Encrypted</span>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="main-content-wrapper">
        
        {/* Top Header Bar */}
        <header style={{
          height: '64px',
          backgroundColor: 'rgba(9, 13, 22, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-glass)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          position: 'sticky',
          top: 0,
          zIndex: 80
        }}>
          {/* Mobile Menu Toggle */}
          <button 
            className="mobile-toggle-btn btn btn-ghost"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ padding: '8px' }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Page Title */}
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: '700' }}>
              {tabLabels[tab] ?? tab}
            </h2>
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            
            {/* Profile Switcher */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              border: '1px solid var(--border-glass)',
              padding: '5px 10px', borderRadius: '20px',
              background: 'rgba(255,255,255,0.02)'
            }}>
              <Users size={13} color="var(--text-secondary)" />
              <select 
                value={activeProfile} 
                onChange={(e) => handleProfileChange(e.target.value)}
                style={{
                  background: 'transparent', border: 'none',
                  color: 'var(--text-primary)', fontSize: '0.78rem',
                  fontWeight: '600', outline: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)'
                }}
              >
                <option value="Self" style={{ background: 'var(--bg-secondary)' }}>Self (Neeraj)</option>
                <option value="Sarah" style={{ background: 'var(--bg-secondary)' }}>Sarah (Spouse)</option>
                <option value="Leo" style={{ background: 'var(--bg-secondary)' }}>Leo (Child)</option>
              </select>
            </div>

            {/* Quick Lock */}
            <button 
              className="btn btn-secondary" 
              onClick={handleQuickLock}
              style={{
                padding: '6px 12px', fontSize: '0.72rem', gap: '5px',
                borderColor: vaultUnlocked ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)',
                color: vaultUnlocked ? 'var(--color-emerald)' : 'var(--color-rose)',
                background: vaultUnlocked ? 'rgba(16, 185, 129, 0.05)' : 'rgba(244, 63, 94, 0.05)'
              }}
            >
              {vaultUnlocked ? <Unlock size={13} /> : <Lock size={13} />}
              <span>{vaultUnlocked ? 'Decrypted' : 'Locked'}</span>
            </button>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                style={{
                  background: 'transparent', border: 'none',
                  color: 'var(--text-primary)', cursor: 'pointer',
                  padding: '6px', position: 'relative', display: 'flex'
                }}
              >
                <Bell size={19} />
                {activeAlerts.length > 0 && (
                  <span style={{
                    position: 'absolute', top: '3px', right: '3px',
                    width: '7px', height: '7px', borderRadius: '50%',
                    backgroundColor: 'var(--color-rose)',
                    boxShadow: '0 0 6px var(--color-rose)'
                  }} />
                )}
              </button>

              {showNotifications && (
                <div className="glass-panel" style={{
                  position: 'absolute', right: 0, top: '44px',
                  width: '310px', padding: '14px',
                  maxHeight: '340px', overflowY: 'auto',
                  zIndex: 99, boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>Compliance Alerts</div>
                    <span className="badge badge-rose" style={{ fontSize: '0.58rem' }}>{activeAlerts.length} Active</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    {activeAlerts.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        ✅ All documents are compliant!
                      </div>
                    ) : (
                      activeAlerts.map(alert => (
                        <div key={alert.id} style={{
                          padding: '9px 11px', borderRadius: '7px',
                          background: 'rgba(255,255,255,0.02)',
                          borderLeft: `3px solid ${alert.color}`,
                          fontSize: '0.73rem'
                        }}>
                          <div style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '2px' }}>{alert.title}</div>
                          <div style={{ color: 'var(--text-secondary)' }}>{alert.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main style={{
          flex: 1,
          padding: '28px 32px',
          maxWidth: '1300px',
          width: '100%',
          margin: '0 auto',
          animation: 'fadeIn 0.3s ease'
        }}>
          {tab === 'dashboard' && <Dashboard setTab={setTab} />}
          {tab === 'documents' && <DocumentHub />}
          {tab === 'search' && <AISearch />}
          {tab === 'assistant' && <AIAssistant />}
          {tab === 'vault' && <Vault />}
          {tab === 'emergency' && <EmergencyKit />}
        </main>
      </div>



    </div>
  );
};

export default App;
