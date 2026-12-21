import { describe, it, expect } from 'vitest';
import { PLANS, getDisplayPrice, getStripeAmount } from '../../src/config/pricing';

describe('config/pricing — catalogue des offres', () => {
  it('expose exactement les trois offres commercialisées', () => {
    expect(Object.keys(PLANS)).toEqual(['starter', 'pro', 'business']);
  });

  it.each(Object.entries(PLANS))('le plan %s est structurellement complet', (id, plan) => {
    expect(plan.id).toBe(id);
    expect(plan.name).toBeTruthy();
    expect(typeof plan.priceMonthly).toBe('number');
    expect(typeof plan.priceAnnual).toBe('number');
    expect(typeof plan.participants).toBe('number');
    expect(plan.support).toBeTruthy();
  });

  it('garde les montants Stripe cohérents avec les prix affichés (centimes)', () => {
    for (const plan of Object.values(PLANS)) {
      expect(plan.amountMonthly).toBe(plan.priceMonthly * 100);
      expect(plan.amountAnnual).toBe(plan.priceAnnual * 100);
    }
  });

  it('rend l’abonnement annuel moins cher que 12 mois au tarif mensuel', () => {
    for (const plan of Object.values(PLANS)) {
      expect(plan.priceAnnual).toBeLessThanOrEqual(plan.priceMonthly * 12);
    }
  });

  it('augmente le nombre de participants au fur et à mesure des paliers', () => {
    expect(PLANS.starter.participants).toBeLessThan(PLANS.pro.participants);
    expect(PLANS.pro.participants).toBeLessThan(PLANS.business.participants);
  });

  describe('getDisplayPrice', () => {
    it('affiche « Gratuit » pour une offre à 0 €', () => {
      expect(getDisplayPrice('starter')).toBe('Gratuit');
      expect(getDisplayPrice('starter', 'annual')).toBe('Gratuit');
    });

    it('formate le prix mensuel par défaut', () => {
      expect(getDisplayPrice('pro')).toBe('€15');
      expect(getDisplayPrice('business')).toBe('€35');
    });

    it('formate le prix annuel quand le cycle est explicite', () => {
      expect(getDisplayPrice('pro', 'annual')).toBe('€144');
      expect(getDisplayPrice('business', 'annual')).toBe('€348');
    });

    it('retourne un tiret cadratin pour un plan inconnu', () => {
      expect(getDisplayPrice('entreprise-x')).toBe('—');
      expect(getDisplayPrice(undefined)).toBe('—');
    });
  });

  describe('getStripeAmount', () => {
    it('retourne le montant mensuel en centimes par défaut', () => {
      expect(getStripeAmount('pro')).toBe(1500);
      expect(getStripeAmount('starter')).toBe(0);
    });

    it('retourne le montant annuel en centimes', () => {
      expect(getStripeAmount('pro', 'annual')).toBe(14400);
      expect(getStripeAmount('business', 'annual')).toBe(34800);
    });

    it('retourne null pour un plan inconnu', () => {
      expect(getStripeAmount('inconnu')).toBeNull();
    });
  });
});
