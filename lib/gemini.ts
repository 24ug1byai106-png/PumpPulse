// ==================================================
// PUMP PULSE AI BUSINESS ANALYST & CHAT AGENT
// Server-only Groq API (llama-3.3-70b-versatile) & Google Gemini API integrations
// ==================================================

import { GoogleGenAI } from '@google/genai';

export interface RecommendationItem {
  title: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  supporting_metric: string;
  suggested_action: string;
}

export interface AIAnalysisResponse {
  executive_summary: string;
  key_findings: string[];
  risks: string[];
  opportunities: string[];
  recommendations: RecommendationItem[];
  priority_actions: string[];
}

export interface AIChatResponse {
  answer: string;
  supporting_metrics: string[];
  recommendations: string[];
}

const SYSTEM_INSTRUCTION = `You are an expert petrol pump business analyst.
Analyze only the verified business data provided.
Never invent numerical values.
Clearly distinguish facts from recommendations.
Identify important trends, risks, opportunities and operational issues.
Provide practical actions that a petrol pump owner or manager can take.`;

/**
 * Calls Groq OpenAI-compatible Chat Completions API with ultra-fast Llama-3.3-70B model.
 */
async function callGroqApi(systemPrompt: string, userPrompt: string, apiKey: string): Promise<any> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API returned HTTP ${res.status}: ${errText}`);
  }

  const json = await res.json();
  const content = json.choices?.[0]?.message?.content || '';
  return JSON.parse(content);
}

/**
 * Invokes Groq / Gemini AI to perform structured executive business analysis.
 */
export async function analyzeBusinessDataWithGemini(
  metricsContext: Record<string, any>
): Promise<AIAnalysisResponse> {
  const groqKey = process.env.GROQ_API_KEY || (process.env.GEMINI_API_KEY?.startsWith('gsk_') ? process.env.GEMINI_API_KEY : undefined);
  const geminiKey = process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('gsk_') ? process.env.GEMINI_API_KEY : undefined;

  const defaultFallback: AIAnalysisResponse = {
    executive_summary: `Business operations summary based on current station metrics: Total revenue of ₹${(
      metricsContext.totalRevenue || 0
    ).toLocaleString()} recorded across ${metricsContext.totalTransactions || 0} transactions. Total volume sold: ${(
      metricsContext.totalVolume || 0
    ).toLocaleString()} L (Petrol: ${(metricsContext.petrolVolume || 0).toLocaleString()} L, Diesel: ${(
      metricsContext.dieselVolume || 0
    ).toLocaleString()} L). Gross margin stands at ₹${(metricsContext.grossMargin || 0).toLocaleString()}.`,
    key_findings: [
      `Petrol sales contributed ₹${(metricsContext.petrolRevenue || 0).toLocaleString()} (${metricsContext.petrolShare || 0}% of volume).`,
      `Diesel sales contributed ₹${(metricsContext.dieselRevenue || 0).toLocaleString()} (${metricsContext.dieselShare || 0}% of volume).`,
      `Average transaction ticket size: ₹${metricsContext.avgTransactionValue || 0}.`,
    ],
    risks: metricsContext.anomaliesCount
      ? [`${metricsContext.anomaliesCount} operational/financial anomalies detected in recent days.`]
      : ['Monitor tank stock levels to prevent stockouts during demand spikes.'],
    opportunities: [
      'Increase lubricant store cross-selling during peak evening commute hours.',
      'Optimize fleet customer credit terms to improve cash flow velocity.',
    ],
    recommendations: [
      {
        title: 'Tank Stock Replenishment Priority',
        priority: 'HIGH',
        reason: `Current diesel stock (${metricsContext.dieselCurrentStock || 0} L) covers ~${
          metricsContext.dieselDaysRemaining || 0
        } days of operation.`,
        supporting_metric: `Diesel Days Remaining: ${metricsContext.dieselDaysRemaining || 0} days`,
        suggested_action: 'Place fuel delivery purchase order immediately to maintain safe threshold.',
      },
    ],
    priority_actions: [
      'Verify shift end-of-day meter variances.',
      'Schedule fuel delivery order for low-level tanks.',
    ],
  };

  const userPrompt = `Perform a comprehensive petrol pump business analysis on the following verified operational data:
${JSON.stringify(metricsContext, null, 2)}

Respond EXACTLY with a JSON object matching this schema:
{
  "executive_summary": "string",
  "key_findings": ["string"],
  "risks": ["string"],
  "opportunities": ["string"],
  "recommendations": [
    {
      "title": "string",
      "priority": "HIGH" | "MEDIUM" | "LOW",
      "reason": "string",
      "supporting_metric": "string",
      "suggested_action": "string"
    }
  ],
  "priority_actions": ["string"]
}`;

  // 1. Try Groq API if key is present
  if (groqKey) {
    try {
      const parsed = await callGroqApi(SYSTEM_INSTRUCTION, userPrompt, groqKey);
      if (parsed.executive_summary && Array.isArray(parsed.recommendations)) {
        return parsed as AIAnalysisResponse;
      }
    } catch (err) {
      console.error('Groq API analysis error, attempting Gemini/fallback:', err);
    }
  }

  // 2. Try Gemini API if key is present
  if (geminiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '';
      const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanedText) as AIAnalysisResponse;

      if (parsed.executive_summary && Array.isArray(parsed.recommendations)) {
        return parsed;
      }
    } catch (err) {
      console.error('Gemini API analysis error, falling back to structured default:', err);
    }
  }

  return defaultFallback;
}

/**
 * Invokes Groq / Gemini AI for "Ask Your Business Data" natural language Q&A.
 */
export async function chatWithBusinessData(
  question: string,
  verifiedContext: Record<string, any>
): Promise<AIChatResponse> {
  const groqKey = process.env.GROQ_API_KEY || (process.env.GEMINI_API_KEY?.startsWith('gsk_') ? process.env.GEMINI_API_KEY : undefined);
  const geminiKey = process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('gsk_') ? process.env.GEMINI_API_KEY : undefined;

  const defaultFallback: AIChatResponse = {
    answer: `Based on your station metrics: Total revenue is ₹${(
      verifiedContext.totalRevenue || 0
    ).toLocaleString()} with ${verifiedContext.totalVolume || 0} Litres sold (Petrol: ${
      verifiedContext.petrolVolume || 0
    } L, Diesel: ${verifiedContext.dieselVolume || 0} L). Top payment mode is ${
      verifiedContext.topPaymentMethod || 'UPI'
    }.`,
    supporting_metrics: [
      `Total Revenue: ₹${(verifiedContext.totalRevenue || 0).toLocaleString()}`,
      `Total Fuel Volume: ${(verifiedContext.totalVolume || 0).toLocaleString()} L`,
      `Gross Margin: ₹${(verifiedContext.grossMargin || 0).toLocaleString()}`,
    ],
    recommendations: [
      'Maintain daily shift meter logs to ensure 100% financial reconciliation precision.',
    ],
  };

  const userPrompt = `User Question: "${question}"

Verified Station Context Data:
${JSON.stringify(verifiedContext, null, 2)}

Provide an accurate, concise answer based ONLY on the verified data. Do not fabricate numerical values.
Respond in valid JSON:
{
  "answer": "string",
  "supporting_metrics": ["string"],
  "recommendations": ["string"]
}`;

  // 1. Try Groq API
  if (groqKey) {
    try {
      const parsed = await callGroqApi(SYSTEM_INSTRUCTION, userPrompt, groqKey);
      if (parsed.answer && Array.isArray(parsed.supporting_metrics)) {
        return parsed as AIChatResponse;
      }
    } catch (err) {
      console.error('Groq Chat API error, attempting Gemini/fallback:', err);
    }
  }

  // 2. Try Gemini API
  if (geminiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '';
      const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanedText) as AIChatResponse;

      if (parsed.answer && Array.isArray(parsed.supporting_metrics)) {
        return parsed;
      }
    } catch (err) {
      console.error('Gemini Chat API error:', err);
    }
  }

  return defaultFallback;
}
