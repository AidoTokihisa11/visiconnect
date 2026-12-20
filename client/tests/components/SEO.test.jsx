import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import SEO from '../../src/components/SEO';

const renderSEO = (props = {}) =>
  render(
    <HelmetProvider>
      <SEO {...props} />
    </HelmetProvider>
  );

const meta = (selector) => document.head.querySelector(selector)?.getAttribute('content');

describe('components/SEO', () => {
  beforeEach(() => {
    document.head
      .querySelectorAll('meta, link[rel="canonical"], script[type="application/ld+json"]')
      .forEach((n) => n.remove());
  });

  it('applique le titre par défaut quand aucun titre n’est fourni', async () => {
    renderSEO();
    await waitFor(() => {
      expect(document.title).toContain('VisioConnect');
    });
  });

  it('suffixe le titre de page avec la marque', async () => {
    renderSEO({ title: 'Tarifs' });
    await waitFor(() => {
      expect(document.title).toBe('Tarifs · VisioConnect');
    });
  });

  it('injecte une meta description', async () => {
    renderSEO({ description: 'Ma description personnalisée.' });
    await waitFor(() => {
      expect(meta('meta[name="description"]')).toBe('Ma description personnalisée.');
    });
  });

  it('n’injecte pas de meta keywords si non fournie', async () => {
    renderSEO({ title: 'Sans mots-clés' });
    await waitFor(() => expect(document.title).toBe('Sans mots-clés · VisioConnect'));
    expect(document.head.querySelector('meta[name="keywords"]')).toBeNull();
  });

  it('injecte une meta keywords quand elle est fournie', async () => {
    renderSEO({ keywords: 'visioconférence, rgpd' });
    await waitFor(() => {
      expect(meta('meta[name="keywords"]')).toBe('visioconférence, rgpd');
    });
  });

  it('construit une URL canonique absolue à partir du chemin', async () => {
    renderSEO({ path: '/pricing' });
    await waitFor(() => {
      const canonical = document.head.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toMatch(/^https?:\/\/.+\/pricing$/);
    });
  });

  it('normalise un chemin sans slash initial', async () => {
    renderSEO({ path: 'about' });
    await waitFor(() => {
      const canonical = document.head.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toMatch(/\/about$/);
    });
  });

  it('autorise l’indexation par défaut', async () => {
    renderSEO();
    await waitFor(() => {
      expect(meta('meta[name="robots"]')).toContain('index, follow');
    });
  });

  it('bloque l’indexation des pages privées via noindex', async () => {
    renderSEO({ noindex: true });
    await waitFor(() => {
      expect(meta('meta[name="robots"]')).toBe('noindex, nofollow');
    });
  });

  it('expose les balises Open Graph requises pour le partage social', async () => {
    renderSEO({ title: 'Sécurité', description: 'Chiffrement bout en bout.' });
    await waitFor(() => {
      expect(meta('meta[property="og:title"]')).toBe('Sécurité · VisioConnect');
    });
    expect(meta('meta[property="og:description"]')).toBe('Chiffrement bout en bout.');
    expect(meta('meta[property="og:type"]')).toBe('website');
    expect(meta('meta[property="og:site_name"]')).toBe('VisioConnect');
    expect(meta('meta[property="og:locale"]')).toBe('fr_FR');
    expect(meta('meta[property="og:image"]')).toMatch(/^https?:\/\//);
  });

  it('accepte un type Open Graph personnalisé (article pour le blog)', async () => {
    renderSEO({ type: 'article' });
    await waitFor(() => {
      expect(meta('meta[property="og:type"]')).toBe('article');
    });
  });

  it('expose les balises Twitter Card', async () => {
    renderSEO({ title: 'Fonctionnalités' });
    await waitFor(() => {
      expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    });
    expect(meta('meta[name="twitter:title"]')).toBe('Fonctionnalités · VisioConnect');
  });

  it('sérialise les données structurées JSON-LD', async () => {
    const jsonLd = { '@context': 'https://schema.org', '@type': 'FAQPage' };
    renderSEO({ jsonLd });
    await waitFor(() => {
      const script = document.head.querySelector('script[type="application/ld+json"]');
      expect(script).not.toBeNull();
      expect(JSON.parse(script.textContent)).toEqual(jsonLd);
    });
  });
});
