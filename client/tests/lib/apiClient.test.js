import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { apiFetch, apiPostJson } from '../../src/lib/apiClient';

const jsonResponse = (body, init = {}) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

describe('lib/apiClient', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    delete window.Clerk;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const lastCall = () => fetchMock.mock.calls.at(-1);

  describe('apiFetch — résolution d’URL', () => {
    it('laisse une URL absolue inchangée', async () => {
      await apiFetch('https://api.example.com/v1/me');
      expect(lastCall()[0]).toBe('https://api.example.com/v1/me');
    });

    it('préfixe un chemin relatif avec VITE_API_URL en développement', async () => {
      await apiFetch('/api/me');
      const base = import.meta.env.VITE_API_URL || '';
      expect(lastCall()[0]).toBe(`${base}/api/me`);
    });
  });

  describe('apiFetch — authentification', () => {
    it('attache le JWT Clerk par défaut', async () => {
      window.Clerk = { session: { getToken: vi.fn().mockResolvedValue('jwt-123') } };
      await apiFetch('/api/me');
      expect(lastCall()[1].headers.get('Authorization')).toBe('Bearer jwt-123');
    });

    it('n’attache aucun token quand auth vaut false', async () => {
      window.Clerk = { session: { getToken: vi.fn().mockResolvedValue('jwt-123') } };
      await apiFetch('/api/public', { auth: false });
      expect(lastCall()[1].headers.get('Authorization')).toBeNull();
    });

    it('n’échoue pas quand aucune session Clerk n’est montée', async () => {
      await expect(apiFetch('/api/me')).resolves.toBeInstanceOf(Response);
      expect(lastCall()[1].headers.get('Authorization')).toBeNull();
    });

    it('absorbe silencieusement une erreur de récupération de token', async () => {
      window.Clerk = {
        session: {
          getToken: vi.fn().mockRejectedValue(new Error('network')),
        },
      };
      await apiFetch('/api/me');
      expect(lastCall()[1].headers.get('Authorization')).toBeNull();
    });
  });

  describe('apiFetch — en-têtes', () => {
    it('ajoute Content-Type: application/json pour un corps textuel', async () => {
      await apiFetch('/api/x', { method: 'POST', body: '{"a":1}' });
      expect(lastCall()[1].headers.get('Content-Type')).toBe('application/json');
    });

    it('ne surcharge pas un Content-Type fourni par l’appelant', async () => {
      await apiFetch('/api/x', {
        method: 'POST',
        body: 'a=1',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      expect(lastCall()[1].headers.get('Content-Type')).toBe('application/x-www-form-urlencoded');
    });

    it('n’ajoute pas de Content-Type sans corps', async () => {
      await apiFetch('/api/x');
      expect(lastCall()[1].headers.get('Content-Type')).toBeNull();
    });

    it('conserve les en-têtes personnalisés', async () => {
      await apiFetch('/api/x', { headers: { 'X-Trace-Id': 'abc' } });
      expect(lastCall()[1].headers.get('X-Trace-Id')).toBe('abc');
    });
  });

  describe('apiPostJson', () => {
    it('sérialise la charge utile et retourne le JSON parsé', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ id: 42 }));
      const data = await apiPostJson('/api/meetings', { title: 'Revue' });
      expect(lastCall()[1].method).toBe('POST');
      expect(lastCall()[1].body).toBe('{"title":"Revue"}');
      expect(data).toEqual({ id: 42 });
    });

    it('envoie un objet vide quand aucune charge utile n’est fournie', async () => {
      await apiPostJson('/api/ping');
      expect(lastCall()[1].body).toBe('{}');
    });

    it('retourne null sur une réponse 204 sans corps', async () => {
      fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
      await expect(apiPostJson('/api/x')).resolves.toBeNull();
    });

    it('retourne null quand le corps n’est pas du JSON valide', async () => {
      fetchMock.mockResolvedValue(new Response('<html>oops</html>', { status: 200 }));
      await expect(apiPostJson('/api/x')).resolves.toBeNull();
    });

    it('lève une erreur enrichie (status + data) sur réponse non-ok', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ error: 'Quota dépassé' }, { status: 429 }));
      await expect(apiPostJson('/api/x')).rejects.toMatchObject({
        message: 'Quota dépassé',
        status: 429,
        data: { error: 'Quota dépassé' },
      });
    });

    it('utilise un message HTTP générique quand le serveur ne renvoie pas d’erreur lisible', async () => {
      fetchMock.mockResolvedValue(new Response('', { status: 500 }));
      await expect(apiPostJson('/api/x')).rejects.toThrow('HTTP 500');
    });
  });
});
