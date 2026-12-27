import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useReducer } from 'react';
import { type Chunks, removeItems } from '@/api/chunks';
import { dialogQuery } from '@/api/dialogs';
import { keys } from '@/api/keys';
import { deleteMessages } from '@/api/messages';
import type { DialogDetails, Message } from '@/api/types';
import { DialogHeader } from '@/components/dialog/DialogHeader';
import { dialogReducer, getMode, INITIAL_STATE } from '@/components/dialog/dialogReducer';
import { MessageList } from '@/components/dialog/MessageList';
import { SendMessage } from '@/components/dialog/SendMessage';
import { useDialogMessages } from '@/components/dialog/useDialogMessages';
import { PageTitle } from '@/components/PageTitle';
import { useIdParam } from '@/lib/useIdParam';
import { ErrorPage } from '@/pages/ErrorPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { IncomingMessages } from '@/realtime/IncomingMessages';

function Dialog({ dialog }: { dialog: DialogDetails }) {
  const { id, partner } = dialog;
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(dialogReducer, INITIAL_STATE);
  const { selectedIds } = state;
  const { messages, listName, isNothingFound, error, refetch } = useDialogMessages(
    id,
    state.searchText,
  );
  const toggle = useCallback(
    (messageId: number) => dispatch({ type: 'messageToggled', id: messageId }),
    [],
  );

  const deletion = useMutation({
    mutationFn: deleteMessages,
    onSuccess: (_, ids) => {
      // the key also covers the found messages
      queryClient.setQueriesData<Chunks<Message>>(
        { queryKey: keys.messages(id) },
        removeItems<Message>(ids),
      );
      dispatch({ type: 'selectionCleared' });
    },
  });

  if (messages === undefined) {
    return error && <ErrorPage error={error} onRetry={() => void refetch()} />;
  }

  return (
    <>
      <DialogHeader
        mode={getMode(state)}
        partner={partner}
        selection={{
          count: selectedIds.length,
          isDeleting: deletion.isPending,
          onClear: () => dispatch({ type: 'selectionCleared' }),
          onDelete: () => deletion.mutate(selectedIds),
        }}
        isNothingFound={isNothingFound}
        onSearchOpen={() => dispatch({ type: 'searchOpened' })}
        onSearch={(text) => dispatch({ type: 'searched', text })}
        onSearchClose={() => dispatch({ type: 'searchClosed' })}
      />
      <MessageList
        listName={listName}
        messages={messages}
        partner={partner}
        selectedIds={selectedIds}
        onToggle={toggle}
      />
      <SendMessage dialog={dialog} />
      <IncomingMessages dialog={dialog} />
    </>
  );
}

function DialogLoader({ id }: { id: number }) {
  const { data: dialog, error, refetch } = useQuery(dialogQuery(id));

  if (dialog === undefined) {
    return error && <ErrorPage error={error} onRetry={() => void refetch()} />;
  }

  return (
    <>
      <PageTitle title={`Messages from ${dialog.partner.firstName} ${dialog.partner.lastName}`} />
      <Dialog key={id} dialog={dialog} />
    </>
  );
}

export function DialogPage() {
  const id = useIdParam();

  return id === null ? <NotFoundPage /> : <DialogLoader id={id} />;
}
