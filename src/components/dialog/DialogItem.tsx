import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { updateItem } from '@/api/chunks';
import { deleteDialog, dialogsQuery, restoreDialog } from '@/api/dialogs';
import type { Dialog, Message } from '@/api/types';
import { confirm } from '@/components/confirm';
import { formatShort } from '@/lib/datetime';
import { useCurrentUser } from '@/session/useMe';
import '@/components/dialog/DialogItem.css';

const MAX_LENGTH = 190;
const CONFIRMATION = 'Are you sure want to delete this dialog? All messages will be deleted.';

export function limitText(text: string): string {
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH - 1)}...` : text;
}

function LastMessage({ message }: { message: Message }) {
  const { avatar } = useCurrentUser();

  return (
    <span className="dialog-item__text">
      {message.type && <img src={avatar} alt="You:" />}
      <span>{limitText(message.text)}</span>
    </span>
  );
}

function RestoreButton({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => restoreDialog(id),
    onSuccess: () =>
      queryClient.setQueryData(dialogsQuery.queryKey, updateItem<Dialog>(id, { deletedAt: null })),
  });

  return (
    <div className="dialog-item__deleted">
      <button type="button" disabled={isPending} onClick={() => mutate()}>
        restore
      </button>
    </div>
  );
}

function DeleteButton({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteDialog(id),
    onSuccess: () =>
      queryClient.setQueryData(
        dialogsQuery.queryKey,
        updateItem<Dialog>(id, { deletedAt: new Date().toISOString() }),
      ),
  });

  async function handleClick() {
    if (await confirm(CONFIRMATION)) {
      mutate();
    }
  }

  return (
    <button
      type="button"
      className="button-close"
      title="Delete"
      aria-label="Delete"
      disabled={isPending}
      onClick={() => void handleClick()}
    />
  );
}

export function DialogItem({ dialog }: { dialog: Dialog }) {
  const { id, partner, message, updatedAt, deletedAt } = dialog;
  const partnerName = `${partner.firstName} ${partner.lastName}`;

  return (
    <li className="dialog-item">
      <Link to={`/profile/${partner.id}`}>
        <img className="dialog-item__avatar" src={partner.avatar} alt={partnerName} />
      </Link>
      <Link className="dialog-item__link" to={`/dialogs/${id}`}>
        <span className="dialog-item__message">
          <span className="dialog-item__partner">{partnerName}</span>
          {message && <LastMessage message={message} />}
        </span>
        <span className="dialog-item__time">{formatShort(updatedAt)}</span>
      </Link>
      {deletedAt === null ? <DeleteButton id={id} /> : <RestoreButton id={id} />}
    </li>
  );
}
