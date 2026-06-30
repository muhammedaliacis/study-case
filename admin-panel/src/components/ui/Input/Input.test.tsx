import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Input from './Input';
import styles from './Input.module.scss';

describe('Input', () => {
  it('renders correctly with placeholder', () => {
    render(<Input placeholder="Enter text" />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = vi.fn();
    render(<Input onChange={handleChange} />);
    const input = screen.getByRole('textbox');
    
    fireEvent.change(input, { target: { value: 'test value' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('test value');
  });

  it('renders left and right icons', () => {
    render(
      <Input 
        leftIcon={<span data-testid="left-icon">Left</span>} 
        rightIcon={<span data-testid="right-icon">Right</span>} 
      />
    );
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
  });

  it('renders error message and applies error styles', () => {
    const { container } = render(<Input error="Invalid input" id="test-input" />);
    expect(screen.getByText('Invalid input')).toBeInTheDocument();
    expect(screen.getByText('Invalid input')).toHaveClass(styles.errorMessage);
    
    const inputContainer = container.querySelector(`.${styles.inputContainer}`);
    expect(inputContainer).toHaveClass(styles.hasError);
    
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'test-input-error');
  });

  it('forwards ref correctly', () => {
    const ref = vi.fn();
    render(<Input ref={ref} />);
    expect(ref).toHaveBeenCalled();
    expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLInputElement);
  });
});
