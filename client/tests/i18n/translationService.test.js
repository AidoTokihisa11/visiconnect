import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import translationService from '../../src/i18n/translationService';

describe('i18n/translationService', () => {
  beforeEach(() => {
    translationService.setLanguage('fr');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('gestion de la langue', () => {
    it('démarre en français (langue par défaut du marché cible)', () => {
      expect(translationService.getCurrentLanguage()).toBe('fr');
    });

    it('persiste la langue choisie dans le localStorage', () => {
      translationService.setLanguage('en');
      expect(localStorage.getItem('visiconnect_language')).toBe('en');
      expect(translationService.getCurrentLanguage()).toBe('en');
    });

    it('émet un évènement languageChanged consommé par le LanguageProvider', () => {
      const listener = vi.fn();
      window.addEventListener('languageChanged', listener);
      translationService.setLanguage('de');
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener.mock.calls[0][0].detail).toEqual({ language: 'de' });
      window.removeEventListener('languageChanged', listener);
    });

    it('expose les six langues supportées avec code, nom et drapeau', () => {
      const langs = translationService.getAvailableLanguages();
      expect(langs.map((l) => l.code)).toEqual(['fr', 'en', 'de', 'es', 'ru', 'ca']);
      for (const lang of langs) {
        expect(lang.name).toBeTruthy();
        expect(lang.flag).toBeTruthy();
      }
    });

    it('résout loadTranslations (chargement synchrone au constructeur)', async () => {
      await expect(translationService.loadTranslations()).resolves.toBeUndefined();
    });
  });

  describe('t() — résolution de clé', () => {
    it('retourne la clé et journalise un avertissement si introuvable', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      expect(translationService.t('cle.totalement.inexistante')).toBe('cle.totalement.inexistante');
      expect(warn).toHaveBeenCalled();
    });

    it('utilise le fallback textuel fourni en second argument', () => {
      expect(translationService.t('cle.absente', 'Texte de repli')).toBe('Texte de repli');
    });

    it('interpole les paramètres dans le fallback textuel', () => {
      expect(translationService.t('cle.absente', 'Bonjour {{name}}')).toBe('Bonjour {{name}}');
      expect(translationService.replaceParams('Bonjour {{name}}', { name: 'Théo' })).toBe(
        'Bonjour Théo'
      );
    });
  });

  describe('replaceParams', () => {
    it('remplace toutes les occurrences d’un paramètre', () => {
      expect(translationService.replaceParams('{{a}}-{{a}}', { a: 'x' })).toBe('x-x');
    });

    it('remplace plusieurs paramètres distincts', () => {
      expect(translationService.replaceParams('{{n}} invités sur {{max}}', { n: 3, max: 50 })).toBe(
        '3 invités sur 50'
      );
    });

    it('laisse intacts les paramètres non fournis', () => {
      expect(translationService.replaceParams('Bonjour {{name}}', {})).toBe('Bonjour {{name}}');
    });

    it('retourne la valeur telle quelle si ce n’est pas une chaîne', () => {
      const obj = { a: 1 };
      expect(translationService.replaceParams(obj, { a: 2 })).toBe(obj);
      expect(translationService.replaceParams(null, {})).toBeNull();
    });
  });

  describe('formatage localisé', () => {
    it('formate une date selon la locale courante', () => {
      const date = new Date(Date.UTC(2026, 0, 15, 12));
      const fr = translationService.formatDate(date, { timeZone: 'UTC' });
      translationService.setLanguage('en');
      const en = translationService.formatDate(date, { timeZone: 'UTC' });
      expect(fr).toBe('15/01/2026');
      expect(en).toBe('1/15/2026');
    });

    it('formate un nombre selon la locale courante', () => {
      expect(translationService.formatNumber(1234.5)).toMatch(/1\s?234,5/);
      translationService.setLanguage('en');
      expect(translationService.formatNumber(1234.5)).toBe('1,234.5');
    });

    it('formate un montant en euros par défaut', () => {
      expect(translationService.formatCurrency(15)).toMatch(/15,00/);
      expect(translationService.formatCurrency(15)).toMatch(/€/);
    });

    it('accepte une devise explicite', () => {
      translationService.setLanguage('en');
      expect(translationService.formatCurrency(15, 'USD')).toBe('$15.00');
    });

    it('retombe sur la locale française pour une langue non répertoriée', () => {
      translationService.setLanguage('xx');
      expect(translationService.formatNumber(1234.5)).toMatch(/1\s?234,5/);
    });
  });
});
