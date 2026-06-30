import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Skeleton } from './Skeleton';
import styles from './Skeleton.module.scss';

describe('Skeleton', () => {
  it('renders with default variant', () => {
    const { container } = render(<Skeleton />);
    const skeleton = container.firstChild as HTMLElement;
    expect(skeleton).toHaveClass(styles.skeleton);
    expect(skeleton).toHaveClass(styles.rectangular);
  });

  it('renders with specific variant and size', () => {
    const { container } = render(
      <Skeleton variant="circular" width={50} height={50} />
    );
    const skeleton = container.firstChild as HTMLElement;
    expect(skeleton).toHaveClass(styles.circular);
    expect(skeleton).toHaveStyle({ width: '50px', height: '50px' });
  });

  it('applies custom className', () => {
    const { container } = render(<Skeleton className="custom-class" />);
    const skeleton = container.firstChild as HTMLElement;
    expect(skeleton).toHaveClass('custom-class');
  });
});

