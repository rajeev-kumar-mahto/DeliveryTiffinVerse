import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Forward,
  Info,
  MessageSquare,
  Mic,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Pause,
  Phone,
  Play,
  Reply,
  Search,
  Send,
  Smile,
  Square,
  Trash2,
  Video,
  X,
} from "lucide-react";
import clsx from "clsx";
import { format } from "date-fns";
import {
  chatMock,
  type ChatAttachment,
  type ChatMessageItem,
  type Conversation,
  type MessageStatus,
} from "@/mocks/chatApi";
import { kindFromName } from "@/mocks/filesApi";
import { Avatar } from "@/components/ui/display";
import { EmojiPicker, REACTION_EMOJIS } from "@/components/ui/EmojiPicker";
import { ReactionBar } from "@/components/ui/ReactionBar";
import { FileIcon } from "@/components/ui/FileIcon";
import { ConfirmModal, Modal } from "@/components/ui/Modal";
import { FileUploader } from "@/components/ui/FileUploader";
import type { UploadedFile } from "@/components/ui/FileUploader";
import { Button, EmptyState, Loading } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils/format";
import { useUiStore } from "@/lib/store/ui";
import { ConversationStatusBadge } from "@/features/messages/ConversationList";
import { useConversationActions } from "@/features/messages/useConversationActions";

/* Curated GIF set, stored locally under public/seed/gifs so the picker
   works offline — no hotlinked GIFs. Full GIF search needs a Giphy key,
   so the picker searches this starter set instead. */
const GIFS: { label: string; tags: string; url: string }[] = [
  { label: "Hello", tags: "hello hi hey greeting", url: "/seed/gifs/hello.gif" },
  { label: "Happy dance", tags: "happy dance celebrate excited", url: "/seed/gifs/happy-dance.gif" },
  { label: "Celebration dance", tags: "celebrate dance party office", url: "/seed/gifs/celebration.gif" },
  { label: "Cheering you on", tags: "cheer support good luck rooting", url: "/seed/gifs/cheering.gif" },
  { label: "Computer on fire", tags: "fire problem oops broken", url: "/seed/gifs/computer-fire.gif" },
  { label: "Waiting", tags: "waiting bored patience", url: "/seed/gifs/waiting.gif" },
];

function allAttachments(message: ChatMessageItem): ChatAttachment[] {
  return message.attachments ?? (message.attachment ? [message.attachment] : []);
}

function formatDuration(totalSec: number): string {
  return `0:${String(Math.max(0, Math.round(totalSec))).padStart(2, "0")}`;
}

function VoiceRecorder({
  onRecorded,
  disabled,
}: {
  onRecorded: (voice: { url: string; durationSec: number }) => void;
  disabled?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef(0);

  const stop = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    recorderRef.current?.stop();
  };

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => chunksRef.current.push(event.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const durationSec = Math.max(
          1,
          Math.round((Date.now() - startRef.current) / 1000),
        );
        onRecorded({ url: URL.createObjectURL(blob), durationSec });
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        setSeconds(0);
      };
      recorderRef.current = recorder;
      startRef.current = Date.now();
      recorder.start();
      setRecording(true);
      timerRef.current = window.setInterval(
        () => setSeconds(Math.round((Date.now() - startRef.current) / 1000)),
        500,
      );
    } catch {
      setError(
        "Microphone is not available in this browser or permission was denied.",
      );
    }
  };

  useEffect(
    () => () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  return (
    <span className="d-inline-flex align-items-center gap-1 flex-shrink-0">
      {recording ? (
        <>
          <span className="badge text-bg-danger">● {seconds}s</span>
          <button
            type="button"
            className="btn btn-danger"
            aria-label="Stop recording"
            onClick={stop}
          >
            <Square size={15} /> Stop
          </button>
        </>
      ) : (
        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label="Record a voice note"
          disabled={disabled}
          onClick={() => void start()}
        >
          <Mic size={16} />
        </button>
      )}
      {error && <span className="text-danger small">{error}</span>}
    </span>
  );
}

function VoiceBubble({
  voice,
  mine,
}: {
  voice: { url: string; durationSec: number };
  mine: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const playable = voice.url.startsWith("blob:") || voice.url.startsWith("http");
  const bars = useMemo(
    () => Array.from({ length: 28 }, (_, i) => 6 + ((i * 7 + 3) % 18)),
    [],
  );

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(
    () => () => {
      stopTimer();
      audioRef.current?.pause();
    },
    [],
  );

  const toggle = () => {
    if (playing) {
      audioRef.current?.pause();
      stopTimer();
      setPlaying(false);
      return;
    }
    if (progressRef.current >= 1) {
      progressRef.current = 0;
      setProgress(0);
    }
    setPlaying(true);
    if (playable) {
      void audioRef.current?.play();
    } else {
      // No audio to play (a shared voice note) — animate the waveform
      // over the note's length instead.
      timerRef.current = window.setInterval(() => {
        progressRef.current += 0.25 / voice.durationSec;
        if (progressRef.current >= 1) {
          progressRef.current = 1;
          setProgress(1);
          stopTimer();
          setPlaying(false);
        } else {
          setProgress(progressRef.current);
        }
      }, 250);
    }
  };

  const elapsed = Math.round(progress * voice.durationSec);
  return (
    <span className="d-flex align-items-center gap-2">
      <audio
        ref={audioRef}
        src={playable ? voice.url : undefined}
        preload="metadata"
        className="d-none"
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          if (audio.duration) {
            progressRef.current = audio.currentTime / audio.duration;
            setProgress(progressRef.current);
          }
        }}
        onEnded={() => {
          setPlaying(false);
          progressRef.current = 0;
          setProgress(0);
        }}
        aria-label={`Voice note, ${voice.durationSec} seconds`}
      />
      <button
        type="button"
        className={clsx(
          "btn btn-sm rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0",
          mine ? "btn-light" : "btn-primary",
        )}
        style={{ width: 28, height: 28, padding: 0 }}
        aria-label={playing ? "Pause voice note" : "Play voice note"}
        onClick={toggle}
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
      </button>
      <span
        className="d-flex align-items-end gap-px"
        style={{ height: 24 }}
        aria-hidden="true"
      >
        {bars.map((height, i) => {
          const played = i / bars.length <= progress;
          return (
            <span
              key={i}
              style={{
                width: 3,
                height,
                borderRadius: 2,
                backgroundColor: mine
                  ? played
                    ? "color-mix(in srgb, var(--tblr-primary-fg, #fff) 95%, transparent)"
                    : "color-mix(in srgb, var(--tblr-primary-fg, #fff) 40%, transparent)"
                  : played
                    ? "var(--tblr-primary)"
                    : "var(--bs-secondary-bg)",
              }}
            />
          );
        })}
      </span>
      <span className="small opacity-75 text-nowrap">
        {formatDuration(elapsed)} / {formatDuration(voice.durationSec)}
      </span>
    </span>
  );
}

function AttachmentCard({ attachment }: { attachment: ChatAttachment }) {
  if (
    attachment.isImage &&
    (attachment.url.startsWith("http") || attachment.url.startsWith("blob:"))
  ) {
    return (
      <a href={attachment.url} target="_blank" rel="noreferrer">
        <img
          src={attachment.url}
          alt={attachment.name}
          className="rounded img-fluid"
          style={{ maxWidth: 240 }}
        />
      </a>
    );
  }
  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noreferrer"
      download={attachment.name}
      className="d-flex align-items-center gap-2 text-decoration-none border rounded p-2 bg-body"
    >
      <FileIcon kind={attachment.kind} size={20} />
      <span className="min-w-0">
        <span className="d-block small fw-semibold text-truncate">
          {attachment.name}
        </span>
        <span className="text-muted small">
          {attachment.kind.toUpperCase()}
          {attachment.sizeKb > 0 &&
            ` · ${(attachment.sizeKb / 1024).toFixed(1)} MB`}
          {" · "}open / download
        </span>
      </span>
    </a>
  );
}

function Ticks({ status }: { status?: MessageStatus }) {
  if (status === "read") {
    return (
      <span className="text-info" title="Read" aria-label="Read">
        <CheckCheck size={14} />
      </span>
    );
  }
  if (status === "delivered") {
    return (
      <span className="opacity-50" title="Delivered" aria-label="Delivered">
        <CheckCheck size={14} />
      </span>
    );
  }
  return (
    <span title="Sent" aria-label="Sent">
      <Check size={14} />
    </span>
  );
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const index = text.toLowerCase().indexOf(q.toLowerCase());
  if (index === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + q.length)}</mark>
      {text.slice(index + q.length)}
    </>
  );
}

function GifPicker({
  onPick,
}: {
  onPick: (gif: (typeof GIFS)[number]) => void;
}) {
  const [query, setQuery] = useState("");
  const list = GIFS.filter(
    (gif) =>
      !query.trim() ||
      `${gif.label} ${gif.tags}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div>
      <input
        className="form-control form-control-sm mb-2"
        placeholder="Search GIFs…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Search GIFs"
      />
      <div
        className="d-flex flex-wrap gap-1"
        style={{ maxHeight: 260, overflowY: "auto" }}
      >
        {list.map((gif) => (
          <button
            key={gif.url}
            type="button"
            className="btn p-0 border-0"
            onClick={() => onPick(gif)}
            title={gif.label}
            aria-label={`Send GIF: ${gif.label}`}
          >
            <img
              src={gif.url}
              alt={gif.label}
              className="rounded"
              style={{ width: 88, height: 88, objectFit: "cover" }}
              loading="lazy"
            />
          </button>
        ))}
      </div>
      {list.length === 0 && (
        <p className="text-muted small mb-0">No GIFs match “{query}”.</p>
      )}
      <p className="text-muted small mb-0 mt-2">
        Starter set — full GIF search needs a Giphy key.
      </p>
    </div>
  );
}

function startOfDay(value: Date): number {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
}

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return formatDate(iso);
}

/**
 * One conversation thread, shared by the /messages page and the floating
 * chat widget. Header carries the Olavc-style context (what the
 * conversation is about + the other party + status + the quoted opening
 * message); bubbles are theme-primary for mine / muted for theirs with a
 * sender label and small timestamp; reactions live on hover over a bubble
 * only — there is no permanent "+" anywhere.
 */
export function ChatThread({
  conversationId,
  onBack,
  detailsOpen,
  onToggleDetails,
  focusMode,
  onToggleFocus,
  compact,
}: {
  conversationId: string;
  onBack?: () => void;
  detailsOpen?: boolean;
  onToggleDetails?: () => void;
  /** Focus mode: panels hidden, thread only. */
  focusMode?: boolean;
  onToggleFocus?: () => void;
  compact?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessageItem | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<"emoji" | "gif">("emoji");
  const [forwardMessage, setForwardMessage] =
    useState<ChatMessageItem | null>(null);
  const [deletingMessage, setDeletingMessage] =
    useState<ChatMessageItem | null>(null);
  const [voice, setVoice] = useState<{
    url: string;
    durationSec: number;
  } | null>(null);
  const [typing, setTyping] = useState(false);
  const [moreOpenId, setMoreOpenId] = useState<string | null>(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [attachSession, setAttachSession] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [threadSearchOpen, setThreadSearchOpen] = useState(false);
  const [threadQuery, setThreadQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const threadRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<number | null>(null);
  const client = useQueryClient();
  const pushToast = useUiStore((state) => state.pushToast);
  const { patchEverywhere } = useConversationActions();

  const { data: conversations } = useQuery({
    queryKey: ["conversations", ""],
    queryFn: () => chatMock.conversations(""),
  });
  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => chatMock.messages(conversationId),
  });
  const active = conversations?.find((c) => c.id === conversationId);
  const locked = active?.status === "rejected";

  const invalidate = () => {
    void client.invalidateQueries({ queryKey: ["messages", conversationId] });
    void client.invalidateQueries({ queryKey: ["conversations"] });
  };

  const send = useMutation({
    mutationFn: (input: {
      text: string;
      attachments?: ChatAttachment[];
      voice?: { url: string; durationSec: number };
    }) =>
      chatMock.send({
        conversationId,
        text: input.text,
        replyToId: replyTo?.id,
        attachments: input.attachments,
        voice: input.voice,
      }),
    onSuccess: () => {
      invalidate();
      setDraft("");
      setReplyTo(null);
      setUploadedFiles([]);
      setVoice(null);
      setTyping(true);
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = window.setTimeout(() => {
        void chatMock.reply(conversationId).then(() => {
          invalidate();
          setTyping(false);
        });
      }, 1200);
    },
  });
  const react = useMutation({
    mutationFn: ({ id, emoji }: { id: string; emoji: string }) =>
      chatMock.toggleReaction(id, emoji),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => chatMock.deleteMessage(id),
    onSuccess: () => {
      invalidate();
      pushToast({ title: "Message deleted", variant: "info" });
    },
  });
  const forward = useMutation({
    mutationFn: ({ id, to }: { id: string; to: string }) =>
      chatMock.forward(id, to),
    onSuccess: () => {
      invalidate();
      setForwardMessage(null);
      pushToast({ title: "Message forwarded", variant: "success" });
    },
  });
  const respond = useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) =>
      chatMock.respondIntroduction(id, accept),
    onSuccess: (conversation) => {
      patchEverywhere(conversation.id, { status: conversation.status });
      void client.invalidateQueries({ queryKey: ["conversations"] });
      pushToast({
        title:
          conversation.status === "active"
            ? "Introduction accepted — messaging is open"
            : "Introduction rejected",
        variant: conversation.status === "active" ? "success" : "info",
      });
    },
  });

  // Opening a conversation marks it read — and the list must refetch so
  // the cleared unread badge shows at once. The optimistic setQueriesData
  // below is required: an invalidate alone lagged exactly one refetch
  // behind.
  useEffect(() => {
    if (!conversationId) return;
    let alive = true;
    void chatMock.markRead(conversationId).then(() => {
      if (!alive) return;
      client.setQueriesData<Conversation[]>(
        { queryKey: ["conversations"] },
        (old) =>
          old?.map((c) =>
            c.id === conversationId ? { ...c, unread: 0 } : c,
          ),
      );
      void client.invalidateQueries({ queryKey: ["conversations"] });
    });
    return () => {
      alive = false;
    };
  }, [conversationId, client]);

  useEffect(
    () => () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    },
    [],
  );
  useEffect(() => {
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    setTyping(false);
    setThreadQuery("");
    setThreadSearchOpen(false);
    setMoreOpenId(null);
    setReplyTo(null);
  }, [conversationId]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoreOpenId(null);
        setEmojiOpen(false);
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);

  const searchMatches = useMemo(() => {
    const q = threadQuery.trim().toLowerCase();
    if (!q) return [];
    return (messages ?? []).filter((m) => m.text.toLowerCase().includes(q));
  }, [messages, threadQuery]);

  const displayed = useMemo(
    () => (threadQuery.trim() ? searchMatches : (messages ?? [])),
    [messages, searchMatches, threadQuery],
  );

  useEffect(() => {
    if (!threadSearchOpen || !threadQuery.trim() || searchMatches.length === 0)
      return;
    const match = searchMatches[matchIndex % searchMatches.length];
    document
      .getElementById(`msg-${match.id}`)
      ?.scrollIntoView({ block: "center" });
  }, [matchIndex, searchMatches, threadQuery, threadSearchOpen]);

  useEffect(() => {
    if (threadQuery.trim()) return;
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight });
  }, [messages, typing, threadQuery]);

  const pendingDone = uploadedFiles.filter((f) => f.status === "done");
  const pendingAttachments: ChatAttachment[] = pendingDone.map((f) => ({
    id: f.id,
    name: f.file.name,
    kind: kindFromName(f.file.name),
    sizeKb: Math.round(f.file.size / 1024),
    url: f.previewUrl ?? f.objectUrl,
    isImage: f.file.type.startsWith("image/"),
  }));
  const canSend =
    !locked &&
    (!!draft.trim() || pendingAttachments.length > 0 || voice !== null);

  const sendDraft = () => {
    if (!canSend) return;
    send.mutate({
      text: draft.trim(),
      attachments:
        pendingAttachments.length > 0 ? pendingAttachments : undefined,
      voice: voice ?? undefined,
    });
  };

  const sendGif = (gif: (typeof GIFS)[number]) => {
    if (locked) return;
    setEmojiOpen(false);
    send.mutate({
      text: "",
      attachments: [
        {
          id: `a-gif-${Date.now()}`,
          name: `${gif.label}.gif`,
          kind: "image",
          sizeKb: 0,
          url: gif.url,
          isImage: true,
        },
      ],
    });
  };

  const grouped = useMemo(() => {
    const days: {
      date: string;
      label: string;
      runs: {
        key: string;
        author: string;
        mine: boolean;
        items: ChatMessageItem[];
      }[];
    }[] = [];
    for (const message of displayed) {
      const date = formatDate(message.at);
      let day = days[days.length - 1];
      if (!day || day.date !== date) {
        day = { date, label: dayLabel(message.at), runs: [] };
        days.push(day);
      }
      const lastRun = day.runs[day.runs.length - 1];
      const prev = lastRun?.items[lastRun.items.length - 1];
      const gapOk = prev
        ? new Date(message.at).getTime() - new Date(prev.at).getTime() <
          5 * 60 * 1000
        : false;
      if (lastRun && lastRun.author === message.author && gapOk) {
        lastRun.items.push(message);
      } else {
        day.runs.push({
          key: `${message.id}-run`,
          author: message.author,
          mine: message.mine,
          items: [message],
        });
      }
    }
    return days;
  }, [displayed]);

  const firstMessage = messages?.[0] ?? null;

  if (!active) {
    return (
      <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center text-center p-4">
        <MessageSquare size={40} className="text-muted mb-3" />
        <strong>Select a conversation</strong>
        <span className="text-muted small">
          Choose a conversation on the left to read messages and reply.
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="d-flex align-items-center gap-2 px-2 py-2 border-bottom flex-shrink-0">
        {onBack && (
          <button
            type="button"
            className={clsx(
              "btn btn-sm btn-outline-secondary flex-shrink-0",
              !compact && "d-md-none",
            )}
            onClick={onBack}
            aria-label="Back to conversations"
          >
            <ArrowLeft size={15} />
          </button>
        )}
        <span className="position-relative flex-shrink-0">
          <Avatar name={active.name} color={active.color} size={32} soft />
          {active.online && (
            <span
              className="position-absolute bottom-0 end-0 bg-success rounded-circle"
              style={{
                width: 10,
                height: 10,
                border: "2px solid var(--bs-body-bg)",
              }}
              title="Online"
            />
          )}
        </span>
        <div className="flex-grow-1 min-w-0">
          <strong className="d-flex align-items-center gap-2 text-truncate">
            <span className="text-truncate">{active.name}</span>
            <span className="d-none d-sm-inline-flex flex-shrink-0">
              <ConversationStatusBadge status={active.status} />
            </span>
          </strong>
          <span className="text-muted small d-block text-truncate">
            {typing ? (
              <span aria-live="polite">
                typing
                <span className="asb-typing-dot">.</span>
                <span className="asb-typing-dot">.</span>
                <span className="asb-typing-dot">.</span>
              </span>
            ) : (
              <>
                {active.online ? "Online" : "Offline"}
                {active.role ? ` · ${active.role}` : ""}
              </>
            )}
          </span>
        </div>
        {!compact && (
          <>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary flex-shrink-0 d-none d-sm-inline-flex"
              title="Voice call"
              aria-label="Voice call"
              onClick={() =>
                pushToast({
                  title: "Voice calls are not available yet",
                  variant: "info",
                })
              }
            >
              <Phone size={15} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary flex-shrink-0 d-none d-sm-inline-flex"
              title="Video call"
              aria-label="Video call"
              onClick={() =>
                pushToast({
                  title: "Video calls are not available yet",
                  variant: "info",
                })
              }
            >
              <Video size={15} />
            </button>
          </>
        )}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary flex-shrink-0"
          title="Search in conversation"
          aria-label="Search in conversation"
          aria-pressed={threadSearchOpen}
          onClick={() => {
            setThreadSearchOpen((value) => !value);
            if (threadSearchOpen) setThreadQuery("");
          }}
        >
          <Search size={15} />
        </button>
        {onToggleFocus && (
          <button
            type="button"
            className={clsx(
              "btn btn-sm flex-shrink-0",
              focusMode ? "btn-secondary" : "btn-outline-secondary",
            )}
            title={focusMode ? "Show panels" : "Hide panels — focus on this chat"}
            aria-label={focusMode ? "Show panels" : "Hide panels"}
            aria-pressed={focusMode}
            onClick={onToggleFocus}
          >
            {focusMode ? (
              <PanelLeftOpen size={15} />
            ) : (
              <PanelLeftClose size={15} />
            )}
          </button>
        )}
        {onToggleDetails && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary flex-shrink-0"
            title="Contact details"
            aria-label="Contact details"
            aria-pressed={detailsOpen}
            onClick={onToggleDetails}
          >
            <Info size={15} />
          </button>
        )}
      </div>

      {(active.topic || firstMessage) && (
        <div className="border-bottom px-3 py-2 bg-body-tertiary flex-shrink-0">
          {active.topic && (
            <span className="small d-block">
              <span className="text-muted">About: </span>
              <span className="fw-semibold">{active.topic}</span>
            </span>
          )}
          {firstMessage && (
            <span className="text-muted small d-block mt-1">
              {firstMessage.author} wrote: “{firstMessage.text}”
            </span>
          )}
        </div>
      )}

      {active.status === "requested" && (
        <div className="border-bottom px-3 py-2 bg-body-tertiary flex-shrink-0">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="small fw-semibold flex-grow-1">
              Respond to this introduction request
            </span>
            <Button
              size="sm"
              loading={respond.isPending}
              onClick={() =>
                respond.mutate({ id: active.id, accept: true })
              }
            >
              <Check size={14} className="me-1" /> Accept
            </Button>
            <Button
              size="sm"
              variant="outline-secondary"
              disabled={respond.isPending}
              onClick={() =>
                respond.mutate({ id: active.id, accept: false })
              }
            >
              <X size={14} className="me-1" /> Reject
            </Button>
          </div>
        </div>
      )}
      {active.status === "rejected" && (
        <div className="border-bottom px-3 py-2 bg-body-tertiary flex-shrink-0">
          <span className="small text-muted">
            You rejected this introduction — messaging is closed.
          </span>
        </div>
      )}

      {threadSearchOpen && (
        <div className="d-flex align-items-center gap-2 px-3 py-2 border-bottom flex-shrink-0">
          <Search size={15} className="text-muted flex-shrink-0" />
          <input
            className="form-control form-control-sm min-w-0"
            placeholder="Search in this conversation…"
            value={threadQuery}
            onChange={(event) => {
              setThreadQuery(event.target.value);
              setMatchIndex(0);
            }}
            aria-label="Search in this conversation"
            autoFocus
          />
          {threadQuery.trim() && (
            <span className="text-muted small text-nowrap">
              {searchMatches.length === 0
                ? "No results"
                : `${Math.min(matchIndex + 1, searchMatches.length)} of ${searchMatches.length}`}
            </span>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary flex-shrink-0"
            aria-label="Previous result"
            disabled={searchMatches.length === 0}
            onClick={() =>
              setMatchIndex((i) =>
                (i - 1 + searchMatches.length) % searchMatches.length,
              )
            }
          >
            <ChevronUp size={14} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary flex-shrink-0"
            aria-label="Next result"
            disabled={searchMatches.length === 0}
            onClick={() =>
              setMatchIndex((i) => (i + 1) % searchMatches.length)
            }
          >
            <ChevronDown size={14} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary flex-shrink-0"
            aria-label="Close search"
            onClick={() => {
              setThreadSearchOpen(false);
              setThreadQuery("");
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div ref={threadRef} className="asb-chat-thread-scroll p-3">
        <div aria-hidden="true" className="asb-chat-scroll-fade" />
        {isLoading ? (
          <Loading label="Loading messages…" />
        ) : (
          grouped.map((group) => (
            <div key={group.date}>
              <div className="text-center my-3">
                <span className="badge text-bg-secondary">
                  {group.label}
                </span>
              </div>
              {group.runs.map((run) => (
                <div key={run.key} className="mb-3">
                  <span
                    className={clsx(
                      "small text-muted d-block mb-1",
                      run.mine && "text-end",
                    )}
                  >
                    {run.mine
                      ? "You"
                      : active.name === run.author && active.role
                        ? `${run.author} (${active.role})`
                        : run.author}
                  </span>
                  {run.items.map((message) => {
                    const reply = messages?.find(
                      (m) => m.id === message.replyToId,
                    );
                    return (
                      <div
                        key={message.id}
                        id={`msg-${message.id}`}
                        className={clsx(
                          "msg-bubble d-flex flex-column mb-1",
                          message.mine
                            ? "align-items-end"
                            : "align-items-start",
                        )}
                      >
                        {reply && (
                          <span className="text-muted small mb-1 border-start border-3 ps-2 text-start">
                            Replying to {reply.author}:{" "}
                            {reply.text.slice(0, 60)}
                          </span>
                        )}
                        <div
                          className={clsx(
                            "rounded-3 px-3 py-2 position-relative",
                            message.mine
                              ? "bg-primary"
                              : "bg-body-secondary",
                          )}
                          style={{
                            maxWidth: "80%",
                            color: message.mine
                              ? "var(--tblr-primary-fg, #fff)"
                              : undefined,
                          }}
                        >
                          {message.text && (
                            <span className="d-block small">
                              <Highlighted
                                text={message.text}
                                query={threadQuery}
                              />
                            </span>
                          )}
                          {allAttachments(message).map((attachment) => (
                            <span
                              key={attachment.id}
                              className="d-block mt-2"
                            >
                              <AttachmentCard attachment={attachment} />
                            </span>
                          ))}
                          {message.voice && (
                            <span className="d-block mt-2">
                              <VoiceBubble
                                voice={message.voice}
                                mine={message.mine}
                              />
                            </span>
                          )}
                          <span
                            className="d-flex align-items-center justify-content-end gap-1 mt-1 opacity-75"
                            style={{ fontSize: 11 }}
                          >
                            {format(new Date(message.at), "HH:mm")}
                            {message.mine && (
                              <Ticks status={message.status} />
                            )}
                          </span>
                        </div>
                        {Object.keys(message.reactions).length > 0 && (
                          <span
                            className={clsx(
                              "asb-reaction-chip",
                              message.mine && "asb-reaction-chip--mine",
                            )}
                          >
                            <ReactionBar
                              reactions={message.reactions}
                              myId="you"
                              onToggle={(emoji) =>
                                react.mutate({ id: message.id, emoji })
                              }
                            />
                          </span>
                        )}
                        <span className="msg-actions d-flex flex-wrap align-items-center gap-1 mt-1 position-relative">
                          <span
                            className="btn-group btn-group-sm"
                            role="group"
                            aria-label="Quick reactions"
                          >
                            {REACTION_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                className="btn btn-outline-secondary"
                                aria-label={`React ${emoji}`}
                                title={`React ${emoji}`}
                                onClick={() =>
                                  react.mutate({
                                    id: message.id,
                                    emoji,
                                  })
                                }
                              >
                                {emoji}
                              </button>
                            ))}
                          </span>
                          <span className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              aria-label="Reply"
                              title="Reply"
                              onClick={(event) => {
                                event.stopPropagation();
                                setMoreOpenId(null);
                                setReplyTo(message);
                              }}
                            >
                              <Reply size={13} />
                            </button>
                            {message.mine && (
                              <button
                                type="button"
                                className="btn btn-outline-danger"
                                aria-label="Delete message"
                                title="Delete"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setMoreOpenId(null);
                                  setDeletingMessage(message);
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              aria-label="More actions"
                              aria-expanded={moreOpenId === message.id}
                              title="More actions"
                              onClick={(event) => {
                                event.stopPropagation();
                                setMoreOpenId((current) =>
                                  current === message.id
                                    ? null
                                    : message.id,
                                );
                              }}
                            >
                              <MoreHorizontal size={13} />
                            </button>
                          </span>
                          {moreOpenId === message.id && (
                            <span
                              className="position-absolute bottom-100 start-0 mb-1 card shadow-sm p-1"
                              style={{ zIndex: 10 }}
                            >
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setMoreOpenId(null);
                                  setForwardMessage(message);
                                }}
                              >
                                <Forward size={13} /> Forward
                              </button>
                            </span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ))
        )}
        {typing && active && (
          <div className="d-flex align-items-center gap-2 mb-3">
            <span className="rounded-3 px-3 py-2 bg-body-secondary">
              <span className="asb-typing-dot">●</span>{" "}
              <span className="asb-typing-dot">●</span>{" "}
              <span className="asb-typing-dot">●</span>
            </span>
            <span className="text-muted small">
              {active.name} is typing…
            </span>
          </div>
        )}
        {!isLoading && (messages?.length ?? 0) === 0 && (
          <EmptyState
            icon={MessageSquare}
            title="No messages yet"
            message="Send the first message to start this conversation."
          />
        )}
        {!isLoading &&
          threadQuery.trim() &&
          searchMatches.length === 0 && (
            <EmptyState
              icon={Search}
              title="No results"
              message={`Nothing in this conversation matches “${threadQuery.trim()}”.`}
            />
          )}
      </div>

      {replyTo && (
        <div className="alert alert-info d-flex justify-content-between align-items-center py-2 mx-3 mb-0">
          <span className="small">
            Replying to {replyTo.author}: {replyTo.text.slice(0, 60)}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-link"
            onClick={() => setReplyTo(null)}
          >
            Cancel
          </button>
        </div>
      )}
      {uploadedFiles.length > 0 && (
        <div className="mx-3 mb-0 d-flex flex-column gap-1">
          {uploadedFiles.map((file) => (
            <div
              key={file.id}
              className="alert alert-secondary d-flex justify-content-between align-items-center py-2 mb-0"
            >
              <span className="small d-flex align-items-center gap-2 min-w-0">
                <FileIcon kind={kindFromName(file.file.name)} size={16} />
                <span className="text-truncate">{file.file.name}</span>
                <span className="text-muted flex-shrink-0">
                  {file.status === "done"
                    ? "ready to send"
                    : file.status === "uploading"
                      ? `uploading ${file.progress}%`
                      : file.status}
                </span>
              </span>
              <button
                type="button"
                className="btn btn-sm btn-link flex-shrink-0"
                onClick={() =>
                  setUploadedFiles((current) =>
                    current.filter((item) => item.id !== file.id),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      {voice && (
        <div className="alert alert-secondary d-flex justify-content-between align-items-center py-2 mx-3 mb-0">
          <span className="small">
            Voice note ready — {voice.durationSec}s. It will be sent
            with your next message.
          </span>
          <button
            type="button"
            className="btn btn-sm btn-link"
            onClick={() => setVoice(null)}
          >
            Discard
          </button>
        </div>
      )}
      <div className="p-2 p-md-3 border-top flex-shrink-0">
        <div className="d-flex gap-2 align-items-center position-relative">
          <button
            type="button"
            className="btn btn-outline-secondary flex-shrink-0"
            aria-label="Attach files"
            disabled={locked}
            onClick={() => {
              setAttachSession((n) => n + 1);
              setAttachOpen(true);
            }}
          >
            <Paperclip size={16} />
          </button>
          {locked ? (
            <button
              type="button"
              className="btn btn-outline-secondary flex-shrink-0"
              aria-label="Record a voice note"
              disabled
            >
              <Mic size={16} />
            </button>
          ) : (
            <VoiceRecorder onRecorded={setVoice} />
          )}
          <input
            className="form-control min-w-0"
            placeholder={
              locked
                ? "Messaging is closed for this conversation"
                : "Type a message…"
            }
            value={draft}
            disabled={locked}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendDraft();
            }}
            aria-label="Type a message"
          />
          <span className="position-relative flex-shrink-0">
            <button
              type="button"
              className="btn btn-outline-secondary"
              aria-label="Emoji and GIF picker"
              aria-expanded={emojiOpen}
              disabled={locked}
              onClick={() => setEmojiOpen((value) => !value)}
            >
              <Smile size={16} />
            </button>
            {emojiOpen && (
              <span
                className="position-absolute bottom-100 end-0 mb-1 d-flex flex-column align-items-end"
                style={{ zIndex: 1080 }}
              >
                <span
                  className="btn-group btn-group-sm mb-1"
                  role="tablist"
                  aria-label="Picker"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pickerTab === "emoji"}
                    className={clsx(
                      "btn",
                      pickerTab === "emoji"
                        ? "btn-primary"
                        : "btn-outline-secondary",
                    )}
                    onClick={() => setPickerTab("emoji")}
                  >
                    Emoji
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pickerTab === "gif"}
                    className={clsx(
                      "btn",
                      pickerTab === "gif"
                        ? "btn-primary"
                        : "btn-outline-secondary",
                    )}
                    onClick={() => setPickerTab("gif")}
                  >
                    GIF
                  </button>
                </span>
                {pickerTab === "emoji" ? (
                  <EmojiPicker
                    onPick={(emoji) => {
                      setDraft((d) => d + emoji);
                      setEmojiOpen(false);
                    }}
                    onClose={() => setEmojiOpen(false)}
                  />
                ) : (
                  <div
                    className="card shadow p-2"
                    style={{ width: 300 }}
                  >
                    <GifPicker onPick={sendGif} />
                  </div>
                )}
              </span>
            )}
          </span>
          <Button
            onClick={sendDraft}
            loading={send.isPending}
            disabled={!canSend}
            aria-label="Send message"
            className="flex-shrink-0"
          >
            <Send size={15} />
          </Button>
        </div>
        <div className="text-muted small mt-2">
          Enter to send · Files and voice notes send with your next
          message.
        </div>
      </div>

      <Modal
        open={attachOpen}
        title="Attach files"
        size="lg"
        onClose={() => setAttachOpen(false)}
        footer={
          <>
            <Button
              variant="outline-secondary"
              onClick={() => setAttachOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={() => setAttachOpen(false)}>
              Done
              {uploadedFiles.length > 0 ? ` (${uploadedFiles.length})` : ""}
            </Button>
          </>
        }
      >
        <FileUploader
          key={attachSession}
          accept="*/*"
          multiple
          maxSizeMb={10}
          onFiles={setUploadedFiles}
        />
      </Modal>
      <Modal
        open={forwardMessage !== null}
        title="Forward message"
        onClose={() => setForwardMessage(null)}
        footer={
          <Button
            variant="outline-secondary"
            onClick={() => setForwardMessage(null)}
          >
            Cancel
          </Button>
        }
      >
        {forwardMessage && (
          <div className="d-flex flex-column gap-1">
            <p className="text-muted small mb-2">
              “{forwardMessage.text.slice(0, 80)}
              {forwardMessage.text.length > 80 ? "…" : ""}”
            </p>
            {(conversations ?? [])
              .filter((c) => c.id !== conversationId)
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="btn btn-outline-secondary d-flex align-items-center gap-2 text-start"
                  disabled={forward.isPending}
                  onClick={() =>
                    forward.mutate({ id: forwardMessage.id, to: c.id })
                  }
                >
                  <Avatar name={c.name} color={c.color} size={28} soft />
                  <span className="flex-grow-1 min-w-0 text-truncate">
                    {c.name}
                  </span>
                  {c.online && (
                    <span className="badge text-bg-success">Online</span>
                  )}
                </button>
              ))}
          </div>
        )}
      </Modal>
      <ConfirmModal
        open={deletingMessage !== null}
        title="Delete message?"
        message={
          deletingMessage
            ? `Delete “${deletingMessage.text.slice(0, 80)}${deletingMessage.text.length > 80 ? "…" : ""}”? This cannot be undone.`
            : ""
        }
        loading={remove.isPending}
        onClose={() => setDeletingMessage(null)}
        onConfirm={() => {
          if (!deletingMessage) return;
          remove.mutate(deletingMessage.id);
          setDeletingMessage(null);
        }}
      />
    </>
  );
}
