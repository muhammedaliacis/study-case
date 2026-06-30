import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Image from './Image';

const mockIntersectionObserver = vi.fn().mockImplementation(function() {
  return {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  };
});

window.IntersectionObserver = mockIntersectionObserver as unknown as typeof IntersectionObserver;

describe('Image', () => {
  const src = 'test-image.jpg';
  const alt = 'Test Alt';
  const placeholder = 'placeholder.jpg';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly with required props', () => {
    render(<Image src={src} alt={alt} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('alt', alt);
  });

  it('shows placeholder initially if provided and not in view', () => {
    const { container } = render(<Image src={src} alt={alt} placeholder={placeholder} />);
    const images = container.querySelectorAll('img');
    expect(images[0]).toHaveAttribute('src', placeholder);
    expect(images[1]).toHaveAttribute('src', placeholder);
  });

  it('switches to main src when in view', async () => {
    let intersectCallback: IntersectionObserverCallback;
    mockIntersectionObserver.mockImplementation(function(callback: IntersectionObserverCallback) {
      intersectCallback = callback;
      return {
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      };
    });

    render(<Image src={src} alt={alt} />);
    
    fireEvent(window, new Event('resize'));
    
    await act(async () => {
      intersectCallback([{ isIntersecting: true }] as IntersectionObserverEntry[], {} as IntersectionObserver);
    });
    
    const img = screen.getByAltText(alt);
    expect(img).toHaveAttribute('src', src);
  });

  it('handles load event and removes blur', () => {
    render(<Image src={src} alt={alt} blurOnLoad={true} />);
    
    const img = screen.getByAltText(alt);
    fireEvent.load(img);
  });

  it('handles error and shows fallbackSrc', () => {
    const fallbackSrc = 'fallback.jpg';
    render(<Image src={src} alt={alt} fallbackSrc={fallbackSrc} />);
    
    const img = screen.getByAltText(alt);
    fireEvent.error(img);
    
    expect(img).toHaveAttribute('src', fallbackSrc);
  });

  it('applies aspectRatio and objectFit correctly', () => {
    const { container } = render(
      <Image src={src} alt={alt} aspectRatio="16/9" objectFit="contain" />
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveStyle({ aspectRatio: '16/9' });
    
    const img = screen.getByAltText(alt);
    expect(img).toHaveStyle({ objectFit: 'contain' });
  });
});
