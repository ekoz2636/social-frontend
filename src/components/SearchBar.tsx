import type { FormEvent } from 'react';
import { FormInput } from '@/components/FormInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import '@/components/SearchBar.css';
import '@/components/SecondaryButton.css';

interface Props {
  /** the last search has found nothing */
  isNothingFound: boolean;
  onSearch: (text: string) => void;
  onCancel: () => void;
}

export function SearchBar({ isNothingFound, onSearch, onCancel }: Props) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('search')).trim();
    if (text !== '') {
      onSearch(text);
    }
  }

  return (
    <form className="search-bar" onSubmit={submit} onReset={onCancel} aria-label="Search">
      <span className="search-bar__icon" />
      <FormInput
        name="search"
        className={isNothingFound ? 'form-input error' : 'form-input'}
        placeholder="Search..."
        aria-invalid={isNothingFound}
        autoComplete="off"
      />
      <PrimaryButton>Search</PrimaryButton>
      <button type="reset" className="secondary-button">
        Cancel
      </button>
    </form>
  );
}
