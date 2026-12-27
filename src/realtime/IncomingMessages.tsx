import { echoIsConfigured, useEcho } from '@laravel/echo-react';
import { useQueryClient } from '@tanstack/react-query';
import { addItem } from '@/api/chunks';
import { messagesQuery } from '@/api/messages';
import type { DialogDetails, Message } from '@/api/types';

/** Event App\Events\MessageSent of the backend, it is not described in the OpenAPI schema. */
export interface MessageSentEvent {
  receiverMessage: {
    id: number;
    dialogId: number;
    ownerId: number;
    text: string;
    createdAt: string;
  };
}

function Listener({ dialogId, channel }: { dialogId: number; channel: string }) {
  const queryClient = useQueryClient();

  useEcho<MessageSentEvent>(
    channel,
    '.message-sent',
    ({ receiverMessage: { id, dialogId: receiverDialogId, text, createdAt } }) => {
      // both users listen to the channel, the sender already has the message
      if (receiverDialogId !== dialogId) {
        return;
      }
      const message = { id, text, type: false, readAt: null, createdAt, updatedAt: createdAt };
      queryClient.setQueryData(messagesQuery(dialogId).queryKey, addItem<Message>(message));
    },
    [dialogId, queryClient],
  );

  return null;
}

/** Adds the messages of the partner to the open dialog. */
export function IncomingMessages({ dialog }: { dialog: DialogDetails }) {
  if (dialog.channel === null || !echoIsConfigured()) {
    return null;
  }

  return <Listener dialogId={dialog.id} channel={dialog.channel} />;
}
