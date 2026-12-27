import { useMemo } from 'react';
import type { Message, Partner } from '@/api/types';
import { type Author, MessageItem } from '@/components/dialog/MessageItem';
import { useKeepScroll } from '@/components/dialog/useKeepScroll';
import { useCurrentUser } from '@/session/useMe';
import '@/components/dialog/MessageList.css';

interface Props {
  /** changes when another list is shown, for example the found messages */
  listName: string;
  /** the newest messages come first */
  messages: Message[];
  partner: Partner;
  selectedIds: number[];
  onToggle: (id: number) => void;
}

function toAuthor({ id, firstName, avatar }: Pick<Partner, 'id' | 'firstName' | 'avatar'>): Author {
  return { firstName, avatar, profile: `/profile/${id}` };
}

export function MessageList({ listName, messages, partner, selectedIds, onToggle }: Props) {
  const me = useCurrentUser();
  const ordered = useMemo(() => messages.toReversed(), [messages]);
  const ids = useMemo(() => ordered.map(({ id }) => id), [ordered]);
  useKeepScroll(listName, ids);

  if (ordered.length === 0) {
    return <p className="messages-empty">There are no messages yet.</p>;
  }

  return (
    <ul className="dialog__messages-list">
      {ordered.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          author={toAuthor(message.type ? me : partner)}
          isSelected={selectedIds.includes(message.id)}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}
