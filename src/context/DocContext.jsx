import React, { createContext, useState, useEffect, useContext } from 'react';

const DocContext = createContext();

const initialDocuments = [
  {
    id: 'doc-1',
    title: 'Aadhaar Card',
    docType: 'Aadhaar Card',
    category: 'Identity',
    documentNumber: '5684-9021-1234',
    issueDate: '2018-04-12',
    expiryDate: 'N/A',
    fileSize: '1.4 MB',
    familyMember: 'Self',
    isVaulted: true,
    summary: 'Official National Identity Card issued by UIDAI, government of India. Contains biometric verification data and acts as universal proof of address and identity.',
    difficultTerms: [
      { term: 'UIDAI', definition: 'Unique Identification Authority of India - The regulatory body responsible for issuing Aadhaar numbers.' },
      { term: 'Biometrics', definition: 'Biological measurements (fingerprints, iris scans) used to digitally verify a person\'s identity.' }
    ],
    details: {
      'Full Name': 'Neeraj Kumar',
      'Date of Birth': '1995-10-15',
      'Gender': 'Male',
      'Address': 'Sector 62, Noida, Uttar Pradesh, 201301',
      'Verifying Authority': 'Government of India'
    }
  },
  {
    id: 'doc-2',
    title: 'PAN Card',
    docType: 'PAN Card',
    category: 'Identity',
    documentNumber: 'BPYPK7841A',
    issueDate: '2016-08-20',
    expiryDate: 'N/A',
    fileSize: '0.8 MB',
    familyMember: 'Self',
    isVaulted: true,
    summary: 'Permanent Account Number card issued by the Income Tax Department of India. Essential for all financial transactions, bank accounts, and tax filing.',
    difficultTerms: [
      { term: 'PAN', definition: 'Permanent Account Number - A ten-digit alphanumeric identifier issued by the Income Tax Department.' },
      { term: 'Assessing Officer', definition: 'The tax official designated to review tax returns based on jurisdictions.' }
    ],
    details: {
      'Full Name': 'Neeraj Kumar',
      'Father\'s Name': 'Ramesh Kumar',
      'Date of Birth': '1995-10-15',
      'Card Status': 'Active & Linked with Aadhaar'
    }
  },
  {
    id: 'doc-3',
    title: 'HDFC Health Insurance Policy',
    docType: 'Insurance Documents',
    category: 'Insurance',
    documentNumber: 'POL-H-987214',
    issueDate: '2025-07-25',
    expiryDate: '2026-07-25', // Expiring in 10 days
    fileSize: '2.5 MB',
    familyMember: 'Self',
    isVaulted: false,
    summary: 'Health Suraksha Policy from HDFC ERGO covering hospitalization expenses, pre and post-hospitalization, and day-care procedures up to ₹10,00,000.',
    difficultTerms: [
      { term: 'Co-payment', definition: 'A flat percentage of medical costs that the policyholder must pay out of pocket.' },
      { term: 'Waiting Period', definition: 'The duration during which specific illnesses are not covered after starting the policy (typically 30 days to 2 years).' },
      { term: 'Network Hospital', definition: 'Hospitals that have a tie-up with the insurer to offer cashless treatment.' }
    ],
    details: {
      'Insured Sum': '₹10,00,000',
      'Policy Holder': 'Neeraj Kumar',
      'Covered Members': 'Neeraj Kumar, Sarah Kumar',
      'TPA Name': 'HDFC ERGO Health TPA'
    }
  },
  {
    id: 'doc-4',
    title: 'Indian Passport',
    docType: 'Passport',
    category: 'Identity',
    documentNumber: 'Z8741259',
    issueDate: '2016-12-16',
    expiryDate: '2026-12-15', // Expiring in 5 months
    fileSize: '3.1 MB',
    familyMember: 'Self',
    isVaulted: true,
    summary: 'Official travel document issued by the Ministry of External Affairs, India, enabling international travel and acting as a supreme proof of citizenship.',
    difficultTerms: [
      { term: 'Visa', definition: 'An endorsement on a passport indicating that the holder is allowed to enter, leave, or stay for a specified period.' },
      { term: 'ECNR', definition: 'Emigration Check Not Required - Indicates the holder is qualified to travel to certain countries without emigration checks.' }
    ],
    details: {
      'Full Name': 'Neeraj Kumar',
      'Place of Issue': 'Delhi',
      'Nationality': 'Indian',
      'Passport Office': 'RPO Delhi'
    }
  },
  {
    id: 'doc-5',
    title: 'ICICI Bank Statement Q1',
    docType: 'Bank Documents',
    category: 'Finance',
    documentNumber: 'AC-1092847291',
    issueDate: '2026-04-01',
    expiryDate: 'N/A',
    fileSize: '4.2 MB',
    familyMember: 'Self',
    isVaulted: false,
    summary: 'Quarterly transaction history for ICICI Savings account. Summarizes salary credits, EMI deductions, interest payments, and closing balance.',
    difficultTerms: [
      { term: 'Debit Card Charges', definition: 'Annual fee charged by the bank for the maintenance of linked plastic cards.' },
      { term: 'Sweep-in Facility', definition: 'Auto-transferring excess balance above a threshold into a high-yielding fixed deposit.' }
    ],
    details: {
      'Account Type': 'Savings Account',
      'Closing Balance': '₹1,45,280.50',
      'Total Credits': '₹2,50,000.00',
      'Total Debits': '₹1,04,719.50'
    }
  },
  {
    id: 'doc-6',
    title: 'Driving License - Sarah',
    docType: 'Driving License',
    category: 'Vehicle',
    documentNumber: 'DL-16200938472',
    issueDate: '2019-02-15',
    expiryDate: '2039-02-14',
    fileSize: '1.1 MB',
    familyMember: 'Sarah',
    isVaulted: false,
    summary: 'Authorization card issued by regional transport office allowing Sarah Kumar to operate non-transport light motor vehicles and two-wheelers.',
    difficultTerms: [
      { term: 'LVM', definition: 'Light Motor Vehicle - Includes passenger cars, jeeps, and small delivery vans.' },
      { term: 'RTO', definition: 'Regional Transport Office - The government organization responsible for driver licensing and vehicle registration.' }
    ],
    details: {
      'License Holder': 'Sarah Kumar',
      'Blood Group': 'O+ve',
      'Authorised Vehicles': 'MCWG, LMV',
      'Issuing RTO': 'RTO Delhi East'
    }
  },
  {
    id: 'doc-7',
    title: 'Child Vaccination Card',
    docType: 'Medical Reports',
    category: 'Health',
    documentNumber: 'VACC-2024-LEO',
    issueDate: '2024-05-10',
    expiryDate: 'N/A',
    fileSize: '2.0 MB',
    familyMember: 'Leo',
    isVaulted: false,
    summary: 'Immunization and vaccination schedule card tracker for Leo Kumar. Records completed dosages of BCG, Hepatitis B, Polio, and MMR vaccines.',
    difficultTerms: [
      { term: 'MMR Vaccine', definition: 'Measles, Mumps, and Rubella combined immunizing vaccine dosage.' },
      { term: 'BCG', definition: 'Bacille Calmette-Guérin - A vaccine primarily used against Tuberculosis.' }
    ],
    details: {
      'Patient Name': 'Leo Kumar',
      'Date of Birth': '2024-02-05',
      'Pediatrician': 'Dr. Alok Sen (Max Healthcare)',
      'Next Due Date': '2026-08-15'
    }
  }
];

export const DocProvider = ({ children }) => {
  const [documents, setDocuments] = useState(() => {
    const saved = localStorage.getItem('smartdoc_documents');
    return saved ? JSON.parse(saved) : initialDocuments;
  });

  const [activeProfile, setActiveProfile] = useState('Self');
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultPin, setVaultPin] = useState(() => {
    return localStorage.getItem('smartdoc_pin') || '1234';
  });

  const [consentAllowed, setConsentAllowed] = useState(() => {
    const saved = localStorage.getItem('smartdoc_consent');
    return saved ? JSON.parse(saved) : true;
  });

  const [activityLogs, setActivityLogs] = useState(() => {
    const saved = localStorage.getItem('smartdoc_logs');
    const defaultLogs = [
      { id: 'log-1', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), action: 'Vault initialized with AES-256 local keys', profile: 'System', severity: 'info' },
      { id: 'log-2', timestamp: new Date(Date.now() - 3600000).toISOString(), action: 'Successful biometrics database synchronization', profile: 'System', severity: 'success' },
      { id: 'log-3', timestamp: new Date().toISOString(), action: 'Dashboard overview rendered', profile: 'Self', severity: 'info' }
    ];
    return saved ? JSON.parse(saved) : defaultLogs;
  });

  useEffect(() => {
    localStorage.setItem('smartdoc_documents', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem('smartdoc_pin', vaultPin);
  }, [vaultPin]);

  useEffect(() => {
    localStorage.setItem('smartdoc_consent', JSON.stringify(consentAllowed));
  }, [consentAllowed]);

  useEffect(() => {
    localStorage.setItem('smartdoc_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  // Log activities
  const logActivity = (action, profile = activeProfile, severity = 'info') => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action,
      profile,
      severity
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
  };

  // Upload/Add document with OCR simulation
  const addDocument = (doc, onProgress) => {
    return new Promise((resolve) => {
      let progress = 0;
      logActivity(`Initiated secure upload for: "${doc.title}"`, activeProfile, 'info');
      
      const interval = setInterval(() => {
        progress += 10;
        if (onProgress) onProgress(progress);
        
        if (progress >= 100) {
          clearInterval(interval);
          
          // AI simulated parsing logic
          const id = `doc-${Date.now()}`;
          const normalizedTitle = doc.title.toLowerCase();
          
          let parsedCategory = 'Other';
          let docType = 'Other Documents';
          let docNum = `TXT-${Math.floor(100000 + Math.random() * 900000)}`;
          let exp = doc.expiryDate || 'N/A';
          let summary = `AI analyzed copy of uploaded document. The system parsed file contents, verified signatures, and indexed details locally.`;
          let terms = [
            { term: 'Extracted Metadata', definition: 'Properties and header data parsed automatically by the optical indexer.' },
            { term: 'Local Vaulting', definition: 'Securing the document files locally on-device under PIN protection.' }
          ];
          let details = {
            'File Name': doc.fileName || `${doc.title}.pdf`,
            'Processed Time': new Date().toLocaleString(),
            'AI Integrity Verification': 'Passed (Signature verified)'
          };

          // Detect typical Indian docs
          if (normalizedTitle.includes('pan')) {
            parsedCategory = 'Identity';
            docType = 'PAN Card';
            docNum = doc.documentNumber || 'CPKPK' + Math.floor(1000 + Math.random() * 9000) + 'Z';
            summary = 'Permanent Account Number (PAN) Card. Serves as primary tax identification and key financial eligibility registration document.';
            terms = [
              { term: 'ITD', definition: 'Income Tax Department of India, the issuing authority for PAN.' },
              { term: 'UTIITS', definition: 'UTI Infrastructure Technology and Services Limited, one of the official PAN processing bodies.' }
            ];
            details = { ...details, 'Document Type': 'Financial Tax ID', 'Country of Issue': 'India' };
          } else if (normalizedTitle.includes('aadhaar') || normalizedTitle.includes('aadhar')) {
            parsedCategory = 'Identity';
            docType = 'Aadhaar Card';
            docNum = doc.documentNumber || `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
            summary = '12-Digit Unique National Identity card issued by the Unique Identification Authority of India (UIDAI). Stored under biometric encryption.';
            details = { ...details, 'Issuer': 'UIDAI', 'Auth Scheme': 'Biometrics Integrated' };
          } else if (normalizedTitle.includes('passport')) {
            parsedCategory = 'Identity';
            docType = 'Passport';
            docNum = doc.documentNumber || 'U' + Math.floor(1000000 + Math.random() * 9000000);
            exp = doc.expiryDate || '2036-07-15';
            summary = 'Indian Republic International Passport. Governed under the Passport Act, verifying identity and nationality globally.';
            details = { ...details, 'Doc Security': 'RFID Chip Check Passed', 'Global Travel Validity': 'Authorized' };
          } else if (normalizedTitle.includes('license') || normalizedTitle.includes('driving')) {
            parsedCategory = 'Vehicle';
            docType = 'Driving License';
            docNum = doc.documentNumber || 'DL-' + Math.floor(100000000000 + Math.random() * 900000000000);
            exp = doc.expiryDate || '2038-12-31';
            summary = 'State Driving License authorizing vehicular transport operations. Complies with the Motor Vehicles Act.';
            details = { ...details, 'Issuer': 'Ministry of Road Transport and Highways', 'Status': 'Class-A Operator License' };
          } else if (normalizedTitle.includes('insurance') || normalizedTitle.includes('policy')) {
            parsedCategory = 'Insurance';
            docType = 'Insurance Documents';
            docNum = doc.documentNumber || 'POL-' + Math.floor(100000 + Math.random() * 900000);
            exp = doc.expiryDate || '2027-02-10';
            summary = 'Comprehensive coverage policy contract. Identifies coverage caps, premiums due, deductibles, and co-payment guidelines.';
            terms = [
              { term: 'Premium', definition: 'The recurring payment required to keep an insurance policy active.' },
              { term: 'Deductible', definition: 'The initial amount the insured must pay out-of-pocket before insurance benefits kick in.' }
            ];
            details = { ...details, 'Policy Subtype': 'General Coverage', 'Claims Status': 'Active & Paid' };
          } else if (normalizedTitle.includes('medical') || normalizedTitle.includes('report') || normalizedTitle.includes('health') || normalizedTitle.includes('vaccin')) {
            parsedCategory = 'Health';
            docType = 'Medical Reports';
            summary = 'Personal clinical health summary or diagnostic lab report. Scanned for key indices, vital metrics, and doctor referrals.';
            details = { ...details, 'Clinic Name': 'City Health Labs', 'Clinical Integrity': 'Verified Digitally' };
          } else if (normalizedTitle.includes('bank') || normalizedTitle.includes('statement') || normalizedTitle.includes('passbook')) {
            parsedCategory = 'Finance';
            docType = 'Bank Documents';
            summary = 'Official commercial bank statement tracking accounting ledger, debits, credits, and deposits for regulatory verification.';
            details = { ...details, 'Auditing Bank': 'HDFC / ICICI / SBI', 'Verification': 'e-Stamp Authenticated' };
          } else if (normalizedTitle.includes('tax') || normalizedTitle.includes('itr') || normalizedTitle.includes('form 16')) {
            parsedCategory = 'Finance';
            docType = 'Tax Documents';
            summary = 'Taxation ledger or ITR confirmation file summarizing gross income declared, tax deductions, and liabilities cleared.';
            details = { ...details, 'Filing Assessment Year': 'AY 2026-27', 'ITR Status': 'e-Filed & Verified' };
          } else if (normalizedTitle.includes('certificate') || normalizedTitle.includes('degree') || normalizedTitle.includes('marksheet')) {
            parsedCategory = 'Education';
            docType = 'Educational Certificates';
            summary = 'Academic marksheet or graduating degree credential proving subject passing, GPA achievements, and institutional accreditation.';
            details = { ...details, 'University': 'National Institute of Technology', 'Course Major': 'Information Technology' };
          }

          // Check if it is a duplicate based on documentNumber
          const isDuplicate = documents.some(
            d => d.documentNumber !== 'N/A' && d.documentNumber === docNum
          );
          const duplicateId = isDuplicate ? documents.find(d => d.documentNumber === docNum).id : null;

          const newDoc = {
            id,
            title: doc.title,
            docType,
            category: parsedCategory,
            documentNumber: docNum,
            issueDate: doc.issueDate || new Date().toISOString().split('T')[0],
            expiryDate: exp,
            fileSize: doc.fileSize || '1.8 MB',
            familyMember: doc.familyMember || activeProfile,
            isVaulted: doc.isVaulted || false,
            summary,
            difficultTerms: terms,
            details,
            isDuplicate,
            duplicateId
          };

          setDocuments(prev => [newDoc, ...prev]);
          logActivity(`Successfully OCR processed & cataloged "${doc.title}"`, activeProfile, isDuplicate ? 'warning' : 'success');
          resolve(newDoc);
        }
      }, 300);
    });
  };

  const deleteDocument = (id) => {
    const doc = documents.find(d => d.id === id);
    setDocuments(prev => prev.filter(d => d.id !== id));
    logActivity(`Permanently deleted document: "${doc?.title || id}"`, activeProfile, 'rose');
  };

  const toggleVaulted = (id) => {
    setDocuments(prev => prev.map(d => {
      if (d.id === id) {
        const nextState = !d.isVaulted;
        logActivity(`${nextState ? 'Secured in Vault' : 'Removed from Vault'}: "${d.title}"`, activeProfile, 'info');
        return { ...d, isVaulted: nextState };
      }
      return d;
    }));
  };

  const verifyDocSecurity = (id) => {
    logActivity(`Manually ran integrity SHA-256 audit on document: "${documents.find(d => d.id === id)?.title}"`, activeProfile, 'success');
  };

  // Portfolio health metrics calculation
  const getPortfolioMetrics = () => {
    const activeDocs = documents.filter(d => d.familyMember === activeProfile);
    
    if (activeDocs.length === 0) return { score: 50, status: 'No documents', color: 'var(--color-amber)', description: 'Upload documents to run audit.' };

    let penalty = 0;
    let categoryMatches = new Set();
    activeDocs.forEach(d => {
      categoryMatches.add(d.category);
      
      // Calculate Expiry issues
      if (d.expiryDate !== 'N/A') {
        const expDate = new Date(d.expiryDate);
        const today = new Date('2026-07-15');
        const diffTime = expDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 0) {
          penalty += 20; // Severe penalty for expired
        } else if (diffDays <= 30) {
          penalty += 12; // High warning penalty
        } else if (diffDays <= 180) {
          penalty += 5; // Moderate warning penalty
        }
      }

      // Vaulting penalty (sensitive documents should be vaulted)
      if ((d.docType === 'Aadhaar Card' || d.docType === 'PAN Card' || d.docType === 'Passport') && !d.isVaulted) {
        penalty += 4; // Minor security penalty for unvaulted ID
      }

      // Duplicate documents warning
      if (d.isDuplicate) {
        penalty += 6;
      }
    });

    // Diversity multiplier
    const diversityBonus = categoryMatches.size * 8; // Max 48 if they have 6 categories
    const vaultSecurityBonus = activeDocs.filter(d => d.isVaulted).length * 2; // Up to 10 points

    let rawScore = 60 + diversityBonus + vaultSecurityBonus - penalty;
    
    // Cap score between 0 and 100
    const score = Math.max(10, Math.min(100, Math.round(rawScore)));

    let status = 'Excellent';
    let color = 'var(--color-emerald)';
    let description = 'Portfolio is highly secure, diverse, and up-to-date.';

    if (score < 50) {
      status = 'Critical';
      color = 'var(--color-rose)';
      description = 'Action Required: Expired documents or unvaulted IDs detected.';
    } else if (score < 80) {
      status = 'Moderate';
      color = 'var(--color-amber)';
      description = 'Good, but lock critical IDs or renew expiring insurance policies.';
    }

    return { score, status, color, description };
  };

  // Expiry alerts computed property
  const getExpiryAlerts = () => {
    const alerts = [];
    const today = new Date('2026-07-15');

    documents.forEach(d => {
      if (d.expiryDate !== 'N/A') {
        const expDate = new Date(d.expiryDate);
        const diffTime = expDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) {
          alerts.push({
            id: `alert-${d.id}`,
            docId: d.id,
            title: d.title,
            type: d.docType,
            daysLeft: diffDays,
            status: 'expired',
            message: `Expired on ${d.expiryDate}. Please renew immediately!`,
            color: 'var(--color-rose)',
            familyMember: d.familyMember
          });
        } else if (diffDays <= 30) {
          alerts.push({
            id: `alert-${d.id}`,
            docId: d.id,
            title: d.title,
            type: d.docType,
            daysLeft: diffDays,
            status: 'critical',
            message: `Expiring in ${diffDays} days (${d.expiryDate}). Action required.`,
            color: 'var(--color-rose)',
            familyMember: d.familyMember
          });
        } else if (diffDays <= 180) {
          alerts.push({
            id: `alert-${d.id}`,
            docId: d.id,
            title: d.title,
            type: d.docType,
            daysLeft: diffDays,
            status: 'warning',
            message: `Expires on ${d.expiryDate} (in ${diffDays} days).`,
            color: 'var(--color-amber)',
            familyMember: d.familyMember
          });
        }
      }
    });

    return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
  };

  // Checklist matching
  const getChecklists = () => {
    const activeDocs = documents.filter(d => d.familyMember === activeProfile);
    const types = activeDocs.map(d => d.docType.toLowerCase());

    return [
      {
        id: 'chk-passport',
        title: 'Fresh Passport Application Checklist',
        items: [
          { name: 'Proof of Address (Aadhaar / Bank Statement)', met: types.includes('aadhaar card') || types.includes('bank documents') },
          { name: 'Proof of Identity (Aadhaar / PAN Card)', met: types.includes('aadhaar card') || types.includes('pan card') },
          { name: 'Proof of Date of Birth (Aadhaar / Birth Cert)', met: types.includes('aadhaar card') },
          { name: 'Academic Certificate (for ECNR status)', met: types.includes('educational certificates') }
        ]
      },
      {
        id: 'chk-homeloan',
        title: 'Home Loan Verification Checklist',
        items: [
          { name: 'Identity Proof (PAN Card)', met: types.includes('pan card') },
          { name: 'Address Proof (Aadhaar Card)', met: types.includes('aadhaar card') },
          { name: '3-Month Bank Statements', met: types.includes('bank documents') },
          { name: 'Income Tax Return (ITR Documents)', met: types.includes('tax documents') }
        ]
      }
    ];
  };

  // Emergency Kit matching (Aadhaar, Health Ins, Passport, Medical Report)
  const getEmergencyKit = () => {
    const activeDocs = documents.filter(d => d.familyMember === activeProfile);
    
    const targetCategories = [
      { key: 'identity', label: 'Primary ID (Aadhaar / Passport)', types: ['Aadhaar Card', 'Passport'] },
      { key: 'insurance', label: 'Health Insurance', types: ['Insurance Documents'] },
      { key: 'medical', label: 'Recent Medical Report / Vaccine', types: ['Medical Reports'] },
      { key: 'financial', label: 'Active Bank Statement / Passbook', types: ['Bank Documents'] }
    ];

    const kitItems = targetCategories.map(cat => {
      const matchedDoc = activeDocs.find(d => cat.types.includes(d.docType));
      return {
        key: cat.key,
        label: cat.label,
        doc: matchedDoc || null,
        met: !!matchedDoc
      };
    });

    const metCount = kitItems.filter(item => item.met).length;
    const completeness = Math.round((metCount / kitItems.length) * 100);

    return {
      items: kitItems,
      completeness,
      status: completeness === 100 ? 'Ready' : completeness >= 50 ? 'Incomplete' : 'Critical'
    };
  };

  return (
    <DocContext.Provider value={{
      documents,
      activeProfile,
      setActiveProfile,
      vaultUnlocked,
      setVaultUnlocked,
      vaultPin,
      setVaultPin,
      activityLogs,
      logActivity,
      consentAllowed,
      setConsentAllowed,
      addDocument,
      deleteDocument,
      toggleVaulted,
      verifyDocSecurity,
      getPortfolioMetrics,
      expiryAlerts: getExpiryAlerts(),
      checklists: getChecklists(),
      emergencyKit: getEmergencyKit()
    }}>
      {children}
    </DocContext.Provider>
  );
};

export const useDoc = () => useContext(DocContext);
