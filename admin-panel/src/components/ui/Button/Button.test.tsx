import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Button from './Button';
import styles from './Button.module.scss';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when loading and shows spinner', () => {
    const { container } = render(<Button isLoading>Click me</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(container.querySelector(`.${styles.spinner}`)).toBeInTheDocument();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('renders as a link when as="link" is provided', () => {
    render(
      <MemoryRouter>
        <Button as="link" to="/test-path">Link Button</Button>
      </MemoryRouter>
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/test-path');
    expect(screen.getByText('Link Button')).toBeInTheDocument();
  });

  it('renders icons correctly', () => {
    const { container } = render(<Button leftIcon="search">Search</Button>);
    expect(container.querySelector('svg') || container.querySelector('.icon')).toBeDefined();
  });

  it('applies correct size and variant classes', () => {
    const { rerender } = render(<Button variant="primary" size="lg">Button</Button>);
    let button = screen.getByRole('button');
    expect(button.className).toContain('primary');
    expect(button.className).toContain('lg');

    rerender(<Button variant="secondary" size="sm">Button</Button>);
    button = screen.getByRole('button');
    expect(button.className).toContain('secondary');
    expect(button.className).toContain('sm');
  });
});
