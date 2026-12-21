import { describe, it, expect } from 'vitest';
import { COUNTRIES, findCountryByCode, findCountryByDial } from '../../src/config/countries';

describe('config/countries — référentiel pays', () => {
  it('contient une liste non vide', () => {
    expect(COUNTRIES.length).toBeGreaterThan(20);
  });

  it('respecte le format ISO 3166-1 alpha-2 pour chaque code', () => {
    for (const country of COUNTRIES) {
      expect(country.code).toMatch(/^[A-Z]{2}$/);
    }
  });

  it('expose un indicatif téléphonique valide pour chaque pays', () => {
    for (const country of COUNTRIES) {
      expect(country.dial).toMatch(/^\+\d{1,4}$/);
    }
  });

  it('expose un nom et un drapeau pour chaque pays', () => {
    for (const country of COUNTRIES) {
      expect(country.name.length).toBeGreaterThan(1);
      expect(country.flag).toBeTruthy();
    }
  });

  it('ne contient aucun code dupliqué', () => {
    const codes = COUNTRIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('place la France en première position (marché principal)', () => {
    expect(COUNTRIES[0].code).toBe('FR');
  });

  describe('findCountryByCode', () => {
    it('retrouve un pays existant', () => {
      expect(findCountryByCode('BE')).toMatchObject({ name: 'Belgique', dial: '+32' });
    });

    it('retourne null pour un code inconnu', () => {
      expect(findCountryByCode('ZZ')).toBeNull();
    });

    it('est sensible à la casse (codes normalisés en majuscules)', () => {
      expect(findCountryByCode('fr')).toBeNull();
    });
  });

  describe('findCountryByDial', () => {
    it('retrouve un pays par son indicatif', () => {
      expect(findCountryByDial('+33')?.code).toBe('FR');
    });

    it('retourne le premier pays quand un indicatif est partagé', () => {
      expect(findCountryByDial('+1')?.code).toBe('CA');
    });

    it('retourne null pour un indicatif inconnu', () => {
      expect(findCountryByDial('+9999')).toBeNull();
    });
  });
});
