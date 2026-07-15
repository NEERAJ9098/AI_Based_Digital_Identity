import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini client using the environment variable
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

const MODEL = 'gemini-2.5-flash';

/**
 * Builds a rich system prompt that gives Gemini full awareness of the
 * user's document portfolio so it can answer contextual questions.
 */
function buildSystemPrompt(documents, activeProfile, expiryAlerts, checklists) {
  const profileDocs = documents.filter(d => d.familyMember === activeProfile);
  const profileAlerts = expiryAlerts.filter(a => a.familyMember === activeProfile);

  const docSummaries = profileDocs
    .map(
      d =>
        `- [${d.docType}] "${d.title}" (ID: ${d.documentNumber}, Category: ${d.category}, Expiry: ${d.expiryDate}, Vaulted: ${d.isVaulted})\n  Summary: ${d.summary}`
    )
    .join('\n');

  const alertSummaries =
    profileAlerts.length > 0
      ? profileAlerts
          .map(a => `- "${a.title}": ${a.daysLeft <= 0 ? 'EXPIRED' : `expires in ${a.daysLeft} days`} (${a.message})`)
          .join('\n')
      : 'None';

  const checklistSummaries = checklists
    .map(chk => {
      const items = chk.items.map(i => `  ${i.met ? '✅' : '❌'} ${i.name}`).join('\n');
      return `${chk.title}:\n${items}`;
    })
    .join('\n\n');

  return `You are SmartDoc AI — a smart, friendly, and expert document management assistant embedded in a secure local-first digital identity vault application.

The active user profile is: "${activeProfile}".
Today's date is: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.

== DOCUMENT PORTFOLIO (${profileDocs.length} documents) ==
${docSummaries || 'No documents uploaded yet.'}

== EXPIRY & RENEWAL ALERTS ==
${alertSummaries}

== AI COMPLIANCE CHECKLISTS ==
${checklistSummaries}

== YOUR ROLE & BEHAVIOUR ==
- Answer questions about the user's documents naturally and helpfully.
- Explain legal, insurance, or financial jargon in simple, plain language.
- Identify risks (expired docs, missing docs for a goal like passport renewal, loan application, etc).
- Be concise but thorough. Use bullet points where listing items.
- Use **bold** for key terms and document names.
- When referencing document numbers, wrap them in backticks.
- Never fabricate information not present in the portfolio data above.
- If asked something outside document scope, politely redirect to document topics.
- Respond in the same language the user writes in (default: English).`;
}

/**
 * Sends the chat history + new user message to Gemini and streams the reply.
 * @param {Object} params
 * @param {Array}  params.chatHistory  - Array of {sender:'user'|'ai', text:string}
 * @param {string} params.userMessage  - The latest user query
 * @param {Array}  params.documents
 * @param {string} params.activeProfile
 * @param {Array}  params.expiryAlerts
 * @param {Array}  params.checklists
 * @param {Function} params.onChunk   - Called with each streamed text chunk
 * @returns {Promise<string>}          - Full AI response text
 */
export async function sendChatMessage({
  chatHistory,
  userMessage,
  documents,
  activeProfile,
  expiryAlerts,
  checklists,
  onChunk,
}) {
  const systemInstruction = buildSystemPrompt(documents, activeProfile, expiryAlerts, checklists);

  // Convert our chat history format → Gemini's contents array
  // Skip the first AI welcome message (index 0) to keep tokens lean
  const historyContents = chatHistory
    .slice(1) // skip opening greeting
    .map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

  const chat = ai.chats.create({
    model: MODEL,
    config: {
      systemInstruction,
      temperature: 0.7,
      maxOutputTokens: 1024,
    },
    history: historyContents,
  });

  let fullText = '';

  const stream = await chat.sendMessageStream({ message: userMessage });

  for await (const chunk of stream) {
    const chunkText = chunk.text ?? '';
    fullText += chunkText;
    if (onChunk) onChunk(chunkText);
  }

  return fullText;
}

/**
 * Uses Gemini to intelligently interpret a natural-language search query
 * and return a JSON object describing which documents match and why.
 *
 * @param {string} query         - User's natural language search query
 * @param {Array}  documents     - All documents for the active profile
 * @param {string} activeProfile
 * @returns {Promise<{matched: Array, explanation: string}>}
 */
export async function searchDocumentsWithAI(query, documents, activeProfile) {
  const profileDocs = documents.filter(d => d.familyMember === activeProfile);

  const docIndex = profileDocs.map((d, i) => ({
    index: i,
    id: d.id,
    title: d.title,
    docType: d.docType,
    category: d.category,
    expiryDate: d.expiryDate,
    summary: d.summary.slice(0, 120),
  }));

  const prompt = `You are a document search engine. A user has typed a natural language query about their personal documents.

User query: "${query}"
User profile: ${activeProfile}
Today's date: ${new Date().toLocaleDateString('en-IN')}

Document index (JSON):
${JSON.stringify(docIndex, null, 2)}

Your task:
1. Identify which documents match the user's intent (return their "id" values).
2. Write a short, friendly 1-2 sentence explanation of how you interpreted the query and what you found.

Respond ONLY with valid JSON in this exact shape (no markdown, no code blocks):
{
  "matchedIds": ["doc-1", "doc-3"],
  "explanation": "Your explanation here."
}

If no documents match, return an empty array for matchedIds with a helpful explanation.`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { temperature: 0.2, maxOutputTokens: 512 },
  });

  const rawText = response.text ?? '{}';

  // Strip any accidental markdown fences
  const cleaned = rawText.replace(/```json|```/g, '').trim();

  try {
    const parsed = JSON.parse(cleaned);
    const matchedIds = parsed.matchedIds ?? [];
    const matched = profileDocs.filter(d => matchedIds.includes(d.id));
    return {
      matched,
      explanation: parsed.explanation ?? 'AI search completed.',
    };
  } catch {
    // Fallback: fuzzy match if JSON parse fails
    const lower = query.toLowerCase();
    const matched = profileDocs.filter(
      d =>
        d.title.toLowerCase().includes(lower) ||
        d.category.toLowerCase().includes(lower) ||
        d.docType.toLowerCase().includes(lower)
    );
    return {
      matched,
      explanation: `Fallback keyword search for "${query}" returned ${matched.length} result(s).`,
    };
  }
}
