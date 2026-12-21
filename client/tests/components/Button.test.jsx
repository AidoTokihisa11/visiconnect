import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, buttonVariants } from '../../src/components/ui/button';

describe('ui/Button', () => {
  it('rend un élément <button> natif par défaut', () => {
    render(<Button>Rejoindre</Button>);
    const btn = screen.getByRole('button', { name: 'Rejoindre' });
    expect(btn.tagName).toBe('BUTTON');
  });

  it('déclenche le handler au clic', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Valider</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ne déclenche pas le handler lorsqu’il est désactivé', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Valider
      </Button>
    );
    const btn = screen.getByRole('button', { name: 'Valider' });
    expect(btn).toBeDisabled();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applique les classes de la variante par défaut', () => {
    render(<Button>Défaut</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-primary', 'h-10');
  });

  it.each([
    ['destructive', 'bg-destructive'],
    ['outline', 'border-input'],
    ['secondary', 'bg-secondary'],
    ['ghost', 'hover:bg-accent'],
    ['link', 'underline-offset-4'],
  ])('applique la variante %s', (variant, expectedClass) => {
    render(<Button variant={variant}>X</Button>);
    expect(screen.getByRole('button')).toHaveClass(expectedClass);
  });

  it.each([
    ['sm', 'h-9'],
    ['lg', 'h-11'],
    ['icon', 'h-10'],
  ])('applique la taille %s', (size, expectedClass) => {
    render(<Button size={size}>X</Button>);
    expect(screen.getByRole('button')).toHaveClass(expectedClass);
  });

  it('fusionne une className personnalisée sans perdre les classes de base', () => {
    render(<Button className="w-full">X</Button>);
    expect(screen.getByRole('button')).toHaveClass('w-full', 'inline-flex');
  });

  it('délègue le rendu à l’enfant via asChild (utile pour les liens accessibles)', () => {
    render(
      <Button asChild>
        <a href="/pricing">Voir les tarifs</a>
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Voir les tarifs' });
    expect(link).toHaveAttribute('href', '/pricing');
    expect(link).toHaveClass('inline-flex');
  });

  it('transmet la ref au nœud DOM', () => {
    const ref = React.createRef();
    render(<Button ref={ref}>X</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('expose buttonVariants comme helper de classes réutilisable', () => {
    expect(buttonVariants({ variant: 'ghost', size: 'sm' })).toContain('h-9');
  });

  it('conserve un anneau de focus visible (critère WCAG 2.4.7)', () => {
    render(<Button>X</Button>);
    expect(screen.getByRole('button').className).toContain('focus-visible:ring-2');
  });
});
