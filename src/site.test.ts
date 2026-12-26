import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../api/note.js';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const home = read('./pages/index.astro') + read('./scripts/home.js');
const business = read('./pages/business.astro') + read('./scripts/business.js');
const app = read('./pages/work/company-app.astro') + read('./scripts/app.js');

describe('pages', () => {
  it('keeps the business page unlisted and the others findable', () => {
    expect(business).toMatch(/<Page [^>]*hidden>/);
    expect(home + app).not.toMatch(/<Page [^>]*hidden>/);
    expect(home + app).not.toContain('/business');
  });

  it('leaves out retired projects and stats', () => {
    expect(home + business + app).not.toMatch(/Jat App|Bleep|Rise n Grind|NeuralGrid|Give Me Dirt|[35]00%/i);
  });

  it('keeps games off the business page', () => {
    expect(business).not.toMatch(/Roblox|gaming|\bgames?\b|Bruno/i);
  });
});

describe('contact form', () => {
  const note = { name: 'Dana', email: 'dana@example.com', text: 'Hi' };
  const send = (body: unknown, origin = 'https://itsjath.com') =>
    POST(new Request('https://itsjath.com/api/note', { method: 'POST', headers: { origin, host: 'itsjath.com' }, body: JSON.stringify(body) }));
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it('says no until the email key exists', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    expect((await send(note)).status).toBe(503);
  });

  it('sends good notes and drops the rest', async () => {
    const mail = vi.fn(async () => new Response('{}'));
    vi.stubEnv('RESEND_API_KEY', 'test');
    vi.stubGlobal('fetch', mail);
    expect((await send({ ...note, email: 'nope' })).status).toBe(400);
    expect((await send(note, 'https://spam.example')).status).toBe(403);
    expect((await send({ ...note, website: 'x' })).status).toBe(204);
    expect(mail).not.toHaveBeenCalled();
    expect((await send(note)).status).toBe(204);
    expect(mail).toHaveBeenCalledOnce();
  });

  it('reports a failed send', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    expect((await send(note)).status).toBe(502);
  });
});
