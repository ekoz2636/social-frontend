import { Link } from 'react-router';
import type { Message } from '@/api/types';
import { formatFull, formatShort } from '@/lib/datetime';
import '@/components/dialog/MessageItem.css';

export interface Author {
  firstName: string;
  avatar: string;
  profile: string;
}

interface Props {
  message: Message;
  author: Author;
  isSelected: boolean;
  onToggle: (id: number) => void;
}

function MessageTime({ createdAt, updatedAt }: Pick<Message, 'createdAt' | 'updatedAt'>) {
  return (
    <span className="message__time">
      <span title={formatFull(createdAt)}>{formatShort(createdAt)}</span>
      {createdAt !== updatedAt && <span title={`Updated: ${formatFull(updatedAt)}`}> (Upd)</span>}
    </span>
  );
}

export function MessageItem({ message, author, isSelected, onToggle }: Props) {
  return (
    <li>
      <label className={isSelected ? 'message active' : 'message'}>
        <input
          type="checkbox"
          className="message__check-flag"
          aria-label={`Select message: ${message.text}`}
          checked={isSelected}
          onChange={() => onToggle(message.id)}
        />
        <Link className="message__avatar" to={author.profile}>
          <img src={author.avatar} alt={author.firstName} />
        </Link>
        <span className="message__main">
          <Link to={author.profile}>{author.firstName}</Link>
          <span className="message__text">{message.text}</span>
        </span>
        <MessageTime createdAt={message.createdAt} updatedAt={message.updatedAt} />
      </label>
    </li>
  );
}
