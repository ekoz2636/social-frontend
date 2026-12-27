import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { addItem } from '@/api/chunks';
import { dialogQuery } from '@/api/dialogs';
import { messagesQuery, sendMessage } from '@/api/messages';
import type { DialogDetails, Message } from '@/api/types';
import { FormInput } from '@/components/FormInput';
import '@/components/dialog/SendMessage.css';

export function SendMessage({ dialog }: { dialog: DialogDetails }) {
  const { id, channel } = dialog;
  const [text, setText] = useState('');
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => sendMessage(id, text),
    onSuccess: (message) => {
      queryClient.setQueryData(messagesQuery(id).queryKey, addItem<Message>(message));
      setText('');
      if (channel === null) {
        // the first message creates the dialog of the partner and the channel
        void queryClient.invalidateQueries({ queryKey: dialogQuery(id).queryKey });
      }
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() !== '' && !isPending) {
      mutate();
    }
  }

  return (
    <form className="send-message" onSubmit={submit}>
      <FormInput
        name="message-text"
        title="type new message here"
        placeholder="Write message..."
        autoComplete="off"
        value={text}
        readOnly={isPending}
        onChange={({ target }) => setText(target.value)}
      />
      <button type="submit" className="send-message__send" title="Send" aria-label="Send" />
    </form>
  );
}
