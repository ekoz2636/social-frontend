import { useEffect, useRef } from 'react';
import { answer, type Confirmation, confirmStore } from '@/components/confirm';
import { useStore } from '@/lib/store';
import '@/components/ConfirmDialog.css';

function ConfirmWindow({ title, text }: Pick<Confirmation, 'title' | 'text'>) {
  const noButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    noButton.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        answer(false);
      }
    };
    document.addEventListener('keydown', closeOnEscape);

    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <div className="modal">
      <dialog open className="modal__wrapper" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal__header">
          <div className="modal__header-text" id="modal-title">
            {title}
          </div>
          <button
            type="button"
            className="button-close"
            aria-label="Close"
            onClick={() => answer(false)}
          />
        </div>
        <div className="modal__main">{text}</div>
        <div className="modal__bottom">
          <div className="modal__buttons">
            <button
              type="button"
              className="modal__button modal__button_yes"
              onClick={() => answer(true)}
            >
              Yes
            </button>
            <button
              type="button"
              className="modal__button modal__button_no"
              ref={noButton}
              onClick={() => answer(false)}
            >
              No
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function ConfirmDialog() {
  const confirmation = useStore(confirmStore);

  return confirmation && <ConfirmWindow title={confirmation.title} text={confirmation.text} />;
}
