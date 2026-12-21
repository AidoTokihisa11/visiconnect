import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider, useLanguage } from '../../src/contexts/LanguageContext';
import { useTranslation } from '../../src/hooks/useTranslation';
import translationService from '../../src/i18n/translationService';

function Probe() {
  const { language, currentLanguage, changeLanguage, formatCurrency, formatNumber, t } =
    useLanguage();
  return (
    <div>
      <span data-testid="lang">{language}</span>
      <span data-testid="current">{currentLanguage}</span>
      <span data-testid="price">{formatCurrency(15)}</span>
      <span data-testid="number">{formatNumber(1234)}</span>
      <span data-testid="t">{t('cle.inexistante', 'Repli')}</span>
      <button type="button" onClick={() => changeLanguage('en')}>
        English
      </button>
    </div>
  );
}

function TranslationProbe() {
  const { language, getAvailableLanguages } = useTranslation();
  return (
    <div>
      <span data-testid="hook-lang">{language}</span>
      <span data-testid="hook-count">{getAvailableLanguages().length}</span>
    </div>
  );
}

describe('contexts/LanguageContext', () => {
  beforeEach(() => {
    translationService.setLanguage('fr');
  });

  it('expose la langue courante aux consommateurs', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    expect(screen.getByTestId('lang')).toHaveTextContent('fr');
    expect(screen.getByTestId('current')).toHaveTextContent('fr');
  });

  it('propage le changement de langue à tout l’arbre React', async () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByTestId('lang')).toHaveTextContent('en');
  });

  it('réagit à un évènement languageChanged émis hors de React', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    act(() => {
      window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: 'es' } }));
    });
    expect(screen.getByTestId('lang')).toHaveTextContent('es');
  });

  it('ignore un évènement languageChanged sans détail exploitable', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    act(() => {
      window.dispatchEvent(new CustomEvent('languageChanged', { detail: {} }));
    });
    expect(screen.getByTestId('lang')).toHaveTextContent('fr');
  });

  it('expose les helpers de formatage localisés', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    expect(screen.getByTestId('price').textContent).toMatch(/15,00/);
    expect(screen.getByTestId('number').textContent).toMatch(/1\s?234/);
  });

  it('expose la fonction de traduction avec repli', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    expect(screen.getByTestId('t')).toHaveTextContent('Repli');
  });

  it('lève une erreur explicite si useLanguage est appelé hors Provider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/LanguageProvider/);
    error.mockRestore();
  });

  it('alimente le hook useTranslation', () => {
    render(
      <LanguageProvider>
        <TranslationProbe />
      </LanguageProvider>
    );
    expect(screen.getByTestId('hook-lang')).toHaveTextContent('fr');
    expect(screen.getByTestId('hook-count')).toHaveTextContent('6');
  });
});
