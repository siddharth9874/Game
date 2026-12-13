import { metric } from '@vercel/functions';
import { env } from 'node:process';

interface ShareSubmission {
  workspace: string;
  email: string;
  website?: string;
}

export interface ShareApiRequest {
  method?: string;
  body?: unknown;
}

export interface ShareApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ShareApiResponse;
  json(body: unknown): void;
}

type SubmissionOutcome =
  | 'success'
  | 'invalid'
  | 'not_configured'
  | 'misconfigured'
  | 'upstream_error'
  | 'error'
  | 'method_not_allowed';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseShareSubmission(body: unknown): ShareSubmission | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null;

  const { workspace, email, website } = body as Record<string, unknown>;
  if (typeof workspace !== 'string' || typeof email !== 'string') return null;

  const normalizedWorkspace = workspace.trim();
  const normalizedEmail = email.trim();
  if (
    normalizedWorkspace.length === 0 ||
    normalizedWorkspace.length > 120 ||
    normalizedEmail.length === 0 ||
    normalizedEmail.length > 254 ||
    !emailPattern.test(normalizedEmail)
  ) {
    return null;
  }

  let normalizedWebsite: string | undefined;
  if (typeof website === 'string') {
    const trimmedSite = website.trim();
    if (trimmedSite.length > 0 && trimmedSite.length <= 200) {
      normalizedWebsite = trimmedSite;
    }
  }

  return normalizedWebsite
    ? { workspace: normalizedWorkspace, email: normalizedEmail, website: normalizedWebsite }
    : { workspace: normalizedWorkspace, email: normalizedEmail };
}

export default async function handler(req: ShareApiRequest, res: ShareApiResponse): Promise<void> {
  const startedAt = performance.now();
  let outcome: SubmissionOutcome = 'error';

  try {
    if (req.method !== 'POST') {
      outcome = 'method_not_allowed';
      res.setHeader('Allow', 'POST');
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    const submission = parseShareSubmission(req.body);
    if (!submission) {
      outcome = 'invalid';
      res.status(400).json({ error: 'Enter a valid workspace and email.' });
      return;
    }

    const webhookValue = env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (!webhookValue) {
      outcome = 'not_configured';
      res.status(503).json({ error: 'Google Sheets is not configured yet. Please try again later.' });
      return;
    }

    let webhookUrl: URL;
    try {
      webhookUrl = new URL(webhookValue);
    } catch {
      outcome = 'misconfigured';
      res.status(503).json({ error: 'Sharing is not configured correctly. Please try again later.' });
      return;
    }

    if (webhookUrl.protocol !== 'https:') {
      outcome = 'misconfigured';
      res.status(503).json({ error: 'Sharing is not configured correctly. Please try again later.' });
      return;
    }

    let webhookResponse: globalThis.Response;
    try {
      webhookResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      console.error('Google Sheets webhook fetch failed.');
      outcome = 'upstream_error';
      res.status(502).json({ error: 'We could not save your details. Please try again later.' });
      return;
    }

    if (!webhookResponse.ok) {
      console.error('Google Sheets webhook returned status:', webhookResponse.status);
      outcome = 'upstream_error';
      res.status(502).json({ error: 'We could not save your details. Please try again later.' });
      return;
    }

    let webhookResult: unknown;
    try {
      webhookResult = await webhookResponse.json();
    } catch {
      outcome = 'upstream_error';
      res.status(502).json({ error: 'We could not save your details. Please try again later.' });
      return;
    }

    if (
      typeof webhookResult !== 'object' ||
      webhookResult === null ||
      !('ok' in webhookResult) ||
      webhookResult.ok !== true
    ) {
      outcome = 'upstream_error';
      res.status(502).json({ error: 'We could not save your details. Please try again later.' });
      return;
    }

    outcome = 'success';
    res.status(200).json({ ok: true });
  } finally {
    metric('jammie.share.submissions', 1, { outcome });
    metric('jammie.share.duration_ms', performance.now() - startedAt, { outcome });
  }
}
