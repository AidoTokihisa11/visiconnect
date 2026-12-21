import React, { useState } from 'react';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useFormPersistence } from '../../src/hooks/useFormPersistence';

function Form({ storage = 'session', warnOnLeave = false, skip = false, initial = { name: '' } }) {
  const [values, setValues] = useState(initial);
  const { clear } = useFormPersistence('profil', values, setValues, {
    storage,
    warnOnLeave,
    skip,
  });

  return (
    <div>
      <label htmlFor="name">Nom</label>
      <input
        id="name"
        value={values.name}
        onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
      />
      <button type="button" onClick={clear}>
        Effacer
      </button>
    </div>
  );
}

const KEY = 'visiconnect.form.profil';

describe('hooks/useFormPersistence', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persiste les valeurs saisies dans le sessionStorage', async () => {
    render(<Form />);
    await userEvent.type(screen.getByLabelText('Nom'), 'Théo');
    expect(JSON.parse(sessionStorage.getItem(KEY))).toEqual({ name: 'Théo' });
  });

  it('réhydrate le formulaire au remontage', () => {
    sessionStorage.setItem(KEY, JSON.stringify({ name: 'Garces' }));
    render(<Form />);
    expect(screen.getByLabelText('Nom')).toHaveValue('Garces');
  });

  it('fusionne les valeurs persistées avec les valeurs par défaut', () => {
    sessionStorage.setItem(KEY, JSON.stringify({ name: 'Garces' }));
    render(<Form initial={{ name: '', email: 'a@b.fr' }} />);
    expect(screen.getByLabelText('Nom')).toHaveValue('Garces');
    expect(JSON.parse(sessionStorage.getItem(KEY)).email).toBe('a@b.fr');
  });

  it('utilise le localStorage quand storage vaut "local"', async () => {
    render(<Form storage="local" />);
    await userEvent.type(screen.getByLabelText('Nom'), 'X');
    expect(localStorage.getItem(KEY)).not.toBeNull();
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });

  it('ne persiste rien lorsque le hook est désactivé (skip)', async () => {
    render(<Form skip />);
    await userEvent.type(screen.getByLabelText('Nom'), 'X');
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });

  it('ignore un contenu persisté corrompu sans casser le rendu', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    sessionStorage.setItem(KEY, '{pas-du-json');
    render(<Form />);
    expect(screen.getByLabelText('Nom')).toHaveValue('');
    expect(warn).toHaveBeenCalled();
  });

  it('efface la sauvegarde via clear()', async () => {
    render(<Form />);
    await userEvent.type(screen.getByLabelText('Nom'), 'X');
    expect(sessionStorage.getItem(KEY)).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });

  it('n’avertit pas avant déchargement si le formulaire est vierge', () => {
    render(<Form warnOnLeave />);
    const event = new Event('beforeunload', { cancelable: true });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(false);
  });

  it('avertit avant déchargement quand le formulaire est modifié', async () => {
    render(<Form warnOnLeave />);
    await userEvent.type(screen.getByLabelText('Nom'), 'Théo');
    const event = new Event('beforeunload', { cancelable: true });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
  });

  it('n’installe pas de garde beforeunload quand warnOnLeave est désactivé', async () => {
    render(<Form />);
    await userEvent.type(screen.getByLabelText('Nom'), 'Théo');
    const event = new Event('beforeunload', { cancelable: true });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(false);
  });
});
