import assert from 'node:assert/strict';
import test from 'node:test';
import handler, { parseShareSubmission, type ShareApiRequest, type ShareApiResponse } from '../api/share';

function createResponseMock() {
  const state = {
    statusCode: 0,
    body: undefined as unknown,
    headers: {} as Record<string, string>,
  };
  const response: ShareApiResponse = {
    setHeader(name: string, value: string) {
      state.headers[name] = value;
    },
    status(statusCode: number) {
      state.statusCode = statusCode;
      return this;
    },
    json(body: unknown) {
      state.body = body;
    },
  };

  return { response, state };
}

test('normalizes valid workspace and email values', () => {
  assert.deepEqual(
    parseShareSubmission({ workspace: '  Product team  ', email: '  alex@example.com  ' }),
    { workspace: 'Product team', email: 'alex@example.com' },
  );
  assert.deepEqual(
    parseShareSubmission({ workspace: 'Acme', email: 'founder@acme.com', website: '  https://acme.com  ' }),
    { workspace: 'Acme', email: 'founder@acme.com', website: 'https://acme.com' },
  );
});

test('rejects missing, invalid, and oversized share fields', () => {
  assert.equal(parseShareSubmission(null), null);
  assert.equal(parseShareSubmission({ workspace: 'Team', email: 'not-an-email' }), null);
  assert.equal(parseShareSubmission({ workspace: ' '.repeat(121), email: 'alex@example.com' }), null);
  assert.equal(parseShareSubmission({ workspace: 'Team', email: 'a'.repeat(250) + '@x.com' }), null);
});

test('returns a configuration error when no Google Sheets webhook URL is set', async () => {
  const previousUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  delete process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  try {
    const request: ShareApiRequest = { method: 'POST', body: { workspace: 'Team', email: 'alex@example.com' } };
    const { response, state } = createResponseMock();
    await handler(request, response);

    assert.equal(state.statusCode, 503);
    assert.deepEqual(state.body, { error: 'Google Sheets is not configured yet. Please try again later.' });
  } finally {
    if (previousUrl === undefined) delete process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    else process.env.GOOGLE_SHEETS_WEBHOOK_URL = previousUrl;
  }
});

test('forwards only workspace and email to the HTTPS webhook', async (t) => {
  const previousUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  process.env.GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/example/exec';
  const mockedFetch: typeof fetch = async (input, init) => {
    assert.equal(String(input), 'https://script.google.com/macros/s/example/exec');
    assert.equal(init?.method, 'POST');
    assert.notEqual(init?.redirect, 'manual');
    assert.deepEqual(JSON.parse(String(init?.body)), {
      workspace: 'Team',
      email: 'alex@example.com',
    });
    return new Response(JSON.stringify({ ok: true }), { status: 202 });
  };
  t.mock.method(globalThis, 'fetch', mockedFetch);

  try {
    const request = {
      method: 'POST',
      body: { workspace: 'Team', email: 'alex@example.com', extra: 'ignored' },
    };
    const { response, state } = createResponseMock();
    await handler(request, response);

    assert.equal(state.statusCode, 200);
    assert.deepEqual(state.body, { ok: true });
  } finally {
    if (previousUrl === undefined) delete process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    else process.env.GOOGLE_SHEETS_WEBHOOK_URL = previousUrl;
  }
});

test('does not report success when the webhook returns an HTTP 200 error page', async (t) => {
  const previousUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  process.env.GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/example/exec';
  t.mock.method(globalThis, 'fetch', async () => new Response('<html>Script error</html>', { status: 200 }));

  try {
    const request: ShareApiRequest = { method: 'POST', body: { workspace: 'Team', email: 'alex@example.com' } };
    const { response, state } = createResponseMock();
    await handler(request, response);

    assert.equal(state.statusCode, 502);
    assert.deepEqual(state.body, { error: 'We could not save your details. Please try again later.' });
  } finally {
    if (previousUrl === undefined) delete process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    else process.env.GOOGLE_SHEETS_WEBHOOK_URL = previousUrl;
  }
});
