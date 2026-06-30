import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders label', () => {
    render(<Badge label="Acil" />);
    expect(screen.getByText('Acil')).toBeInTheDocument();
  });

  it('defaults to neutral variant', () => {
    const { container } = render(<Badge label="Test" />);
    const span = container.firstChild as HTMLElement;
    expect(span.className).toContain('neutral');
  });

  it('applies the given variant class', () => {
    const { container } = render(<Badge label="Test" variant="danger" />);
    const span = container.firstChild as HTMLElement;
    expect(span.className).toContain('danger');
  });

  it('renders dot element when dot=true', () => {
    const { container } = render(<Badge label="Test" dot />);
    expect(container.querySelectorAll('span')).toHaveLength(2);
  });

  it('does not render dot element when dot=false', () => {
    const { container } = render(<Badge label="Test" />);
    expect(container.querySelectorAll('span')).toHaveLength(1);
  });

  it('appends custom className', () => {
    const { container } = render(<Badge label="Test" className="custom" />);
    expect((container.firstChild as HTMLElement).className).toContain('custom');
  });
});
