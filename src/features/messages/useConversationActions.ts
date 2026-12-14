import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chatMock, type Conversation } from "@/mocks/chatApi";
import { useUiStore } from "@/lib/store/ui";

/** Pin / mute / archive / mark-read for a conversation, shared by the
  conversation list, the details panel and the floating widget so the
  behaviour (and the optimistic badge clearing) is identical everywhere. */
export function useConversationActions() {
  const client = useQueryClient();
  const pushToast = useUiStore((state) => state.pushToast);

  // Patch every ["conversations", …] cache entry at once — the list, the
  // thread and the widget each query with their own search key.
  const patchEverywhere = (id: string, patch: Partial<Conversation>) => {
    client.setQueriesData<Conversation[]>(
      { queryKey: ["conversations"] },
      (old) =>
        old?.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
  };
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["conversations"] });
  };

  const togglePin = useMutation({
    mutationFn: (id: string) => chatMock.togglePin(id),
    onSuccess: (conversation) => {
      patchEverywhere(conversation.id, { pinned: conversation.pinned });
      refresh();
    },
  });
  const toggleMute = useMutation({
    mutationFn: (id: string) => chatMock.toggleMute(id),
    onSuccess: (conversation) => {
      patchEverywhere(conversation.id, { muted: conversation.muted });
      refresh();
      pushToast({
        title: conversation.muted
          ? `${conversation.name} muted`
          : `${conversation.name} unmuted`,
        variant: "info",
      });
    },
  });
  const toggleArchive = useMutation({
    mutationFn: (id: string) => chatMock.toggleArchive(id),
    onSuccess: (conversation) => {
      patchEverywhere(conversation.id, { archived: conversation.archived });
      refresh();
      pushToast({
        title: conversation.archived
          ? `${conversation.name} archived`
          : `${conversation.name} moved back to the inbox`,
        variant: "info",
      });
    },
  });
  const markRead = useMutation({
    mutationFn: (id: string) => chatMock.markRead(id),
    onSuccess: (_data, id) => {
      patchEverywhere(id, { unread: 0 });
      refresh();
    },
  });

  return { togglePin, toggleMute, toggleArchive, markRead, patchEverywhere, refresh };
}
