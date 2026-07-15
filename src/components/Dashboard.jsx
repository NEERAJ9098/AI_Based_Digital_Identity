import React from 'react';
import { useDoc } from '../context/DocContext';
import { 
  FileText, Shield, AlertTriangle, CheckCircle2, 
  XCircle, Clock, ArrowRight, ShieldAlert,
  Sliders, UserCheck, Lock, Unlock
} from 'lucide-react';

const Dashboard = ({ setTab }) => {
  const { 
    documents, 
    activeProfile, 
    getPortfolioMetrics, 
    expiryAlerts, 
    checklists, 
    emergencyKit,
    activityLogs,
    vaultUnlocked
  } = useDoc();

  const { score, status, color, description } = getPortfolioMetrics();
  const profileDocs = documents.filter(d => d.familyMember === activeProfile);
  
  // Calculate category distribution
  const categories = ['Identity', 'Finance', 'Health', 'Education', 'Vehicle', 'Insurance'];
  const catCounts = categories.reduce((acc, cat) => {
    acc[cat] = profileDocs.filter(d => d.category === cat).length;
    return acc;
  }, {});

  const totalCatDocs = Object.values(catCounts).reduce((a, b) => a + b, 0);

  // SVG chart helper parameters
  const chartWidth = 320;
  const chartHeight = 160;
  const barWidth = 30;
  const barGap = 16;
  const maxVal = Math.max(...Object.values(catCounts), 1);

  // Expiry stats
  const expiredDocs = expiryAlerts.filter(a => a.familyMember === activeProfile && a.status === 'expired').length;
  const criticalDocs = expiryAlerts.filter(a => a.familyMember === activeProfile && a.status === 'critical').length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(20, 184, 166, 0.05) 100%)',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid rgba(99, 102, 241, 0.2)'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>
            Welcome back, {activeProfile === 'Self' ? 'Neeraj' : activeProfile}
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', fontSize: '0.95rem' }}>
            SmartDoc AI audit is complete. Your documents are secured locally with AES-256 state encryption and fully indexed for natural language searching.
          </p>
        </div>
        <div style={{
          position: 'absolute',
          right: '-20px',
          bottom: '-30px',
          opacity: 0.1,
          pointerEvents: 'none'
        }}>
          <Shield size={180} color="var(--color-primary)" />
        </div>
      </div>

      {/* Stats Widgets */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px'
      }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-primary-glow)', color: 'var(--color-primary)' }}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Documents</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{profileDocs.length}</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: vaultUnlocked ? 'var(--color-emerald-glow)' : 'var(--color-rose-glow)', color: vaultUnlocked ? 'var(--color-emerald)' : 'var(--color-rose)' }}>
            {vaultUnlocked ? <Unlock size={24} /> : <Lock size={24} />}
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Secure Vault Status</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: vaultUnlocked ? 'var(--color-emerald)' : 'var(--color-rose)' }}>
              {vaultUnlocked ? 'UNLOCKED' : 'LOCKED'}
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-amber-glow)', color: 'var(--color-amber)' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Critical Expirations</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: expiredDocs + criticalDocs > 0 ? 'var(--color-rose)' : 'var(--text-primary)' }}>
              {expiredDocs + criticalDocs}
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-secondary-glow)', color: 'var(--color-secondary)' }}>
            <UserCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Emergency Kit Status</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: emergencyKit.completeness === 100 ? 'var(--color-emerald)' : 'var(--color-amber)' }}>
              {emergencyKit.completeness}% Ready
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        
        {/* Left Column: Health score and Analytics */}
        <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {/* Health Score Gauge */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', justifyContent: 'center' }}>
              <h3 className="card-title" style={{ width: '100%', justifyContent: 'flex-start' }}>
                <Shield size={20} color="var(--color-primary)" /> AI Document Health Score
              </h3>
              <div style={{ position: 'relative', margin: '20px 0' }}>
                <svg width="150" height="150">
                  <circle cx="75" cy="75" r="65" stroke="rgba(255,255,255,0.05)" strokeWidth="12" fill="none" />
                  <circle cx="75" cy="75" r="65" stroke={color} strokeWidth="12" fill="none"
                    strokeDasharray={2 * Math.PI * 65}
                    strokeDashoffset={2 * Math.PI * 65 * (1 - score / 100)}
                    strokeLinecap="round"
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease' }}
                  />
                </svg>
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '2.2rem', fontWeight: '800', color: color }}>{score}</span>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold' }}>{status}</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                {description}
              </p>
              <button className="btn btn-secondary" style={{ width: '100%', marginTop: '12px', fontSize: '0.8rem' }} onClick={() => setTab('vault')}>
                <Sliders size={14} /> Run Comprehensive Security Audit
              </button>
            </div>

            {/* Document distribution analytics */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 className="card-title">
                  <Sliders size={20} color="var(--color-secondary)" /> Category Analytics
                </h3>
                <p className="card-subtitle">AI audit of document type distribution</p>
              </div>

              {/* Custom SVG Bar Chart */}
              <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
                <svg width={chartWidth} height={chartHeight}>
                  {categories.map((cat, idx) => {
                    const count = catCounts[cat];
                    const barHeight = (count / maxVal) * (chartHeight - 40);
                    const x = 30 + idx * (barWidth + barGap);
                    const y = chartHeight - barHeight - 20;

                    return (
                      <g key={cat}>
                        <rect 
                          x={x} 
                          y={y} 
                          width={barWidth} 
                          height={barHeight} 
                          fill="url(#indigo-teal-grad)" 
                          rx="4" 
                          style={{ transition: 'height 0.5s ease, y 0.5s ease' }}
                        />
                        {count > 0 && (
                          <text x={x + barWidth / 2} y={y - 6} fill="var(--text-primary)" fontSize="10" textAnchor="middle" fontWeight="bold">
                            {count}
                          </text>
                        )}
                        <text x={x + barWidth / 2} y={chartHeight - 4} fill="var(--text-secondary)" fontSize="9" textAnchor="middle">
                          {cat.slice(0, 3)}
                        </text>
                      </g>
                    );
                  })}
                  <defs>
                    <linearGradient id="indigo-teal-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="var(--color-primary)" />
                      <stop offset="100%" stopColor="var(--color-secondary)" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '4px' }}>
                Total Cataloged: <strong>{totalCatDocs}</strong> documents
              </div>
            </div>
          </div>

          {/* AI Checklist Cards */}
          <div className="glass-panel">
            <h3 className="card-title">
              <CheckCircle2 size={20} color="var(--color-emerald)" /> AI Checklist Matching
            </h3>
            <p className="card-subtitle">Real-time compliance tracking against national document guidelines</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginTop: '12px' }}>
              {checklists.map(chk => {
                const metItems = chk.items.filter(i => i.met).length;
                const progress = Math.round((metItems / chk.items.length) * 100);
                
                return (
                  <div key={chk.id} className="glass-card" style={{ padding: '16px', background: 'rgba(15,23,42,0.4)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontSize: '0.95rem', fontWeight: '600' }}>{chk.title}</div>
                      <span className={`badge ${progress === 100 ? 'badge-emerald' : 'badge-amber'}`}>{progress}%</span>
                    </div>
                    <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden', marginBottom: '12px' }}>
                      <div style={{ height: '100%', width: `${progress}%`, background: progress === 100 ? 'var(--color-emerald)' : 'var(--color-amber)', transition: 'width 0.4s ease' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {chk.items.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                          {item.met ? (
                            <CheckCircle2 size={14} color="var(--color-emerald)" style={{ flexShrink: 0 }} />
                          ) : (
                            <XCircle size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                          )}
                          <span style={{ color: item.met ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Expirations and Activity logs */}
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Expiry Alerts Cards */}
          <div className="glass-panel">
            <h3 className="card-title">
              <ShieldAlert size={20} color="var(--color-rose)" /> Expiry & Renewal Alerts
            </h3>
            <p className="card-subtitle">Active dates tracked by SmartDoc AI</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '315px', overflowY: 'auto', paddingRight: '4px' }}>
              {expiryAlerts.filter(a => a.familyMember === activeProfile).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
                  <CheckCircle2 size={36} color="var(--color-emerald)" style={{ marginBottom: '10px' }} />
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>All Clear!</div>
                  <div style={{ fontSize: '0.75rem' }}>No pending renewals detected.</div>
                </div>
              ) : (
                expiryAlerts.filter(a => a.familyMember === activeProfile).map(alert => (
                  <div key={alert.id} className="glass-card" style={{
                    borderColor: alert.status === 'expired' || alert.status === 'critical' ? 'rgba(244,63,94,0.3)' : 'rgba(245,158,11,0.3)',
                    background: alert.status === 'expired' || alert.status === 'critical' ? 'rgba(244,63,94,0.03)' : 'rgba(245,158,11,0.03)',
                    padding: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{alert.title}</span>
                      <span className="badge" style={{
                        backgroundColor: alert.status === 'expired' || alert.status === 'critical' ? 'var(--color-rose-glow)' : 'var(--color-amber-glow)',
                        color: alert.status === 'expired' || alert.status === 'critical' ? 'var(--color-rose)' : 'var(--color-amber)',
                        fontSize: '0.65rem'
                      }}>
                        {alert.daysLeft <= 0 ? 'EXPIRED' : `${alert.daysLeft} DAYS LEFT`}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{alert.message}</div>
                    <button className="btn btn-primary" style={{ width: '100%', padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }} onClick={() => setTab('documents')}>
                      Renew Now <ArrowRight size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Activity Logs */}
          <div className="glass-panel">
            <h3 className="card-title">
              <Clock size={20} color="var(--text-secondary)" /> Security Activity Logs
            </h3>
            <p className="card-subtitle">Local crypto audits tracker</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activityLogs.slice(0, 4).map(log => (
                <div key={log.id} style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                  <div style={{ marginTop: '2px' }}>
                    {log.severity === 'success' && <div className="dot-glow-emerald" />}
                    {log.severity === 'warning' && <div className="dot-glow-amber" />}
                    {log.severity === 'rose' && <div className="dot-glow-rose" />}
                    {log.severity === 'info' && <div className="dot-glow-indigo" />}
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-primary)', lineHeight: '1.2' }}>{log.action}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginTop: '2px' }}>
                      {new Date(log.timestamp).toLocaleTimeString()} • User: {log.profile}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: '12px', fontSize: '0.75rem' }} onClick={() => setTab('vault')}>
              View Full Logs
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
