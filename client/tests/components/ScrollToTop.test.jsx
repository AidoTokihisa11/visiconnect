import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import ScrollToTop from '../../src/components/ScrollToTop';

describe('components/ScrollToTop', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it('ne rend aucun élément dans le DOM', () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollToTop />
      </MemoryRouter>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('remonte en haut de page au montage', () => {
    render(
      <MemoryRouter initialEntries={['/pricing']}>
        <ScrollToTop />
      </MemoryRouter>
    );
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('remonte en haut de page à chaque changement de route', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollToTop />
        <Link to="/about">À propos</Link>
        <Routes>
          <Route path="/" element={<p>Accueil</p>} />
          <Route path="/about" element={<p>À propos de nous</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('link', { name: 'À propos' }));
    expect(await screen.findByText('À propos de nous')).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });
});
