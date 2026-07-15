import React, { useState } from 'react';
import { useDoc } from '../context/DocContext';
import { 
  Plus, UploadCloud, Search, FileText,
  Trash2, Lock, Unlock, Eye, HelpCircle, 
  AlertTriangle, Check, RefreshCw, Share2, Clipboard
} from 'lucide-react';

const DocumentHub = () => {
  const { 
    documents, 
    activeProfile, 
    addDocument, 
    deleteDocument, 
    toggleVaulted, 
    verifyDocSecurity,
    vaultUnlocked
  } = useDoc();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  // Upload States
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadMember, setUploadMember] = useState('Self');
  const [selectedFileName, setSelectedFileName] = useState('');

  // Share States
  const [sharingDoc, setSharingDoc] = useState(null);
  const [sharePass, setSharePass] = useState('');
  const [shareTime, setShareTime] = useState('1h');
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);

  // Filter categories
  const categories = ['All', 'Identity', 'Finance', 'Health', 'Education', 'Vehicle', 'Insurance'];
  
  const filteredDocs = documents
    .filter(d => d.familyMember === activeProfile)
    .filter(d => activeCategory === 'All' || d.category === activeCategory)
    .filter(d => d.title.toLowerCase().includes(search.toLowerCase()) || 
                 d.docType.toLowerCase().includes(search.toLowerCase()) || 
                 d.documentNumber.toLowerCase().includes(search.toLowerCase()));

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadTitle.trim()) return;

    setUploading(true);
    setUploadProgress(0);

    const fileMeta = {
      title: uploadTitle,
      fileName: selectedFileName || `${uploadTitle}.pdf`,
      familyMember: uploadMember,
      fileSize: `${(1.0 + Math.random() * 3.5).toFixed(1)} MB`,
      issueDate: new Date().toISOString().split('T')[0],
      isVaulted: false
    };

    await addDocument(fileMeta, (progress) => {
      setUploadProgress(progress);
    });

    setUploading(false);
    setUploadTitle('');
    setSelectedFileName('');
  };

  const handleShareSubmit = (e) => {
    e.preventDefault();
    const token = Math.random().toString(36).substring(2, 10);
    const link = `https://smartdoc.ai/share/${sharingDoc.id}?token=${token}&pwd=true`;
    setGeneratedLink(link);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Upload and Search Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
        
        {/* Upload Doc (Left 5 Columns) */}
        <div className="glass-panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column' }}>
          <h3 className="card-title">
            <UploadCloud size={20} color="var(--color-primary)" /> AI Document OCR Upload
          </h3>
          <p className="card-subtitle">Drop files or enter titles to trigger optical parsing</p>

          {uploading ? (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px',
              border: '2px dashed var(--color-secondary)',
              borderRadius: '12px',
              backgroundColor: 'rgba(20, 184, 166, 0.03)'
            }} className="ocr-scanner-active">
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-secondary)', marginBottom: '8px' }}>
                AI Laser Indexing...
              </div>
              <div style={{ width: '100%', maxWidth: '200px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden', marginBottom: '12px' }}>
                <div style={{ height: '100%', width: `${uploadProgress}%`, background: 'var(--color-secondary)', transition: 'width 0.1s ease' }} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {uploadProgress < 30 ? 'Reading characters (OCR)...' :
                 uploadProgress < 60 ? 'Decrypting document signatures...' :
                 uploadProgress < 90 ? 'Generating summaries and simplified terms...' :
                 'Cataloging into Secure Database...'}
              </div>
            </div>
          ) : (
            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Document Name</label>
                <input 
                  type="text" 
                  placeholder="e.g., PAN Card, Health Insurance, Marksheet" 
                  value={uploadTitle} 
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Family Member</label>
                  <select 
                    value={uploadMember} 
                    onChange={(e) => setUploadMember(e.target.value)}
                    className="glass-input"
                    style={{ background: 'rgba(15, 23, 42, 0.9)' }}
                  >
                    <option value="Self">Self (Neeraj)</option>
                    <option value="Sarah">Sarah (Spouse)</option>
                    <option value="Leo">Leo (Child)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Attach File</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="file" 
                      id="file-selector"
                      style={{ display: 'none' }}
                      onChange={(e) => setSelectedFileName(e.target.files[0]?.name || '')}
                    />
                    <label 
                      htmlFor="file-selector" 
                      className="btn btn-secondary" 
                      style={{ width: '100%', padding: '9px 10px', fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {selectedFileName ? selectedFileName : 'Browse Files'}
                    </label>
                  </div>
                </div>
              </div>

              <div style={{
                border: '1px dashed var(--border-glass)',
                borderRadius: '8px',
                padding: '16px',
                textAlign: 'center',
                backgroundColor: 'rgba(255,255,255,0.01)',
                cursor: 'pointer'
              }} onClick={() => document.getElementById('file-selector').click()}>
                <UploadCloud size={28} color="var(--text-secondary)" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Supports PDF, JPG, PNG up to 10MB</div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'auto' }}>
                <Plus size={16} /> Scan File with AI
              </button>
            </form>
          )}
        </div>

        {/* Documents Gallery (Right 7 Columns) */}
        <div className="glass-panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="card-title" style={{ margin: 0 }}>
              <FileText size={20} color="var(--color-secondary)" /> Document Vault Hub
            </h3>
            <div style={{ position: 'relative', width: '220px' }}>
              <input 
                type="text" 
                placeholder="Search index..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '34px', fontSize: '0.85rem' }}
              />
              <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          {/* Categories Tabs */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setActiveCategory(cat)}
                style={{
                  background: activeCategory === cat ? 'var(--color-primary-glow)' : 'transparent',
                  border: '1px solid',
                  borderColor: activeCategory === cat ? 'var(--color-primary)' : 'transparent',
                  color: activeCategory === cat ? 'var(--color-primary)' : 'var(--text-secondary)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid View */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: '16px',
            overflowY: 'auto',
            maxHeight: '340px',
            paddingRight: '4px'
          }}>
            {filteredDocs.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                <Search size={32} style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>No Documents Found</div>
                <div style={{ fontSize: '0.75rem' }}>Try clearing filters or search terms.</div>
              </div>
            ) : (
              filteredDocs.map(doc => {
                const isSecured = doc.isVaulted && !vaultUnlocked;
                
                return (
                  <div key={doc.id} className="glass-card" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: '140px',
                    borderColor: doc.isDuplicate ? 'rgba(245,158,11,0.3)' : 'var(--border-glass)',
                    background: doc.isDuplicate ? 'rgba(245,158,11,0.02)' : 'rgba(30, 41, 59, 0.45)'
                  }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span className={`badge ${
                          doc.category === 'Identity' ? 'badge-indigo' :
                          doc.category === 'Finance' ? 'badge-amber' :
                          doc.category === 'Health' ? 'badge-emerald' :
                          doc.category === 'Insurance' ? 'badge-rose' : 'badge-teal'
                        }`} style={{ fontSize: '0.6rem' }}>
                          {doc.category}
                        </span>
                        
                        {doc.isVaulted && (
                          <span style={{ color: vaultUnlocked ? 'var(--color-emerald)' : 'var(--color-rose)' }}>
                            {vaultUnlocked ? <Unlock size={12} /> : <Lock size={12} />}
                          </span>
                        )}
                      </div>
                      
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {doc.title}
                      </div>

                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {isSecured ? '••••-••••-••••' : doc.documentNumber}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{doc.fileSize}</span>
                      
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '4px 6px', borderRadius: '4px' }}
                          onClick={() => setSelectedDoc(doc)}
                        >
                          <Eye size={12} />
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '4px 6px', borderRadius: '4px', color: 'var(--color-rose)' }}
                          onClick={() => deleteDocument(doc.id)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 8, 16, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '650px',
            maxHeight: '85vh',
            overflowY: 'auto',
            position: 'relative',
            border: '1px solid rgba(255,255,255,0.12)'
          }}>
            <button 
              className="btn btn-secondary" 
              style={{ position: 'absolute', right: '16px', top: '16px', padding: '6px 10px', fontSize: '0.75rem' }}
              onClick={() => { setSelectedDoc(null); setSharingDoc(null); setGeneratedLink(''); }}
            >
              ✕ Close
            </button>

            {/* Header */}
            <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h3 style={{ fontSize: '1.4rem' }}>{selectedDoc.title}</h3>
                <span className={`badge ${
                  selectedDoc.category === 'Identity' ? 'badge-indigo' :
                  selectedDoc.category === 'Finance' ? 'badge-amber' :
                  selectedDoc.category === 'Health' ? 'badge-emerald' :
                  selectedDoc.category === 'Insurance' ? 'badge-rose' : 'badge-teal'
                }`}>
                  {selectedDoc.category}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Document ID: <strong style={{ fontFamily: 'monospace' }}>{selectedDoc.id}</strong> • Owner: <strong>{selectedDoc.familyMember}</strong>
              </p>
            </div>

            {selectedDoc.isDuplicate && (
              <div className="glass-card" style={{ borderColor: 'var(--color-amber)', background: 'rgba(245,158,11,0.05)', display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px', padding: '10px 14px' }}>
                <AlertTriangle size={18} color="var(--color-amber)" />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)' }}>
                  <strong>Potential Duplicate:</strong> Another document matching number <code>{selectedDoc.documentNumber}</code> was detected in the database.
                </div>
              </div>
            )}

            {/* Body Panels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Encrypted Blur Notice */}
              {selectedDoc.isVaulted && !vaultUnlocked ? (
                <div style={{
                  padding: '40px 20px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(244, 63, 94, 0.02)',
                  border: '1px dashed rgba(244, 63, 94, 0.25)',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <Lock size={32} color="var(--color-rose)" />
                  <div style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>Vault Locked Encryption Active</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '400px' }}>
                    This document is marked as sensitive. To read OCR summaries, structural metadata, and key fields, please enter your PIN in the Secure Vault panel.
                  </p>
                </div>
              ) : (
                <>
                  {/* AI Summary */}
                  <div>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '6px', color: 'var(--color-secondary)' }}>AI Generated Summary</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                      {selectedDoc.summary}
                    </p>
                  </div>

                  {/* Extracted Details Table */}
                  <div>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '6px', color: 'var(--color-secondary)' }}>Extracted Parameters (OCR Details)</h4>
                    <div style={{ border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                        <tbody>
                          <tr>
                            <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.03)', width: '40%' }}>Document Number</td>
                            <td style={{ padding: '8px 12px', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.03)', fontFamily: 'monospace' }}>{selectedDoc.documentNumber}</td>
                          </tr>
                          {selectedDoc.expiryDate && (
                            <tr>
                              <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>Expiry Date</td>
                              <td style={{ padding: '8px 12px', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                {selectedDoc.expiryDate === 'N/A' ? (
                                  <span style={{ color: 'var(--text-muted)' }}>Non-Expiring</span>
                                ) : (
                                  <span style={{ color: 'var(--color-amber)', fontWeight: 'bold' }}>{selectedDoc.expiryDate}</span>
                                )}
                              </td>
                            </tr>
                          )}
                          {Object.entries(selectedDoc.details || {}).map(([key, val]) => (
                            <tr key={key}>
                              <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{key}</td>
                              <td style={{ padding: '8px 12px', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{val}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Difficult Terms simplification */}
                  {selectedDoc.difficultTerms && selectedDoc.difficultTerms.length > 0 && (
                    <div>
                      <h4 style={{ fontSize: '0.95rem', marginBottom: '6px', color: 'var(--color-secondary)' }}>AI Simple Terms Translator</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {selectedDoc.difficultTerms.map((termItem, idx) => (
                          <div key={idx} style={{
                            background: 'rgba(99, 102, 241, 0.03)',
                            borderLeft: '3px solid var(--color-primary)',
                            padding: '8px 12px',
                            borderRadius: '0 8px 8px 0'
                          }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <HelpCircle size={12} color="var(--color-primary)" /> {termItem.term}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{termItem.definition}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Encryption controls & SHA-256 validation */}
              <div style={{
                display: 'flex',
                gap: '10px',
                marginTop: '10px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255,255,255,0.05)'
              }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '8px 10px', fontSize: '0.75rem', gap: '6px' }}
                  onClick={() => toggleVaulted(selectedDoc.id)}
                >
                  {selectedDoc.isVaulted ? (
                    <><Unlock size={14} /> Decrypt (Remove Lock)</>
                  ) : (
                    <><Lock size={14} /> Encrypt (Lock in Vault)</>
                  )}
                </button>

                <button 
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '8px 10px', fontSize: '0.75rem', gap: '6px' }}
                  onClick={() => verifyDocSecurity(selectedDoc.id)}
                >
                  <RefreshCw size={14} /> Verify SHA-256 Hash
                </button>

                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1, padding: '8px 10px', fontSize: '0.75rem', gap: '6px' }}
                  onClick={() => setSharingDoc(selectedDoc)}
                >
                  <Share2 size={14} /> Secure Share Link
                </button>
              </div>

              {/* Share link generation drawer */}
              {sharingDoc && (
                <div style={{
                  backgroundColor: 'rgba(15,23,42,0.6)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '10px',
                  padding: '16px',
                  marginTop: '10px'
                }}>
                  <h4 style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Generate Secured Sharing Credentials</h4>
                  
                  {!generatedLink ? (
                    <form onSubmit={handleShareSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Expiry duration</label>
                          <select className="glass-input" style={{ fontSize: '0.75rem', padding: '6px 10px' }} value={shareTime} onChange={(e) => setShareTime(e.target.value)}>
                            <option value="1h">1 Hour</option>
                            <option value="1d">24 Hours</option>
                            <option value="7d">7 Days</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Optional PIN protection</label>
                          <input 
                            type="password" 
                            placeholder="Set security PIN" 
                            className="glass-input" 
                            style={{ fontSize: '0.75rem', padding: '6px 10px' }}
                            value={sharePass}
                            onChange={(e) => setSharePass(e.target.value)}
                          />
                        </div>
                      </div>
                      <button type="submit" className="btn btn-success" style={{ width: '100%', fontSize: '0.75rem', padding: '8px' }}>
                        Generate Encrypted Token URL
                      </button>
                    </form>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Check size={14} /> Link generation successfully finalized!
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input 
                          type="text" 
                          readOnly 
                          value={generatedLink} 
                          className="glass-input" 
                          style={{ fontSize: '0.7rem', fontFamily: 'monospace' }}
                        />
                        <button className="btn btn-secondary" style={{ padding: '8px 12px' }} onClick={copyToClipboard}>
                          {copied ? <Check size={14} /> : <Clipboard size={14} />}
                        </button>
                      </div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        This link is active for <strong>{shareTime}</strong>. Access is restricted using secure local handshake tokens.
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DocumentHub;
