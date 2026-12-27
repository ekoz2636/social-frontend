import type { ReactNode } from 'react';

interface Props {
  label: string;
  /** id of the input, a group of inputs does not have it */
  htmlFor?: string;
  children: ReactNode;
}

/** A line of a form: the label on the left, the inputs on the right. */
export function Field({ label, htmlFor, children }: Props) {
  if (htmlFor !== undefined) {
    return (
      <div className="section-fields__group">
        <label className="section-fields__label" htmlFor={htmlFor}>
          {label}
        </label>
        <div>{children}</div>
      </div>
    );
  }

  return (
    <div className="section-fields__group">
      <span className="section-fields__label">{label}</span>
      <div>{children}</div>
    </div>
  );
}
