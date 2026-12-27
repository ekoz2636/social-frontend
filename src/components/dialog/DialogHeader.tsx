import { Link } from 'react-router';
import type { Partner } from '@/api/types';
import type { DialogMode } from '@/components/dialog/dialogReducer';
import { SearchBar } from '@/components/SearchBar';
import '@/components/dialog/DialogHeader.css';

function PartnerPanel({ partner, onSearchOpen }: { partner: Partner; onSearchOpen: () => void }) {
  const name = `${partner.firstName} ${partner.lastName}`;
  const profile = `/profile/${partner.id}`;

  return (
    <div className="dialog__partner">
      <div className="dialog__back">
        <Link to="/dialogs">Back</Link>
      </div>
      <div className="dialog__partner-main">
        <Link to={profile}>{name}</Link>
      </div>
      <div className="dialog__partner-aside">
        <button
          type="button"
          className="dialog__search"
          title="Search in dialog"
          aria-label="Search in dialog"
          onClick={onSearchOpen}
        />
        <Link to={profile}>
          <img src={partner.avatar} alt={name} />
        </Link>
      </div>
    </div>
  );
}

interface SelectionProps {
  count: number;
  isDeleting: boolean;
  onClear: () => void;
  onDelete: () => void;
}

function SelectionPanel({ count, isDeleting, onClear, onDelete }: SelectionProps) {
  return (
    <div className="dialog__top-action">
      <span className="dialog__active-items-count">
        {count === 1 ? '1 message' : `${count} messages`}
      </span>
      <button
        type="button"
        className="button-close"
        title="unmark"
        aria-label="unmark"
        onClick={onClear}
      />
      <button
        type="button"
        className="button-delete"
        title="delete"
        aria-label="delete"
        disabled={isDeleting}
        onClick={onDelete}
      />
    </div>
  );
}

interface Props {
  mode: DialogMode;
  partner: Partner;
  selection: SelectionProps;
  isNothingFound: boolean;
  onSearchOpen: () => void;
  onSearch: (text: string) => void;
  onSearchClose: () => void;
}

export function DialogHeader(props: Props) {
  const { mode } = props;

  return (
    <div className="dialog__top">
      {mode === 'default' && (
        <PartnerPanel partner={props.partner} onSearchOpen={props.onSearchOpen} />
      )}
      {mode === 'manage' && <SelectionPanel {...props.selection} />}
      {/* is hidden and not removed to keep the text while messages are selected */}
      <div hidden={mode !== 'search'} style={{ height: '100%' }}>
        <SearchBar
          isNothingFound={props.isNothingFound}
          onSearch={props.onSearch}
          onCancel={props.onSearchClose}
        />
      </div>
    </div>
  );
}
