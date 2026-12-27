import type { ReactNode } from 'react';
import '@/components/PrimaryButton.css';

interface Props {
  children: ReactNode;
  disabled?: boolean;
  wide?: boolean;
}

/** Submits the form that it is in. */
export function PrimaryButton({ children, disabled, wide }: Props) {
  return (
    <button
      type="submit"
      className={wide ? 'primary-button primary-button_wide' : 'primary-button'}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
