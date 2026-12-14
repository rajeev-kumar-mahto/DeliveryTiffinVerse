import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Archive,
  CheckCheck,
  Mail,
  Phone,
  Volume2,
  VolumeX,
} from "lucide-react";
import clsx from "clsx";
import {
  chatMock,
  type ChatMessageItem,
  type Conversation,
} from "@/mocks/chatApi";
import { Avatar } from "@/components/ui/display";
import { Modal } from "@/components/ui/Modal";
import { FileIcon } from "@/components/ui/FileIcon";
import { Button } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils/format";
import {
  ChatStyles,
  ConversationList,
  ConversationStatusBadge,
} from "@/features/messages/ConversationList";
import { ChatThread } from "@/features/messages/ChatThread";
import { useConversationActions } from "@/features/messages/useConversationActions";

function allAttachments(message: ChatMessageItem) {
  return message.attachments ?? (message.attachment ? [message.attachment] : []);
}

function ContactDetails({
  conversation,
  messages,
  typing = false,
  onToggleMute,
  onToggleArchive,
  onMarkRead,
}: {
  conversation: Conversation;
  messages: ChatMessageItem[];
  typing?: boolean;
  onToggleMute: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onMarkRead: (id: string) => void;
}) {
  const attachments = messages.flatMap((m) => allAttachments(m));
  const media = attachments.filter((a) => a.isImage);
  const files = attachments.filter((a) => !a.isImage);
  return (
    <div className="d-flex flex-column">
      <div className="text-center px-3 py-4 border-bottom">
        <span className="position-relative d-inline-block">
          <Avatar
            name={conversation.name}
            color={conversation.color}
            size={48}
            soft
          />
          {conversation.online && (
            <span
              className="position-absolute bottom-0 end-0 bg-success rounded-circle"
              style={{
                width: 12,
                height: 12,
                border: "2px solid var(--bs-body-bg)",
              }}
              title="Online"
            />
          )}
        </span>
        <strong className="d-block mt-2">{conversation.name}</strong>
        <span className="text-muted small d-block">
          {conversation.role ?? "Contact"}
        </span>
        <span className="text-muted small d-block">
          {typing ? "typing…" : conversation.online ? "Online" : "Offline"}
        </span>
        <span className="d-block mt-2">
          <ConversationStatusBadge status={conversation.status} />
        </span>
        {conversation.topic && (
          <span className="text-muted small d-block mt-1">
            About: {conversation.topic}
          </span>
        )}
      </div>
      <div className="px-3 py-3 border-bottom small">
        <span className="text-muted d-block mb-2">About</span>
        {conversation.email && (
          <span className="d-flex align-items-center gap-2 mb-1">
            <Mail size={14} className="text-muted flex-shrink-0" />
            <span className="text-truncate">{conversation.email}</span>
          </span>
        )}
        {conversation.phone && (
          <span className="d-flex align-items-center gap-2 mb-1">
            <Phone size={14} className="text-muted flex-shrink-0" />
            <span>{conversation.phone}</span>
          </span>
        )}
        <span className="text-muted">
          First message {messages.length > 0 ? formatDate(messages[0].at) : "—"}
          {" · "}
          {messages.length} messages
        </span>
      </div>
      <div className="px-3 py-3 border-bottom">
        <div className="form-check form-switch d-flex align-items-center gap-2 ps-0">
          <input
            className="form-check-input ms-0 flex-shrink-0"
            type="checkbox"
            role="switch"
            id={`mute-${conversation.id}`}
            checked={Boolean(conversation.muted)}
            onChange={() => onToggleMute(conversation.id)}
          />
          <label
            className="form-check-label small"
            htmlFor={`mute-${conversation.id}`}
          >
            Mute notifications
          </label>
          {conversation.muted ? (
            <VolumeX size={14} className="text-muted ms-auto" />
          ) : (
            <Volume2 size={14} className="text-muted ms-auto" />
          )}
        </div>
      </div>
      <div className="px-3 py-3 border-bottom">
        <span className="text-muted small d-block mb-2">
          Shared media ({media.length})
        </span>
        {media.length === 0 ? (
          <span className="text-muted small">No photos or GIFs shared yet.</span>
        ) : (
          <div className="d-flex flex-wrap gap-1">
            {media.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                title={item.name}
              >
                <img
                  src={item.url}
                  alt={item.name}
                  className="rounded object-fit-cover"
                  style={{ width: 64, height: 64 }}
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="px-3 py-3 border-bottom">
        <span className="text-muted small d-block mb-2">
          Shared files ({files.length})
        </span>
        {files.length === 0 ? (
          <span className="text-muted small">No files shared yet.</span>
        ) : (
          <div className="d-flex flex-column gap-2">
            {files.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="d-flex align-items-center gap-2 text-decoration-none text-body small"
              >
                <FileIcon kind={item.kind} size={18} />
                <span className="text-truncate">{item.name}</span>
                {item.sizeKb > 0 && (
                  <span className="text-muted ms-auto flex-shrink-0">
                    {(item.sizeKb / 1024).toFixed(1)} MB
                  </span>
                )}
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="px-3 py-3 d-flex flex-column gap-2">
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => onMarkRead(conversation.id)}
        >
          <CheckCheck size={14} className="me-1" /> Mark as read
        </Button>
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => onToggleArchive(conversation.id)}
        >
          <Archive size={14} className="me-1" />{" "}
          {conversation.archived ? "Unarchive conversation" : "Archive conversation"}
        </Button>
      </div>
    </div>
  );
}

/**
 * Messages page — a thin 3-pane shell. The inbox list and the thread are
 * shared components (also used by the floating chat widget); this page
 * only owns the selected conversation, the details pane and the layout.
 * No KPI cards, no big page header.
 */
export function MessagesPage() {
  const [conversationId, setConversationId] = useState("c-1");
  // Focus mode: one toggle hides the conversation list and the contact
  // details so only the thread shows, full-width. Toggle back to restore.
  const [focusMode, setFocusMode] = useState(false);
  // Open on wide screens (the third pane), closed on phones/tablets
  // where details open as a modal instead.
  const [detailsOpen, setDetailsOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 1200,
  );
  const actions = useConversationActions();

  const { data: conversations } = useQuery({
    queryKey: ["conversations", ""],
    queryFn: () => chatMock.conversations(""),
  });
  const { data: messages } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => chatMock.messages(conversationId),
  });
  const active = conversations?.find((c) => c.id === conversationId);

  return (
    <>
      <ChatStyles />
      <div className="asb-chat">
        <section
          className={clsx(
            "asb-chat-list",
            conversationId && "asb-chat-list--hidden-mobile",
            focusMode && "asb-chat-list--focus-hidden",
          )}
          aria-label="Conversations"
        >
          <ConversationList
            activeId={conversationId}
            onSelect={setConversationId}
          />
        </section>

        <section
          className={clsx(
            "asb-chat-thread",
            !conversationId && "asb-chat-thread--hidden-mobile",
          )}
          aria-label="Conversation"
        >
          <ChatThread
            conversationId={conversationId}
            onBack={() => {
              setConversationId("");
              setFocusMode(false);
            }}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((value) => !value)}
            focusMode={focusMode}
            onToggleFocus={() => setFocusMode((value) => !value)}
          />
        </section>

        {detailsOpen && active && !focusMode && (
          <aside
            className="asb-chat-details d-none d-xl-flex flex-column"
            aria-label="Contact details"
          >
            <ContactDetails
              conversation={active}
              messages={messages ?? []}
              onToggleMute={(id) => actions.toggleMute.mutate(id)}
              onToggleArchive={(id) => actions.toggleArchive.mutate(id)}
              onMarkRead={(id) => actions.markRead.mutate(id)}
            />
          </aside>
        )}
        <div className="d-xl-none">
          <Modal
            open={detailsOpen && active !== undefined && !focusMode}
            title={active?.name ?? "Contact details"}
            onClose={() => setDetailsOpen(false)}
          >
            {active && (
              <ContactDetails
                conversation={active}
                messages={messages ?? []}
                onToggleMute={(id) => actions.toggleMute.mutate(id)}
                onToggleArchive={(id) => actions.toggleArchive.mutate(id)}
                onMarkRead={(id) => actions.markRead.mutate(id)}
              />
            )}
          </Modal>
        </div>
      </div>
    </>
  );
}
