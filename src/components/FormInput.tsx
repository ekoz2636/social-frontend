import type { ComponentProps } from 'react';
import '@/components/FormInput.css';

export function FormInput(props: ComponentProps<'input'>) {
  return <input className="form-input" {...props} />;
}
