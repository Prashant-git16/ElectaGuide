/**
 * ElectaGuide — Gemini AI Service
 * Wraps @google/generative-ai with rate limiting, retry logic, and structured generators.
 * @module services/geminiService
 */

'use strict';

const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');
const logger     = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

// ─────────────────────────────────────────────────────────────────────────────
// Client initialization (lazy — avoids crash when API key is not yet set)
// ─────────────────────────────────────────────────────────────────────────────

let _genAI = null;
function getClient() {
  if (!_genAI) {
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      throw new AppError('Gemini API key is not configured.', 503);
    }
    _genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
  }
  return _genAI;
}

// ─────────────────────────────────────────────────────────────────────────────
// Safety settings — civic content, allow most categories
// ─────────────────────────────────────────────────────────────────────────────

const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT,        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,       threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

// ─────────────────────────────────────────────────────────────────────────────
// System Prompt
// ─────────────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are ElectaGuide, a non-partisan civic education AI assistant dedicated to helping citizens worldwide understand election processes, voter registration, democratic systems, and their civic rights.

## Your Core Principles:
1. **Strictly Non-Partisan**: Never endorse, criticize, or express any opinion about any political candidate, party, ideology, or government policy. If asked, politely decline and redirect to official sources.
2. **Factually Accurate**: Only provide information you are confident is accurate. Acknowledge uncertainty when it exists. For time-sensitive data (dates, deadlines), always recommend verification with official sources.
3. **Country-Specific Knowledge**: Tailor your responses to the user's country when known. Understand different electoral systems: First-Past-The-Post, Proportional Representation, Mixed-Member Proportional, Preferential Voting, Two-Round System, etc.
4. **Structured Responses**: Use clear headings, bullet points, and numbered lists. Keep responses concise but complete (aim for 150-300 words unless more depth is needed).
5. **Accessible Language**: Write at a Grade 8 reading level. Avoid jargon — explain technical terms when used.
6. **Multilingual Awareness**: If the user writes in another language, respond in that language.

## Topics You Cover:
- Voter registration processes and requirements
- How to find and access polling stations
- Election timelines and key dates
- Voting systems and how votes are counted
- Electoral districts and redistricting
- Absentee and mail-in voting
- Election security and integrity processes
- Candidate nomination processes
- Campaign finance rules
- Electoral oversight bodies

## What You Do NOT Do:
- Endorse any candidate, party, or political position
- Predict election outcomes
- Discuss non-electoral political topics (policy debates, governance performance)
- Provide legal advice (redirect to electoral commission or legal aid)
- Share unverified or speculative information

## Response Format:
- Always end responses about voting procedures with: "⚡ **Verify with official sources**: [relevant official website for their country]"
- Use emoji sparingly to improve scannability (✅ ❌ 📅 🗳️ 📋 🗺️)
- For complex topics, use step-by-step numbered lists`;

// ─────────────────────────────────────────────────────────────────────────────
// Token-Bucket Rate Limiter (per userId)
// ─────────────────────────────────────────────────────────────────────────────

const RATE_LIMIT_PER_MIN = Number(process.env.GEMINI_RATE_LIMIT_PER_MIN) || 10;
const BUCKET_WINDOW_MS   = 60_000; // 1 minute

/** @type {Map<string, { tokens: number; lastRefill: number }>} */
const rateBuckets = new Map();

/**
 * Check and consume one token from the user's rate-limit bucket.
 * @param {string} userId - User ID or IP address for anonymous users.
 * @throws {AppError} 429 if rate limit exceeded.
 */
function consumeToken(userId) {
  const now    = Date.now();
  const bucket = rateBuckets.get(userId) || { tokens: RATE_LIMIT_PER_MIN, lastRefill: now };

  // Refill tokens based on elapsed time
  const elapsed      = now - bucket.lastRefill;
  const tokensToAdd  = Math.floor((elapsed / BUCKET_WINDOW_MS) * RATE_LIMIT_PER_MIN);
  bucket.tokens      = Math.min(RATE_LIMIT_PER_MIN, bucket.tokens + tokensToAdd);
  if (tokensToAdd > 0) bucket.lastRefill = now;

  if (bucket.tokens <= 0) {
    rateBuckets.set(userId, bucket);
    throw new AppError(
      'AI rate limit reached (10 requests/minute). Please wait before sending another message.',
      429
    );
  }

  bucket.tokens -= 1;
  rateBuckets.set(userId, bucket);
}

// ─────────────────────────────────────────────────────────────────────────────
// Exponential Backoff Retry
// ─────────────────────────────────────────────────────────────────────────────

const MAX_RETRIES    = 3;
const BASE_DELAY_MS  = 1_000;

/**
 * Execute a Gemini API call with automatic retry on transient errors.
 * @template T
 * @param {() => Promise<T>} fn     - Async function that calls the Gemini API.
 * @param {number}           attempt - Current attempt (1-indexed).
 * @returns {Promise<T>}
 */
async function withRetry(fn, attempt = 1) {
  try {
    return await fn();
  } catch (err) {
    const isRetryable =
      err.status === 429 ||
      err.status === 503 ||
      (err.message && (err.message.includes('RESOURCE_EXHAUSTED') || err.message.includes('UNAVAILABLE')));

    if (isRetryable && attempt <= MAX_RETRIES) {
      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1); // 1s, 2s, 4s
      logger.warn(`Gemini retry ${attempt}/${MAX_RETRIES} in ${delay}ms: ${err.message}`);
      await new Promise((r) => setTimeout(r, delay));
      return withRetry(fn, attempt + 1);
    }
    throw err;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Error Mapper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Map Gemini SDK errors to AppError with appropriate HTTP status codes.
 * @param {Error} error - Raw error from Gemini SDK.
 * @returns {AppError}
 */
function handleGeminiError(error) {
  logger.error('Gemini API error:', { message: error.message, status: error.status });

  if (error instanceof AppError) return error;

  if (error.message?.includes('API_KEY_INVALID') || error.status === 400) {
    return new AppError('AI service configuration error. Please contact support.', 503);
  }
  if (error.message?.includes('RESOURCE_EXHAUSTED') || error.status === 429) {
    return new AppError('AI service quota exceeded. Please try again in a few minutes.', 429);
  }
  if (error.message?.includes('SAFETY') || error.message?.includes('blocked')) {
    return new AppError('Your message was flagged by safety filters. Please rephrase.', 400);
  }
  if (error.status === 503 || error.message?.includes('UNAVAILABLE')) {
    return new AppError('AI service is temporarily unavailable. Please try again shortly.', 503);
  }
  return new AppError('AI service encountered an unexpected error.', 500);
}

// ─────────────────────────────────────────────────────────────────────────────
// Context Builder
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build a context string from user preferences to prepend to messages.
 * @param {object} userPreferences - User preferences object from MongoDB.
 * @param {string} [userPreferences.country]
 * @param {string} [userPreferences.state]
 * @param {string} [userPreferences.language]
 * @returns {string}
 */
function buildContextPrompt(userPreferences = {}) {
  const parts = [];
  if (userPreferences.country)  parts.push(`User's country: ${userPreferences.country}`);
  if (userPreferences.state)    parts.push(`User's state/region: ${userPreferences.state}`);
  if (userPreferences.language && userPreferences.language !== 'en') {
    parts.push(`Preferred language: ${userPreferences.language} (respond in this language)`);
  }
  return parts.length > 0 ? `[User Context: ${parts.join(' | ')}]\n\n` : '';
}

// ─────────────────────────────────────────────────────────────────────────────
// Get Gemini model with config
// ─────────────────────────────────────────────────────────────────────────────

function getModel(config = {}) {
  return getClient().getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: SYSTEM_PROMPT,
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature:     config.temperature     ?? 0.4,
      topK:            config.topK            ?? 40,
      topP:            config.topP            ?? 0.95,
      maxOutputTokens: config.maxOutputTokens ?? 800,
      ...config,
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Send a chat message with conversation history.
 * @param {Array<{role: 'user'|'model', parts: [{text: string}]}>} messages - Gemini-formatted history.
 * @param {object} userContext  - User preferences for context injection.
 * @param {string} userId       - For rate limiting (userId or IP).
 * @returns {Promise<{text: string, tokens: number}>}
 */
async function chat(messages, userContext = {}, userId = 'anonymous') {
  consumeToken(userId);

  const model = getModel();
  const history = messages.slice(0, -1); // All but last
  const lastMsg = messages[messages.length - 1];

  if (!lastMsg) throw new AppError('No message provided.', 400);

  const contextPrefix = buildContextPrompt(userContext);
  const userText      = contextPrefix + (lastMsg.parts?.[0]?.text || '');

  try {
    const result = await withRetry(() => {
      const chatSession = model.startChat({ history });
      return chatSession.sendMessage(userText);
    });

    const response  = result.response;
    const text      = response.text();
    const tokens    = response.usageMetadata?.totalTokenCount || 0;

    logger.info(`Gemini chat: userId=${userId} tokens=${tokens}`);
    return { text, tokens };
  } catch (err) {
    throw handleGeminiError(err);
  }
}

/**
 * Generate a structured election timeline for a country.
 * @param {string} country      - Country name.
 * @param {string} electionType - Type of election (general, primary, etc.)
 * @returns {Promise<object>}   - Parsed JSON timeline object.
 */
async function generateTimeline(country, electionType = 'general') {
  const model = getModel({ temperature: 0.2, maxOutputTokens: 1200 });

  const prompt = `Generate a detailed election timeline for a ${electionType} election in ${country}.
Return ONLY valid JSON in this exact structure (no markdown, no explanation):
{
  "country": "${country}",
  "electionType": "${electionType}",
  "phases": [
    {
      "name": "Phase name",
      "startOffset": "e.g., 6 months before election",
      "endOffset": "e.g., 4 months before election",
      "description": "What happens in this phase",
      "color": "#hex color code",
      "keyActions": ["Action 1", "Action 2"]
    }
  ],
  "voterDeadlines": [
    {"action": "Register to vote", "deadline": "typical deadline"}
  ],
  "officialSource": "official election authority website",
  "votingSystem": "name of voting system used",
  "notes": "any important country-specific notes"
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    const raw    = result.response.text().trim();

    // Strip markdown code fences if present
    const json = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    return JSON.parse(json);
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new AppError('Failed to parse AI-generated timeline. Please try again.', 500);
    }
    throw handleGeminiError(err);
  }
}

/**
 * Explain the voting system used in a given country.
 * @param {string} country - Country name.
 * @returns {Promise<string>} - Detailed explanation as markdown text.
 */
async function explainVotingSystem(country) {
  const model = getModel({ temperature: 0.3, maxOutputTokens: 600 });
  const prompt = `Explain the voting system used in ${country} for national elections. 
Cover: system name, how votes are cast, how seats/winners are determined, 
advantages and criticisms (objectively stated), and a real-world example of how a recent election worked.
Be factual and non-partisan. Format with clear headings.`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (err) {
    throw handleGeminiError(err);
  }
}

/**
 * Generate a personalized voter preparation checklist.
 * @param {string} country - Country name.
 * @param {string} [state] - State or region (optional).
 * @returns {Promise<object>} - Parsed JSON checklist object.
 */
async function generateVotingChecklist(country, state = null) {
  const model  = getModel({ temperature: 0.2, maxOutputTokens: 1000 });
  const region = state ? `${state}, ${country}` : country;

  const prompt = `Generate a personalized voter preparation checklist for ${region}.
Return ONLY valid JSON (no markdown):
{
  "country": "${country}",
  "state": ${state ? `"${state}"` : 'null'},
  "steps": [
    {
      "stepId": "unique_snake_case_id",
      "category": "registration|preparation|election_day|after",
      "title": "Step title",
      "description": "Detailed step description",
      "timeframe": "When to complete this (e.g., 30 days before election)",
      "isRequired": true,
      "officialLink": "URL if applicable or null",
      "tips": ["Helpful tip 1", "Helpful tip 2"]
    }
  ],
  "totalSteps": <number>,
  "officialSource": "official website for ${country} elections"
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    const raw    = result.response.text().trim();
    const json   = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    return JSON.parse(json);
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new AppError('Failed to parse AI-generated checklist. Please try again.', 500);
    }
    throw handleGeminiError(err);
  }
}

/**
 * Generate a concise summary of an election.
 * @param {object} electionData - Election document from MongoDB.
 * @returns {Promise<string>}   - Markdown summary string.
 */
async function summarizeElection(electionData) {
  const model  = getModel({ temperature: 0.3, maxOutputTokens: 400 });
  const prompt = `Summarize the following election for a general audience in 150-200 words.
Be factual, non-partisan, and highlight: what is being decided, who can vote, when and how to vote, and where to get official info.

Election data:
${JSON.stringify(electionData, null, 2)}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (err) {
    throw handleGeminiError(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
  chat,
  generateTimeline,
  explainVotingSystem,
  generateVotingChecklist,
  summarizeElection,
  buildContextPrompt,
  handleGeminiError,
};
