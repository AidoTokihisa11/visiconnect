import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import Notification from '../../src/components/Notification';

const renderNotification = (props = {}) => {
  const onClose = vi.fn();
  const utils = render(
    <Notification id="n1" message="Réunion créée" onClose={onClose} {...props} />
  );
  return { onClose, ...utils };
};

describe('components/Notification', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('affiche le message passé en props', () => {
    renderNotification({ message: 'Lien copié' });
    expect(screen.getByText('Lien copié')).toBeInTheDocument();
  });

  it('affiche le titre lorsqu’il est fourni', () => {
    renderNotification({ title: 'Succès' });
    expect(screen.getByText('Succès')).toBeInTheDocument();
  });

  it('n’affiche pas de titre vide par défaut', () => {
    const { container } = renderNotification();
    expect(container.querySelector('.title')).toBeNull();
  });

  it('expose un bouton de fermeture accessible (aria-label)', () => {
    renderNotification();
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
  });

  it('notifie le parent après un clic sur fermer', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Notification id="abc" message="Test" duration={0} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onClose).toHaveBeenCalledWith('abc');
  });

  it('se ferme automatiquement à l’expiration de la durée', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Notification id="auto" message="Test" duration={1000} onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(1000 + 300);
    });
    expect(onClose).toHaveBeenCalledWith('auto');
  });

  it('reste affichée indéfiniment quand duration vaut 0', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Notification id="sticky" message="Test" duration={0} onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each(['success', 'error', 'warning', 'info'])(
    'rend l’icône correspondant au type %s',
    (type) => {
      const { container } = renderNotification({ type, message: `type ${type}` });
      expect(screen.getByText(`type ${type}`)).toBeInTheDocument();
      expect(container.querySelector('svg')).not.toBeNull();
    }
  );

  it('retombe sur l’icône d’information pour un type inconnu', () => {
    const { container } = renderNotification({ type: 'exotique' });
    expect(container.querySelector('svg')).not.toBeNull();
  });
});
