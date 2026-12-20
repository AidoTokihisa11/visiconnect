import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HelpPopover, { Tooltip } from '../../src/components/ui/HelpPopover';

describe('ui/HelpPopover', () => {
  const open = async () => userEvent.click(screen.getByRole('button', { name: /En savoir plus/i }));

  // AnimatePresence conserve le nœud pendant l'animation de sortie.
  const expectClosed = () =>
    waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  it('affiche le libellé par défaut du déclencheur', () => {
    render(<HelpPopover>Contenu d’aide</HelpPopover>);
    expect(screen.getByRole('button', { name: /En savoir plus/i })).toBeInTheDocument();
  });

  it('accepte un libellé personnalisé', () => {
    render(<HelpPopover label="Pourquoi cette information ?">Texte</HelpPopover>);
    expect(screen.getByRole('button', { name: /Pourquoi cette information/i })).toBeInTheDocument();
  });

  it('garde le panneau fermé au montage', () => {
    render(<HelpPopover>Contenu d’aide</HelpPopover>);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('annonce son état via aria-expanded (critère WCAG 4.1.2)', async () => {
    render(<HelpPopover>Contenu d’aide</HelpPopover>);
    const trigger = screen.getByRole('button', { name: /En savoir plus/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await open();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('relie le déclencheur au panneau via aria-controls', async () => {
    render(<HelpPopover>Contenu d’aide</HelpPopover>);
    const trigger = screen.getByRole('button', { name: /En savoir plus/i });
    await open();
    expect(screen.getByRole('dialog').id).toBe(trigger.getAttribute('aria-controls'));
  });

  it('ouvre le panneau et affiche le contenu au clic', async () => {
    render(<HelpPopover>Votre adresse sert à la facturation.</HelpPopover>);
    await open();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Votre adresse sert à la facturation.')).toBeInTheDocument();
  });

  it('affiche le titre du panneau lorsqu’il est fourni', async () => {
    render(<HelpPopover title="Facturation">Détails</HelpPopover>);
    await open();
    expect(screen.getByText('Facturation')).toBeInTheDocument();
  });

  it('bascule la fermeture par un second clic sur le déclencheur', async () => {
    render(<HelpPopover>Contenu</HelpPopover>);
    await open();
    await open();
    await expectClosed();
  });

  it('se ferme via le bouton de fermeture accessible', async () => {
    render(<HelpPopover>Contenu</HelpPopover>);
    await open();
    await userEvent.click(screen.getByRole('button', { name: /Fermer l.aide/i }));
    await expectClosed();
  });

  it('se ferme avec la touche Échap (critère WCAG 2.1.2)', async () => {
    render(<HelpPopover>Contenu</HelpPopover>);
    await open();
    await userEvent.keyboard('{Escape}');
    await expectClosed();
  });

  it('se ferme lors d’un clic à l’extérieur', async () => {
    render(
      <div>
        <HelpPopover>Contenu</HelpPopover>
        <p data-testid="dehors">Ailleurs sur la page</p>
      </div>
    );
    await open();
    await userEvent.click(screen.getByTestId('dehors'));
    await expectClosed();
  });

  it('est atteignable au clavier via la tabulation', async () => {
    render(<HelpPopover>Contenu</HelpPopover>);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /En savoir plus/i })).toHaveFocus();
  });
});

describe('ui/Tooltip', () => {
  // La bulle est masquée par CSS (visibility) tant qu'il n'y a ni survol ni focus,
  // d'où l'option `hidden: true` pour l'interroger dans l'arbre d'accessibilité.
  it('enveloppe l’enfant et expose une bulle role="tooltip"', () => {
    render(
      <Tooltip label="Activer le micro">
        <button type="button">Micro</button>
      </Tooltip>
    );
    expect(screen.getByRole('button', { name: 'Micro' })).toBeInTheDocument();
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveTextContent('Activer le micro');
  });

  it('ne rend pas de bulle lorsque disabled vaut true', () => {
    render(
      <Tooltip label="Activer le micro" disabled>
        <button type="button">Micro</button>
      </Tooltip>
    );
    expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
  });

  it('ne rend pas de bulle sans libellé', () => {
    render(
      <Tooltip>
        <button type="button">Micro</button>
      </Tooltip>
    );
    expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
  });

  it('propage la position via l’attribut data-side', () => {
    const { container } = render(
      <Tooltip label="Partager l’écran" side="bottom">
        <button type="button">Partager</button>
      </Tooltip>
    );
    expect(container.querySelector('[data-side="bottom"]')).not.toBeNull();
  });
});
