import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Icon from './Icon';
import logger from '@utils/logger';

vi.mock('@utils/logger', () => ({
  default: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('./icons', () => ({
  icons: {
    search: vi.fn(({ width, height, style, ...props }) => (
      <svg
        {...props}
        width={width}
        height={height}
        style={style}
        data-testid="mock-search-icon"
      />
    )),
  },
}));

describe('Icon', () => {
  it('renders correctly when icon exists', () => {
    render(<Icon name="search" />);
    expect(screen.getByTestId('mock-search-icon')).toBeInTheDocument();
  });

  it('applies size correctly', () => {
    render(<Icon name="search" size={32} />);
    const icon = screen.getByTestId('mock-search-icon');
    expect(icon).toHaveAttribute('width', '32');
    expect(icon).toHaveAttribute('height', '32');
  });

  it('applies color correctly', () => {
    render(<Icon name="search" color="red" />);
    const icon = screen.getByTestId('mock-search-icon');
    expect(icon).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });

  it('applies accessibility props when ariaLabel is provided', () => {
    render(<Icon name="search" ariaLabel="Search Button" />);
    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('aria-label', 'Search Button');
    expect(icon).not.toHaveAttribute('aria-hidden');
  });

  it('is hidden from screen readers when ariaLabel is not provided', () => {
    render(<Icon name="search" />);
    const icon = screen.getByTestId('mock-search-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('returns null and warns when icon does not exist', () => {
    const { container } = render(<Icon name="non-existent" />);
    expect(container.firstChild).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('Icon "non-existent" not found'),
      'Icon'
    );
  });
});
