import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Select from './Select';

const mockOptions = [
  { value: 'opt1', label: 'Option 1' },
  { value: 'opt2', label: 'Option 2' },
];

describe('Select', () => {
  it('renders correctly with options', () => {
    render(<Select options={mockOptions} placeholder="Select an option" />);
    expect(screen.getByText('Select an option')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('calls onChange with selected value', () => {
    const handleChange = vi.fn();
    render(<Select options={mockOptions} onChange={handleChange} />);
    
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'opt1' } });
    
    expect(handleChange).toHaveBeenCalledWith('opt1');
  });

  it('renders with initial value', () => {
    render(<Select options={mockOptions} value="opt2" />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('opt2');
  });

  it('disables placeholder option', () => {
    render(<Select options={mockOptions} placeholder="Select..." />);
    const placeholder = screen.getByText('Select...') as HTMLOptionElement;
    expect(placeholder).toBeDisabled();
    expect(placeholder.value).toBe('');
  });
});
