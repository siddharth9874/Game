import { GoogleGenAI } from '@google/genai';
import { env } from 'node:process';
import type { ShareApiRequest, ShareApiResponse } from './share';

const DOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export default async function handler(req: ShareApiRequest, res: ShareApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<string, unknown>;
  const companyName = typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 120) : '';
  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 254) : '';

  if (!companyName && !email) {
    res.status(400).json({ error: 'Provide a company name or email.' });
    return;
  }

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(200).json({ domain: null, companyName: companyName || null });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      'You identify a real company official website domain from a startup/company name or a founder email handle (including unique Gmail handles like "zepto.team@gmail.com" or "jammiehq@gmail.com").',
      `Company Name: ${companyName || '(none)'}`,
      `Email: ${email || '(none)'}`,
      'Rules:',
      '- Return ONLY valid JSON: {"domain": string | null, "companyName": string | null}',
      '- If you are confident which real company it is (e.g., Figma -> figma.com, Zepto -> zeptonow.com, Linear -> linear.app, Razorpay -> razorpay.com, Jammie -> jammie.ai), return its primary root domain without https:// or www.',
      '- If it is an unknown personal name or ambiguous, set "domain" to null. Never guess a random domain.',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0,
      },
    });

    const rawText = response.text?.trim() || '';
    const parsed = JSON.parse(rawText) as { domain?: unknown; companyName?: unknown };
    const rawDomain = typeof parsed.domain === 'string' ? parsed.domain.trim().toLowerCase().replace(/^www\./, '') : '';
    const validDomain = rawDomain && DOMAIN_PATTERN.test(rawDomain) ? rawDomain : null;
    const inferredName = typeof parsed.companyName === 'string' && parsed.companyName.trim()
      ? parsed.companyName.trim().slice(0, 80)
      : companyName || null;

    res.status(200).json({ domain: validDomain, companyName: inferredName });
  } catch {
    res.status(200).json({ domain: null, companyName: companyName || null });
  }
}
