import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Flag,
  FolderInput,
  Forward,
  Inbox,
  Keyboard,
  Mail,
  MailOpen,
  MoreHorizontal,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  PenLine,
  Pencil,
  Printer,
  RefreshCw,
  Reply,
  ReplyAll,
  Send,
  Star,
  Tag,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import clsx from "clsx";
import { z } from "zod";
import {
  emailMock,
  type EmailAttachment,
  type EmailCategory,
  type EmailFolder,
  type EmailMessage,
  type EmailSignature,
} from "@/mocks/emailApi";
import { kindFromName, type FileKind } from "@/mocks/filesApi";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import {
  FileUploader,
  type UploadedFile,
} from "@/components/ui/FileUploader";
import { ConfirmModal, Modal } from "@/components/ui/Modal";
import { ShortcutsModal } from "@/components/ui/ShortcutsModal";
import {
  CsvImport,
  SavedViewsBar,
  useSavedViews,
  useSelectedIds,
  type SavedView,
  type SavedViewState,
} from "@/components/ui/tableTools";
import { Button, EmptyState, Loading } from "@/components/ui/primitives";
import { Avatar } from "@/components/ui/display";
import { FileIcon } from "@/components/ui/FileIcon";
import { SearchInput } from "@/components/ui/forms";
import { buildCsv, downloadBlob } from "@/lib/api/exports";
import { formatCount, formatDate, formatDateTime } from "@/lib/utils/format";
import { useUiStore } from "@/lib/store/ui";
import { useAuthStore } from "@/lib/store/auth";

/** 'starred' is a virtual folder (starred flag, never a stored folder). */
type Folder = EmailFolder | "starred";
type StatusFilter = "all" | "unread" | "starred" | "attachments";

const FOLDERS: { id: Folder; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "starred", label: "Starred", icon: Star },
  { id: "sent", label: "Sent", icon: Send },
  { id: "drafts", label: "Drafts", icon: Pencil },
  { id: "snoozed", label: "Snoozed", icon: Clock },
  { id: "archive", label: "Archive", icon: Archive },
  { id: "trash", label: "Trash", icon: Trash2 },
];

/** Real (stored) folders — the only valid move targets. */
const MOVE_TARGETS: { id: EmailFolder; label: string; icon: typeof Inbox }[] =
  FOLDERS.filter((f) => f.id !== "starred") as {
    id: EmailFolder;
    label: string;
    icon: typeof Inbox;
  }[];

const EMPTY_STATES: Record<Folder, { title: string; message: string }> = {
  inbox: {
    title: "Inbox zero",
    message: "No mail in your inbox. New mail shows up here.",
  },
  starred: {
    title: "No starred mail",
    message: "Star a message to pin it here.",
  },
  sent: { title: "Nothing sent yet", message: "Mail you send shows up here." },
  drafts: {
    title: "No drafts",
    message: "Save a draft from the composer and it waits here.",
  },
  snoozed: {
    title: "Nothing snoozed",
    message: "Snooze a message and it waits here until its time comes.",
  },
  archive: {
    title: "Archive is empty",
    message: "Archived mail is kept here, out of the inbox.",
  },
  trash: {
    title: "Trash is empty",
    message: "Deleted mail stays here until you delete it forever.",
  },
};

const CATEGORIES: { id: EmailCategory; label: string }[] = [
  { id: "primary", label: "Primary" },
  { id: "social", label: "Social" },
  { id: "promotions", label: "Promotions" },
];

/** Label colours for the create-label swatches (matches the seed palette). */
const LABEL_COLORS = [
  "#1F2937",
  "#2563EB",
  "#7C3AED",
  "#DB2777",
  "#16A34A",
  "#EA580C",
  "#0891B2",
  "#CA8A04",
];

function labelColor(label: string): string {
  const found = emailMock.getLabels().find((l) => l.name === label);
  if (found) return found.color;
  let hash = 0;
  for (let i = 0; i < label.length; i++)
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  return LABEL_COLORS[hash % LABEL_COLORS.length]!;
}

const AVATAR_COLORS = [
  "#1F2937",
  "#1F2937",
  "#2563EB",
  "#7C3AED",
  "#DB2777",
  "#0891B2",
  "#16A34A",
  "#EA580C",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]!;
}

const FILE_KINDS: FileKind[] = [
  "pdf",
  "word",
  "excel",
  "powerpoint",
  "image",
  "video",
  "audio",
  "zip",
  "code",
  "text",
  "folder",
  "other",
];

function toFileKind(kind: string): FileKind {
  return FILE_KINDS.includes(kind as FileKind) ? (kind as FileKind) : "other";
}

function previewText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtml(html: string): string {
  return previewText(html);
}

function withPrefix(subject: string, prefix: string): string {
  return subject.startsWith(`${prefix}:`) ? subject : `${prefix}: ${subject}`;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function splitAddresses(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function laterToday(): Date {
  const date = new Date();
  date.setHours(18, 0, 0, 0);
  if (date <= new Date()) date.setDate(date.getDate() + 1);
  return date;
}

export function tomorrowAtNine(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return date;
}

export function nextMondayAtNine(): Date {
  const date = new Date();
  const daysUntilMonday = ((8 - date.getDay()) % 7) || 7;
  date.setDate(date.getDate() + daysUntilMonday);
  date.setHours(9, 0, 0, 0);
  return date;
}

export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

/**
 * Download an attachment. Files attached in the composer carry their real
 * bytes (stored as a data URL); the starter's seeded attachments carry no
 * stored file, so they download a small note saying so.
 */
function downloadAttachment(attachment: EmailAttachment): void {
  if (attachment.dataUrl) {
    const link = document.createElement("a");
    link.href = attachment.dataUrl;
    link.download = attachment.name;
    link.click();
    return;
  }
  const text = `Export for "${attachment.name}" (${attachment.size}).\nThis attachment was part of the starter data and carries no stored file — files you attach in the composer download with their real content.`;
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = attachment.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface MenuItem {
  label: string;
  icon?: typeof Inbox;
  danger?: boolean;
  disabled?: boolean;
  /** When set, the item renders as a checkable row (label menus). */
  checked?: boolean;
  onClick: () => void;
}

/** Small dropdown menu (button + absolutely positioned list). */
function ToolMenu({
  icon: Icon,
  label,
  title,
  items,
  disabled,
  alignEnd,
}: {
  icon: typeof Inbox;
  label?: string;
  title: string;
  items: MenuItem[];
  disabled?: boolean;
  alignEnd?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className="position-relative d-inline-flex">
      <button
        type="button"
        className="email-tool-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={title}
        title={title}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon size={15} />
        {label && <span className="small ms-1">{label}</span>}
        <ChevronDown size={12} className="ms-0" />
      </button>
      {open && (
        <>
          <span
            className="position-fixed top-0 start-0 w-100 h-100"
            style={{ zIndex: 1050 }}
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <span
            className={clsx(
              "dropdown-menu show py-1",
              alignEnd && "dropdown-menu-end",
            )}
            style={{ zIndex: 1051, maxHeight: 320, overflowY: "auto" }}
            role="menu"
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                className={clsx(
                  "dropdown-item d-flex align-items-center gap-2 small py-1",
                  item.danger && "text-danger",
                )}
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                {item.checked === undefined ? (
                  item.icon && (
                    <item.icon size={14} className="flex-shrink-0" />
                  )
                ) : (
                  <span
                    className="flex-shrink-0 d-inline-flex align-items-center justify-content-center"
                    style={{ width: 14 }}
                  >
                    {item.checked && <Check size={14} />}
                  </span>
                )}
                <span className="text-truncate">{item.label}</span>
              </button>
            ))}
          </span>
        </>
      )}
    </span>
  );
}

interface ComposeDraft {
  to: string;
  cc?: string;
  subject: string;
  body: string;
  threadId?: string;
}

/** The sent mail plus its pre-signature draft, so send-undo can restore it. */
export interface SentDraft {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  threadId: string;
  attachments: EmailAttachment[];
}

type ScheduleChoice = "now" | "tomorrow" | "monday";

function ComposeModal({
  open,
  initial,
  onClose,
  onSent,
  onEditSignature,
}: {
  open: boolean;
  initial: ComposeDraft;
  onClose: () => void;
  onSent: (sent: EmailMessage, draft: SentDraft) => void;
  onEditSignature: () => void;
}) {
  const client = useQueryClient();
  const pushToast = useUiStore((state) => state.pushToast);
  const user = useAuthStore((state) => state.user);
  const canManage = useAuthStore((state) => state.hasPermission("email.manage"));
  const [signature, setSignature] = useState<EmailSignature>(() =>
    emailMock.getSignature(
      user?.name ?? "Admin",
      user?.email ?? "admin@example.com",
    ),
  );
  const [to, setTo] = useState(initial.to);
  const [cc, setCc] = useState(initial.cc ?? "");
  const [bcc, setBcc] = useState("");
  const [showCc, setShowCc] = useState(Boolean(initial.cc));
  const [showBcc, setShowBcc] = useState(false);
  const [subject, setSubject] = useState(initial.subject);
  const [body, setBody] = useState(initial.body);
  const [attached, setAttached] = useState<UploadedFile[]>([]);
  const [schedule, setSchedule] = useState<ScheduleChoice>("now");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const threadId =
    initial.threadId ?? `t-${Date.now().toString(36)}`;

  /* The signature may have changed since the composer last opened. */
  useEffect(() => {
    if (!open) return;
    setSignature(
      emailMock.getSignature(
        user?.name ?? "Admin",
        user?.email ?? "admin@example.com",
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  const buildAttachments = async (): Promise<EmailAttachment[]> => {
    const rows: EmailAttachment[] = [];
    for (const item of attached) {
      const dataUrl = await readAsDataUrl(item.file);
      rows.push({
        name: item.file.name,
        size: formatBytes(item.file.size),
        bytes: item.file.size,
        kind: kindFromName(item.file.name),
        dataUrl,
      });
    }
    return rows;
  };

  const validate = (): {
    toList: string[];
    ccList: string[];
    bccList: string[];
  } | null => {
    const toList = splitAddresses(to);
    const ccList = splitAddresses(cc);
    const bccList = splitAddresses(bcc);
    if (toList.length === 0) {
      setError("Add at least one recipient.");
      return null;
    }
    const bad = [...toList, ...ccList, ...bccList].find((a) => !isEmail(a));
    if (bad) {
      setError(`“${bad}” is not a valid email address.`);
      return null;
    }
    if (!subject.trim()) {
      setError("Subject is required.");
      return null;
    }
    if (!stripHtml(body)) {
      setError("Write something in the body first.");
      return null;
    }
    setError(null);
    return { toList, ccList, bccList };
  };

  const send = async () => {
    const addresses = validate();
    if (!addresses) return;
    setSaving(true);
    try {
      const attachments = await buildAttachments();
      const finalBody = signature.enabled
        ? `${body}${signature.html}`
        : body;
      const scheduledFor =
        schedule === "tomorrow"
          ? tomorrowAtNine().toISOString()
          : schedule === "monday"
            ? nextMondayAtNine().toISOString()
            : undefined;
      const sent = await emailMock.send({
        to: addresses.toList.join(", "),
        cc: addresses.ccList.join(", ") || undefined,
        bcc: addresses.bccList.join(", ") || undefined,
        subject: subject.trim(),
        body: finalBody,
        attachments,
        scheduledFor,
        threadId,
      });
      void client.invalidateQueries({ queryKey: ["emails"] });
      if (scheduledFor) {
        pushToast({
          title: `Scheduled for ${formatDateTime(scheduledFor)}`,
          variant: "success",
        });
        onClose();
        return;
      }
      onSent(sent, {
        to: addresses.toList.join(", "),
        cc: addresses.ccList.join(", ") || undefined,
        bcc: addresses.bccList.join(", ") || undefined,
        subject: subject.trim(),
        body,
        threadId,
        attachments,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send email.");
    } finally {
      setSaving(false);
    }
  };

  const saveDraft = async () => {
    if (!to.trim() && !subject.trim() && !stripHtml(body)) {
      pushToast({ title: "Nothing to save", message: "The draft is empty.", variant: "info" });
      return;
    }
    setSaving(true);
    try {
      const attachments = await buildAttachments();
      await emailMock.saveDraft({
        to: splitAddresses(to).join(", ") || "—",
        cc: splitAddresses(cc).join(", ") || undefined,
        bcc: splitAddresses(bcc).join(", ") || undefined,
        subject: subject.trim() || "(No subject)",
        body,
        attachments,
        threadId,
      });
      void client.invalidateQueries({ queryKey: ["emails"] });
      pushToast({
        title: "Draft saved",
        message: subject.trim() || "(No subject)",
        variant: "success",
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save draft.");
    } finally {
      setSaving(false);
    }
  };

  const scheduleLabel =
    schedule === "tomorrow"
      ? `Tomorrow, ${formatDateTime(tomorrowAtNine().toISOString())}`
      : schedule === "monday"
        ? `Monday, ${formatDateTime(nextMondayAtNine().toISOString())}`
        : "Send now";
  return (
    <Modal
      open={open}
      title={initial.threadId ? "Reply" : "New message"}
      onClose={onClose}
      size="lg"
      footer={
        <>
          {canManage && (
            <ToolMenu
              icon={Clock}
              label={scheduleLabel}
              title="Choose when to send"
            alignEnd
            items={[
              {
                label: "Send now",
                icon: Send,
                onClick: () => setSchedule("now"),
              },
              {
                label: `Tomorrow, ${formatDateTime(tomorrowAtNine().toISOString())}`,
                icon: Clock,
                onClick: () => setSchedule("tomorrow"),
              },
              {
                label: `Monday, ${formatDateTime(nextMondayAtNine().toISOString())}`,
                icon: Clock,
                onClick: () => setSchedule("monday"),
              },
            ]}
          />
          )}
          <Button variant="secondary" onClick={onClose}>
            Discard
          </Button>
          <Button
            variant="outline-secondary"
            loading={saving}
            onClick={() => void saveDraft()}
          >
            Save draft
          </Button>
          {canManage && (
            <Button
              loading={saving}
              disabled={!to.trim() || !subject.trim()}
              onClick={() => void send()}
            >
              <Send size={15} className="me-1" />
              {schedule === "now" ? "Send" : "Schedule send"}
            </Button>
          )}
        </>
      }
    >
      {error && (
        <p role="alert" className="alert alert-danger py-2 small">
          {error}
        </p>
      )}
      <div className="mb-2 d-flex gap-2 align-items-center">
        <label className="form-label mb-0 flex-shrink-0" htmlFor="compose-to" style={{ width: 56 }}>
          To
        </label>
        <input
          id="compose-to"
          className="form-control form-control-sm"
          type="text"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          placeholder="name@example.com, other@example.com"
        />
        <span className="d-flex gap-1 flex-shrink-0">
          {!showCc && (
            <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setShowCc(true)}>
              Cc
            </button>
          )}
          {!showBcc && (
            <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setShowBcc(true)}>
              Bcc
            </button>
          )}
        </span>
      </div>
      {showCc && (
        <div className="mb-2 d-flex gap-2 align-items-center">
          <label className="form-label mb-0 flex-shrink-0" htmlFor="compose-cc" style={{ width: 56 }}>
            Cc
          </label>
          <input
            id="compose-cc"
            className="form-control form-control-sm"
            type="text"
            value={cc}
            onChange={(event) => setCc(event.target.value)}
            placeholder="cc@example.com"
          />
        </div>
      )}
      {showBcc && (
        <div className="mb-2 d-flex gap-2 align-items-center">
          <label className="form-label mb-0 flex-shrink-0" htmlFor="compose-bcc" style={{ width: 56 }}>
            Bcc
          </label>
          <input
            id="compose-bcc"
            className="form-control form-control-sm"
            type="text"
            value={bcc}
            onChange={(event) => setBcc(event.target.value)}
            placeholder="bcc@example.com"
          />
        </div>
      )}
      <div className="mb-3">
        <input
          className="form-control form-control-sm"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Subject"
          aria-label="Subject"
        />
      </div>
      <RichTextEditor value={body} onChange={setBody} label="Message" />
      <div className="mt-3">
        <FileUploader
          accept="*/*"
          multiple
          maxSizeMb={2}
          onFiles={setAttached}
        />
        <p className="text-muted small mb-0 mt-2">
          Files upload as you add them — anything listed above is attached
          when you send. Attachments are capped at 2 MB each.
        </p>
      </div>
      <div className="mt-3 rounded border bg-body-tertiary px-3 py-2 small">
        <p className="d-flex align-items-center justify-content-between gap-2 mb-0">
          <span className="fw-medium">
            Signature {signature.enabled ? "— added on send" : "— off"}
          </span>
          <button
            type="button"
            className="btn btn-link btn-sm p-0"
            onClick={onEditSignature}
          >
            Edit signature
          </button>
        </p>
        {signature.enabled ? (
          <span
            className="mt-1 d-block text-muted small"
            dangerouslySetInnerHTML={{ __html: signature.html }}
          />
        ) : (
          <span className="mt-1 d-block text-muted small">
            Your signature is turned off. Edit it to turn it back on.
          </span>
        )}
      </div>
    </Modal>
  );
}

function SignatureDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pushToast = useUiStore((state) => state.pushToast);
  const user = useAuthStore((state) => state.user);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [html, setHtml] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [editorKey, setEditorKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const signature = emailMock.getSignature(
      user?.name ?? "Admin",
      user?.email ?? "admin@example.com",
    );
    setName(signature.name);
    setTitle(signature.title);
    setHtml(signature.html);
    setEnabled(signature.enabled);
    setEditorKey((k) => k + 1);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  const save = () => {
    if (!name.trim()) {
      setError("Your name is required for the signature.");
      return;
    }
    emailMock.saveSignature({
      name: name.trim(),
      title: title.trim(),
      html,
      enabled,
    });
    pushToast({
      title: "Signature saved",
      message: enabled
        ? "It will be added to emails you send."
        : "Signature is off — it will not be added.",
      variant: "success",
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title="Email signature"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save signature</Button>
        </>
      }
    >
      {error && (
        <p role="alert" className="alert alert-danger py-2 small">
          {error}
        </p>
      )}
      <div className="mb-3">
        <label className="form-label" htmlFor="signature-name">
          Name
        </label>
        <input
          id="signature-name"
          className="form-control form-control-sm"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="signature-title">
          Title
        </label>
        <input
          id="signature-title"
          className="form-control form-control-sm"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Admin"
        />
      </div>
      <div className="mb-3">
        <RichTextEditor
          key={editorKey}
          value={html}
          onChange={setHtml}
          label="Signature text"
        />
      </div>
      <div className="form-check form-switch">
        <input
          className="form-check-input"
          type="checkbox"
          role="switch"
          id="signature-enabled"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        <label className="form-check-label" htmlFor="signature-enabled">
          Add signature to sent emails
        </label>
      </div>
      <p className="text-muted small mb-0 mt-2">
        Appended below the message body when you send.
      </p>
    </Modal>
  );
}

type SnoozePreset = "today" | "tomorrow" | "monday" | "custom";

function SnoozeDialog({
  open,
  targetLabel,
  onClose,
  onSnooze,
}: {
  open: boolean;
  targetLabel: string;
  onClose: () => void;
  onSnooze: (untilIso: string) => void;
}) {
  const [preset, setPreset] = useState<SnoozePreset>("tomorrow");
  const [custom, setCustom] = useState(() =>
    toLocalInputValue(tomorrowAtNine()),
  );

  useEffect(() => {
    if (!open) return;
    setPreset("tomorrow");
    setCustom(toLocalInputValue(tomorrowAtNine()));
  }, [open ]);

  const presetDate = (value: SnoozePreset): Date | null => {
    if (value === "today") return laterToday();
    if (value === "tomorrow") return tomorrowAtNine();
    if (value === "monday") return nextMondayAtNine();
    return null;
  };

  const confirm = () => {
    if (preset === "custom") {
      if (!custom) return;
      const date = new Date(custom);
      if (Number.isNaN(date.getTime())) return;
      onSnooze(date.toISOString());
      return;
    }
    const date = presetDate(preset);
    if (date) onSnooze(date.toISOString());
  };

  const options: { id: SnoozePreset; label: string; hint: string }[] = [
    {
      id: "today",
      label: "Later today",
      hint: formatDateTime(laterToday().toISOString()),
    },
    {
      id: "tomorrow",
      label: "Tomorrow",
      hint: formatDateTime(tomorrowAtNine().toISOString()),
    },
    {
      id: "monday",
      label: "Monday",
      hint: formatDateTime(nextMondayAtNine().toISOString()),
    },
    { id: "custom", label: "Pick a date and time", hint: "" },
  ];

  return (
    <Modal
      open={open}
      title={`Snooze ${targetLabel}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={confirm}
            disabled={preset === "custom" && !custom}
          >
            <Clock size={15} className="me-1" /> Snooze
          </Button>
        </>
      }
    >
      <p className="text-muted small">
        The message moves to Snoozed and returns to your inbox at the time
        you pick.
      </p>
      <div className="d-flex flex-column gap-2">
        {options.map((option) => (
          <label
            key={option.id}
            className="d-flex align-items-center gap-2 border rounded px-2 py-2"
            style={{ cursor: "pointer" }}
          >
            <input
              type="radio"
              className="form-check-input mt-0 flex-shrink-0"
              name="snooze-preset"
              checked={preset === option.id}
              onChange={() => setPreset(option.id)}
            />
            <span className="flex-grow-1">{option.label}</span>
            {option.hint && (
              <span className="text-muted small">{option.hint}</span>
            )}
          </label>
        ))}
        {preset === "custom" && (
          <input
            type="datetime-local"
            className="form-control form-control-sm"
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            aria-label="Custom snooze date and time"
          />
        )}
      </div>
    </Modal>
  );
}

function LabelsDialog({
  open,
  onClose,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const pushToast = useUiStore((state) => state.pushToast);
  const [labels, setLabels] = useState(() => emailMock.getLabels());
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(LABEL_COLORS[0]!);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    setLabels(emailMock.getLabels());
    setNewName("");
    setRenaming(null);
    setConfirmingDelete(null);
  }, [open ]);

  const refresh = () => {
    setLabels(emailMock.getLabels());
    onChanged();
  };

  const create = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    emailMock.createLabel(trimmed, newColor);
    setNewName("");
    setNewColor(emailMock.nextLabelColor());
    refresh();
    pushToast({ title: `Label “${trimmed}” created`, variant: "success" });
  };

  const commitRename = (oldName: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === oldName) {
      setRenaming(null);
      return;
    }
    emailMock.renameLabel(oldName, trimmed);
    setRenaming(null);
    refresh();
    pushToast({ title: `Label renamed to “${trimmed}”`, variant: "success" });
  };

  const remove = (name: string) => {
    emailMock.deleteLabel(name);
    setConfirmingDelete(null);
    refresh();
    pushToast({ title: `Label “${name}” deleted`, variant: "success" });
  };

  return (
    <Modal
      open={open}
      title="Manage labels"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="d-flex flex-column gap-2 mb-3">
        {labels.map((label) => (
          <div
            key={label.name}
            className="d-flex align-items-center gap-2 border rounded px-2 py-1"
          >
            <span
              className="rounded-circle flex-shrink-0"
              style={{
                width: 10,
                height: 10,
                backgroundColor: label.color,
              }}
            />
            {renaming === label.name ? (
              <span className="d-flex align-items-center gap-1 flex-grow-1 min-w-0">
                <input
                  className="form-control form-control-sm"
                  value={renameValue}
                  autoFocus
                  onChange={(event) => setRenameValue(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") commitRename(label.name);
                    if (event.key === "Escape") setRenaming(null);
                  }}
                  aria-label={`Rename label ${label.name}`}
                />
                <Button
                  size="sm"
                  onClick={() => commitRename(label.name)}
                >
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline-secondary"
                  onClick={() => setRenaming(null)}
                >
                  Cancel
                </Button>
              </span>
            ) : (
              <>
                <span className="flex-grow-1 text-truncate">{label.name}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-link p-0 text-decoration-none"
                  onClick={() => {
                    setRenaming(label.name);
                    setRenameValue(label.name);
                    setConfirmingDelete(null);
                  }}
                >
                  Rename
                </button>
                <button
                  type="button"
                  className={clsx(
                    "btn btn-sm p-0 text-decoration-none",
                    confirmingDelete === label.name
                      ? "btn-link text-danger fw-bold"
                      : "btn-link text-danger",
                  )}
                  onClick={() => {
                    if (confirmingDelete === label.name) remove(label.name);
                    else setConfirmingDelete(label.name);
                  }}
                >
                  {confirmingDelete === label.name
                    ? "Click again to delete"
                    : "Delete"}
                </button>
              </>
            )}
          </div>
        ))}
        {labels.length === 0 && (
          <p className="text-muted small mb-0">
            No labels yet — create one below.
          </p>
        )}
      </div>
      <div className="border-top pt-3">
        <p className="fw-medium small mb-2">Create a label</p>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <input
            className="form-control form-control-sm flex-grow-1"
            style={{ minWidth: 140 }}
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") create();
            }}
            placeholder="Label name"
            aria-label="New label name"
          />
          <span className="d-flex gap-1 align-items-center" role="group" aria-label="Label colour">
            {LABEL_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className="rounded-circle border-0 p-0"
                style={{
                  width: 20,
                  height: 20,
                  backgroundColor: color,
                  outline:
                    newColor === color ? "2px solid var(--tblr-body-color)" : "none",
                  outlineOffset: 1,
                }}
                aria-label={`Colour ${color}`}
                aria-pressed={newColor === color}
                onClick={() => setNewColor(color)}
              />
            ))}
          </span>
          <Button size="sm" disabled={!newName.trim()} onClick={create}>
            Add label
          </Button>
        </div>
      </div>
    </Modal>
  );
}

const emailImportSchema = z.object({
  to: z.string().trim().email("Enter a valid email address."),
  subject: z.string().trim().min(1, "Subject is required."),
  body: z.string().trim().min(1, "Body is required."),
});

type DeleteTarget =
  | { kind: "single"; message: EmailMessage; permanent: boolean }
  | { kind: "thread"; subject: string; permanent: boolean }
  | { kind: "bulk"; count: number; permanent: boolean }
  | { kind: "view"; id: string; name: string };

type SnoozeTarget = { kind: "thread" } | { kind: "bulk" };

interface UndoSend {
  sentId: string;
  draft: SentDraft;
  secondsLeft: number;
}

export function EmailPage() {
  const [folder, setFolder] = useState<Folder>("inbox");
  const [category, setCategory] = useState<EmailCategory>("primary");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [labelFilter, setLabelFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [railOpen, setRailOpen] = useState(false);
  // Focus mode: one toggle hides the folder rail and the message list so
  // only the message body shows, full-width. Toggle back to restore.
  // Selection and folder are kept — nothing is lost while focused.
  const [focusMode, setFocusMode] = useState(false);
  const [deleting, setDeleting] = useState<DeleteTarget | null>(null);
  const [compose, setCompose] = useState<ComposeDraft | null>(null);
  const [composeNonce, setComposeNonce] = useState(0);
  const [signatureOpen, setSignatureOpen] = useState(false);
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [labelsVersion, setLabelsVersion] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [snoozeTarget, setSnoozeTarget] = useState<SnoozeTarget | null>(null);
  const [undo, setUndo] = useState<UndoSend | null>(null);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const selection = useSelectedIds();
  const selectionRef = useRef(selection);
  selectionRef.current = selection;
  const pushToast = useUiStore((state) => state.pushToast);
  const client = useQueryClient();
  const { views, saveView, deleteView, setDefault } = useSavedViews("email");

  const canManage = useAuthStore((state) => state.hasPermission("email.manage"));
  const openCompose = (draft: ComposeDraft) => {
    if (!canManage) return;
    setCompose(draft);
    setComposeNonce((n) => n + 1);
  };

  const patch = useMutation({
    mutationFn: ({
      id,
      patch: p,
    }: {
      id: string;
      patch: Partial<EmailMessage>;
    }) => emailMock.patch(id, p),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["emails"] }),
  });

  const bulkPatch = (patchValue: Partial<EmailMessage>, label: string) => {
    const ids = [...selection.selected];
    if (ids.length === 0) return;
    void Promise.all(ids.map((id) => emailMock.patch(id, patchValue))).then(
      () => {
        void client.invalidateQueries({ queryKey: ["emails"] });
        selection.clear();
        pushToast({
          title: `${ids.length} email${ids.length === 1 ? "" : "s"} ${label}`,
          variant: "success",
        });
      },
    );
  };

  const { data, isLoading } = useQuery({
    queryKey: ["emails", folder, search],
    queryFn: () => emailMock.list(folder, search),
  });
  const { data: inboxMessages } = useQuery({
    queryKey: ["emails", "inbox", ""],
    queryFn: () => emailMock.list("inbox", ""),
  });
  const { data: sentMessages } = useQuery({
    queryKey: ["emails", "sent", ""],
    queryFn: () => emailMock.list("sent", ""),
  });
  const { data: draftMessages } = useQuery({
    queryKey: ["emails", "drafts", ""],
    queryFn: () => emailMock.list("drafts", ""),
  });
  const { data: snoozedMessages } = useQuery({
    queryKey: ["emails", "snoozed", ""],
    queryFn: () => emailMock.list("snoozed", ""),
  });
  const { data: archiveMessages } = useQuery({
    queryKey: ["emails", "archive", ""],
    queryFn: () => emailMock.list("archive", ""),
  });
  const { data: trashMessages } = useQuery({
    queryKey: ["emails", "trash", ""],
    queryFn: () => emailMock.list("trash", ""),
  });
  const { data: starredMessages } = useQuery({
    queryKey: ["emails", "starred", ""],
    queryFn: () => emailMock.list("starred", ""),
  });

  const byFolder: Record<EmailFolder, EmailMessage[]> = {
    inbox: inboxMessages ?? [],
    sent: sentMessages ?? [],
    drafts: draftMessages ?? [],
    snoozed: snoozedMessages ?? [],
    archive: archiveMessages ?? [],
    trash: trashMessages ?? [],
  };
  const starredList = starredMessages ?? [];
  const allMessages = useMemo(
    () => Object.values(byFolder).flat(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [inboxMessages, sentMessages, draftMessages, snoozedMessages, archiveMessages, trashMessages],
  );
  const folderCount = (id: Folder) =>
    id === "starred" ? starredList.length : byFolder[id].length;
  const folderUnread = (id: Folder) =>
    (id === "starred" ? starredList : byFolder[id]).filter((m) => !m.read)
      .length;

  const labelCatalogue = useMemo(
    () => emailMock.getLabels(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [labelsVersion],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<EmailCategory, { total: number; unread: number }> = {
      primary: { total: 0, unread: 0 },
      social: { total: 0, unread: 0 },
      promotions: { total: 0, unread: 0 },
    };
    for (const m of byFolder.inbox) {
      const c = m.category ?? "primary";
      counts[c].total += 1;
      if (!m.read) counts[c].unread += 1;
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inboxMessages]);

  const labelCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of allMessages)
      for (const label of m.labels)
        counts.set(label, (counts.get(label) ?? 0) + 1);
    return counts;
  }, [allMessages]);

  const selected = useMemo(
    () => allMessages.find((m) => m.id === selectedId) ?? null,
    [allMessages, selectedId],
  );
  const viewing = selectedId !== null;

  const visible = useMemo(
    () =>
      (data ?? []).filter((m) => {
        if (labelFilter && !m.labels.includes(labelFilter)) return false;
        if (folder === "inbox" && !labelFilter) {
          if ((m.category ?? "primary") !== category) return false;
        }
        if (statusFilter === "unread" && m.read) return false;
        if (statusFilter === "starred" && !m.starred) return false;
        if (statusFilter === "attachments" && (m.attachments?.length ?? 0) === 0)
          return false;
        return true;
      }),
    [data, statusFilter, folder, category, labelFilter],
  );

  /* Auto-select the first message on desktop so the reading pane is never
     empty; on small screens the list stays on top until a message is picked. */
  useEffect(() => {
    if (selectedId !== null || isLoading || visible.length === 0) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    setSelectedId(visible[0]!.id);
  }, [selectedId, isLoading, visible, folder, category, labelFilter, statusFilter, search]);

  /* Opening a message marks it read. */
  useEffect(() => {
    if (selected && !selected.read)
      patch.mutate({ id: selected.id, patch: { read: true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);

  const { data: threadMessages } = useQuery({
    queryKey: ["email-thread", selected?.threadId ?? ""],
    queryFn: () => emailMock.thread(selected?.threadId ?? ""),
    enabled: Boolean(selected?.threadId),
  });
  const threadList = useMemo(
    () =>
      threadMessages && threadMessages.length > 0
        ? threadMessages
        : selected
          ? [selected]
          : [],
    [threadMessages, selected],
  );
  const latest = threadList[threadList.length - 1] ?? null;
  const threadLabels = useMemo(
    () => [...new Set(threadList.flatMap((m) => m.labels))],
    [threadList],
  );
  const isSnoozed = latest?.folder === "snoozed";

  /* When a new thread is opened, expand only its latest message. */
  const lastSelectedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!threadMessages || threadMessages.length === 0) return;
    if (lastSelectedRef.current === selectedId) return;
    lastSelectedRef.current = selectedId;
    setExpandedIds(
      new Set([threadMessages[threadMessages.length - 1]!.id]),
    );
  }, [threadMessages, selectedId]);

  /* Send-undo countdown: the banner lives for 5 seconds, then the send stands. */
  useEffect(() => {
    if (!undo) return;
    const timer = window.setInterval(() => {
      setUndo((prev) => {
        if (!prev || prev.secondsLeft <= 1) return null;
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [undo]);

  /* Keyboard shortcuts — c compose, j/k move, e archive, # delete, u mark
     unread, r reply, x select. Ignored while typing or while a modal is
     open; "?" opens the app-wide shortcuts list (see the hint line below). */
  useEffect(() => {
    const isTyping = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable) return true;
      return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      if (document.querySelector(".modal.d-block")) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const current = visible.find((m) => m.id === selectedId) ?? null;
      if (event.key === "c") {
        event.preventDefault();
        openCompose({ to: "", subject: "", body: "<p></p>" });
      } else if ((event.key === "j" || event.key === "k") && visible.length > 0) {
        event.preventDefault();
        const index = current ? visible.findIndex((m) => m.id === current.id) : -1;
        const next =
          event.key === "j"
            ? visible[Math.min(index + 1, visible.length - 1)]!
            : visible[Math.max(index - 1, 0)]!;
        setSelectedId(next.id);
        setExpandedIds(new Set());
      } else if (event.key === "e" && current) {
        event.preventDefault();
        void emailMock
          .patch(current.id, { folder: "archive" })
          .then(() => void client.invalidateQueries({ queryKey: ["emails"] }));
        pushToast({ title: "Archived", variant: "success" });
      } else if (event.key === "#" && current) {
        event.preventDefault();
        setDeleting({
          kind: "single",
          message: current,
          permanent: folder === "trash",
        });
      } else if (event.key === "u" && current) {
        event.preventDefault();
        void emailMock
          .patch(current.id, { read: !current.read })
          .then(() => void client.invalidateQueries({ queryKey: ["emails"] }));
      } else if (event.key === "x" && current) {
        event.preventDefault();
        selectionRef.current.toggle(current.id);
      } else if (event.key === "r" && current) {
        event.preventDefault();
        openReply(current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, selectedId, folder]);

  const selectMessage = (id: string) => {
    setSelectedId(id);
    setExpandedIds(new Set());
  };

  const toggleExpanded = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const openReply = (message: EmailMessage, replyAll = false) => {
    const to = message.from === "You" ? message.to : message.from;
    openCompose({
      to,
      cc: replyAll ? message.cc : undefined,
      subject: withPrefix(message.subject, "Re"),
      body: `<p></p><hr /><blockquote><p>On ${formatDateTime(message.at)}, ${message.from} wrote:</p>${message.body}</blockquote>`,
      threadId: message.threadId,
    });
  };

  const openForward = (message: EmailMessage) =>
    openCompose({
      to: "",
      subject: withPrefix(message.subject, "Fwd"),
      body: `<p></p><hr /><p>Forwarded message — from ${message.from} to ${message.to}, ${formatDateTime(message.at)}:</p>${message.body}`,
    });

  const handleSent = (sent: EmailMessage, draft: SentDraft) => {
    setCompose(null);
    void client.invalidateQueries({ queryKey: ["emails"] });
    pushToast({ title: "Email sent", variant: "success" });
    setUndo({ sentId: sent.id, draft, secondsLeft: 5 });
  };

  const handleUndoSend = async () => {
    if (!undo) return;
    const { sentId, draft } = undo;
    setUndo(null);
    try {
      await emailMock.remove(sentId);
      await emailMock.saveDraft({
        to: draft.to,
        cc: draft.cc,
        bcc: draft.bcc,
        subject: draft.subject,
        body: draft.body,
        threadId: draft.threadId,
        attachments: draft.attachments,
      });
      void client.invalidateQueries({ queryKey: ["emails"] });
      pushToast({
        title: "Draft restored",
        message: "The sent email was moved back to Drafts.",
        variant: "success",
      });
    } catch {
      pushToast({
        title: "Could not restore draft",
        variant: "danger",
      });
    }
  };

  const changeFolder = (next: Folder) => {
    setFolder(next);
    setSelectedId(null);
    setLabelFilter(null);
    setRailOpen(false);
    selection.clear();
  };

  const restoreMessage = (message: EmailMessage) => {
    patch.mutate({ id: message.id, patch: { folder: "inbox" } });
    pushToast({ title: "Moved back to Inbox", variant: "success" });
  };

  const patchThread = (patchValue: Partial<EmailMessage>, label?: string) => {
    const ids = threadList.map((m) => m.id);
    if (ids.length === 0) return;
    void Promise.all(ids.map((id) => emailMock.patch(id, patchValue))).then(
      () => {
        void client.invalidateQueries({ queryKey: ["emails"] });
        if (label) pushToast({ title: label, variant: "success" });
      },
    );
  };

  const toggleThreadLabel = (label: string) => {
    void Promise.all(
      threadList.map((m) =>
        emailMock.patch(m.id, {
          labels: m.labels.includes(label)
            ? m.labels.filter((l) => l !== label)
            : [...m.labels, label],
        }),
      ),
    ).then(() => void client.invalidateQueries({ queryKey: ["emails"] }));
  };

  const handleSnoozeConfirm = (untilIso: string) => {
    if (!snoozeTarget) return;
    if (snoozeTarget.kind === "thread") {
      patchThread(
        { folder: "snoozed", snoozedUntil: untilIso },
        `Snoozed until ${formatDateTime(untilIso)}`,
      );
    } else {
      bulkPatch(
        { folder: "snoozed", snoozedUntil: untilIso },
        `snoozed until ${formatDateTime(untilIso)}`,
      );
    }
    setSnoozeTarget(null);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === "single") {
      if (deleting.permanent) {
        void emailMock.remove(deleting.message.id).then(() => {
          void client.invalidateQueries({ queryKey: ["emails"] });
          if (selectedId === deleting.message.id) setSelectedId(null);
          pushToast({ title: "Deleted forever", variant: "success" });
        });
      } else {
        patch.mutate({
          id: deleting.message.id,
          patch: { folder: "trash" },
        });
      }
    } else if (deleting.kind === "thread") {
      const ids = threadList.map((m) => m.id);
      if (deleting.permanent) {
        void Promise.all(ids.map((id) => emailMock.remove(id))).then(() => {
          void client.invalidateQueries({ queryKey: ["emails"] });
          setSelectedId(null);
          pushToast({ title: "Thread deleted forever", variant: "success" });
        });
      } else {
        patchThread({ folder: "trash" }, "Thread moved to Trash");
        setSelectedId(null);
      }
    } else if (deleting.kind === "bulk") {
      const ids = [...selection.selected];
      if (deleting.permanent) {
        void Promise.all(ids.map((id) => emailMock.remove(id))).then(() => {
          void client.invalidateQueries({ queryKey: ["emails"] });
          selection.clear();
          setSelectedId(null);
          pushToast({
            title: `${ids.length} email${ids.length === 1 ? "" : "s"} deleted forever`,
            variant: "success",
          });
        });
      } else {
        bulkPatch({ folder: "trash" }, "moved to trash");
        setSelectedId(null);
      }
    } else if (deleting.kind === "view") {
      deleteView(deleting.id);
      if (activeViewId === deleting.id) setActiveViewId(null);
      pushToast({ title: `View “${deleting.name}” deleted`, variant: "success" });
    }
    setDeleting(null);
  };

  const exportCsv = () => {
    if (visible.length === 0) {
      pushToast({
        title: "Nothing to export",
        message: "No mail matches the current folder and filters.",
        variant: "info",
      });
      return;
    }
    const rows = visible.map((m) => ({
      subject: m.subject,
      from: m.from,
      to: m.to,
      folder: m.folder,
      labels: m.labels.join("; "),
      date: m.at,
      read: m.read ? "yes" : "no",
      starred: m.starred ? "yes" : "no",
    }));
    downloadBlob(
      new Blob([buildCsv(rows)], { type: "text/csv" }),
      "email.csv",
    );
    pushToast({
      title: "Export downloaded",
      message: `${visible.length} rows exported as CSV.`,
      variant: "success",
    });
  };

  const importEmails = async (
    rows: z.infer<typeof emailImportSchema>[],
  ) => {
    for (const row of rows) {
      await emailMock.saveDraft({
        to: row.to,
        subject: row.subject,
        body: `<p>${row.body}</p>`,
      });
    }
    void client.invalidateQueries({ queryKey: ["emails"] });
    pushToast({
      title: `${rows.length} draft${rows.length === 1 ? "" : "s"} imported`,
      message: "Imported mail lands in Drafts — open one to send it.",
      variant: "success",
    });
    setFolder("drafts");
    setSelectedId(null);
  };

  /* Saved views: folder + label + category + status + search. */
  const currentViewState = (): SavedViewState => ({
    params: {
      folder,
      label: labelFilter ?? "",
      category,
      status: statusFilter,
      q: search,
    },
    hidden: [],
    sticky: {},
  });
  const activeView = views.find((view) => view.id === activeViewId) ?? null;
  const viewModified = activeView
    ? JSON.stringify(currentViewState()) !== JSON.stringify(activeView.state)
    : false;

  const applyView = (view: SavedView) => {
    setActiveViewId(view.id);
    const params = view.state.params;
    const nextFolder = params.folder as Folder | undefined;
    if (nextFolder && FOLDERS.some((f) => f.id === nextFolder))
      setFolder(nextFolder);
    setLabelFilter(params.label ? params.label : null);
    const nextCategory = params.category as EmailCategory | undefined;
    if (
      nextCategory &&
      CATEGORIES.some((c) => c.id === nextCategory)
    )
      setCategory(nextCategory);
    setStatusFilter((params.status as StatusFilter) || "all");
    setSearch(params.q ?? "");
    setSelectedId(null);
  };

  const moveMenuItems = (exclude: Folder): MenuItem[] =>
    MOVE_TARGETS.filter((f) => f.id !== exclude).map((f) => ({
      label: `Move to ${f.label}`,
      icon: f.icon,
      onClick: () => bulkPatch({ folder: f.id }, `moved to ${f.label}`),
    }));

  const bulkLabelMenuItems: MenuItem[] = labelCatalogue.map((label) => ({
    label: `Apply “${label.name}”`,
    icon: Tag,
    onClick: () => {
      const ids = [...selection.selected];
      void Promise.all(
        ids.map((id) => {
          const m = allMessages.find((item) => item.id === id);
          if (!m || m.labels.includes(label.name)) return Promise.resolve();
          return emailMock.patch(id, { labels: [...m.labels, label.name] });
        }),
      ).then(() => {
        void client.invalidateQueries({ queryKey: ["emails"] });
        selection.clear();
        pushToast({ title: `Label “${label.name}” applied`, variant: "success" });
      });
    },
  }));

  const threadLabelMenuItems: MenuItem[] = [
    ...labelCatalogue.map((label) => ({
      label: label.name,
      checked: threadLabels.includes(label.name),
      onClick: () => toggleThreadLabel(label.name),
    })),
  ];

  const threadMoveMenuItems: MenuItem[] = MOVE_TARGETS.filter(
    (f) => f.id !== latest?.folder,
  ).map((f) => ({
    label: `Move to ${f.label}`,
    icon: f.icon,
    onClick: () =>
      patchThread(
        { folder: f.id, snoozedUntil: null },
        `Moved to ${f.label}`,
      ),
  }));

  const hasSelection = selection.count > 0;
  const allVisibleSelected =
    visible.length > 0 && visible.every((m) => selection.has(m.id));
  const someVisibleSelected =
    visible.some((m) => selection.has(m.id)) && !allVisibleSelected;

  const deleteTitle =
    deleting?.kind === "view"
      ? "Delete saved view?"
      : deleting?.kind === "thread"
        ? deleting.permanent
          ? "Delete thread forever?"
          : "Delete thread?"
        : deleting?.kind === "bulk"
          ? deleting.permanent
            ? "Delete selected emails forever?"
            : "Delete selected emails?"
          : deleting?.permanent
            ? "Delete email forever?"
            : "Delete email?";
  const deleteMessage =
    deleting?.kind === "single"
      ? deleting.permanent
        ? `Delete “${deleting.message.subject}” forever? This cannot be undone.`
        : `Delete “${deleting.message.subject}”? It will be moved to Trash — you can restore it from there.`
      : deleting?.kind === "thread"
        ? deleting.permanent
          ? `Delete the thread “${deleting.subject}” forever? This cannot be undone.`
          : `Delete the thread “${deleting.subject}”? It will be moved to Trash — you can restore it from there.`
        : deleting?.kind === "bulk"
          ? deleting.permanent
            ? `Delete ${deleting.count} selected emails forever? This cannot be undone.`
            : `Delete ${deleting.count} selected emails? They will be moved to Trash — you can restore them from there.`
          : deleting
            ? `Delete the saved view “${deleting.name}”?`
            : "";

  return (
    <>
      <style>{`
        /* 8.5rem of chrome (topbar + page header + gaps + footer room):
           the shell bottom — and the shortcuts hint pinned to the rail —
           must sit clearly inside the viewport, never flush with the fold. */
        .email-page { height: calc(100vh - 8.5rem); height: calc(100dvh - 8.5rem); min-height: 480px; }
        .email-shell { flex: 1 1 auto; min-height: 0; }
        .email-rail { flex: 0 0 216px; min-height: 0; min-width: 0; }
        .email-list { flex: 0 0 340px; min-height: 0; min-width: 0; }
        .email-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
        .email-folder { align-items: center; border: 0; border-radius: .375rem; display: flex; gap: .5rem; padding: .375rem .75rem; text-align: left; width: 100%; background: transparent; color: var(--tblr-body-color); }
        .email-folder:hover { background-color: var(--bs-tertiary-bg); }
        .email-folder-active { background-color: var(--bs-secondary-bg); font-weight: 600; }
        .email-tool-btn { align-items: center; background: transparent; border: 0; border-radius: .375rem; color: var(--tblr-body-color); display: inline-flex; gap: 2px; height: 28px; justify-content: center; min-width: 28px; padding: 0 4px; }
        .email-tool-btn--active { background-color: var(--bs-secondary-bg); }
        .email-tool-btn:hover:not(:disabled) { background-color: var(--bs-tertiary-bg); }
        .email-tool-btn:disabled { opacity: .4; }
        .email-row { cursor: pointer; transition: background-color 200ms ease, opacity 200ms ease; }
        .email-row:hover { background-color: var(--bs-tertiary-bg); }
        .email-row-active { background-color: var(--bs-secondary-bg); }
        .email-row-actions { opacity: 0; transition: opacity 200ms ease; }
        .email-row:hover .email-row-actions, .email-row:focus-within .email-row-actions { opacity: 1; }
        .email-unread-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: var(--tblr-primary); margin-right: 6px; vertical-align: middle; flex-shrink: 0; }
        .email-label-chip { display: inline-flex; align-items: center; border-radius: 999px; font-size: .7rem; line-height: 1.4; padding: 0 .45rem; }
        .email-thread-card { overflow: hidden; }
        .email-thread-head { background: transparent; border: 0; }
        .email-thread-head:hover { background-color: var(--bs-tertiary-bg); }
        /* Reading-pane bottom bar: keep the "Press ? for shortcuts" hint
           clear of the fixed floating chat bubble (52px wide, 1rem from
           the right edge) — the hint is only shown at lg and up.
           !important: Bootstrap's .px-3 sets padding-right !important. */
        @media (min-width: 992px) { .email-reading-actions { padding-right: 5.5rem !important; } }
        @media (min-width: 1400px) { .email-rail { flex-basis: 232px; } .email-list { flex-basis: 380px; } }
        @media (max-width: 767.98px) { .email-page { min-height: 420px; } .email-rail, .email-list { flex: 1 1 auto; } }
        @media (hover: none) { .email-row-actions { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .email-row, .email-row-actions, .email-folder, .email-tool-btn { transition: none; } }
      `}</style>
      <div className="email-page d-flex flex-column gap-2">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h1 className="h5 mb-0">Email</h1>
          <span className="text-muted small d-none d-md-inline">
            Inbox, threads, labels and snooze.
          </span>
          <div className="ms-auto d-flex align-items-center gap-2 flex-wrap">
            <SavedViewsBar
              views={views}
              activeViewId={activeViewId}
              modified={viewModified}
              onApply={applyView}
              onDelete={(id) => {
                const view = views.find((v) => v.id === id);
                setDeleting({
                  kind: "view",
                  id,
                  name: view?.name ?? "this view",
                });
              }}
              onToggleDefault={(id) =>
                setDefault(views.find((v) => v.id === id)?.isDefault ? null : id)
              }
              onSave={(name) =>
                setActiveViewId(saveView(name, currentViewState()).id)
              }
              onUpdate={() => {
                if (activeView)
                  saveView(activeView.name, currentViewState(), activeView.id);
              }}
            />
            <CsvImport
              title="Import mail"
              templateName="email-import"
              columns={[
                { key: "to", label: "To" },
                { key: "subject", label: "Subject" },
                { key: "body", label: "Body" },
              ]}
              exampleRow={{
                to: "priya@example.com",
                subject: "Q4 order — delivery window",
                body: "Hi Priya, confirming the delivery window for the Q4 order.",
              }}
              schema={emailImportSchema}
              onImport={importEmails}
              buttonLabel="Import"
            />
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={exportCsv}
            >
              <Download size={15} className="me-1" /> Export
            </Button>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => setSignatureOpen(true)}
            >
              <PenLine size={15} className="me-1" /> Signature
            </Button>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => setShortcutsOpen(true)}
            >
              <Keyboard size={15} className="me-1" /> Shortcuts
            </Button>
          </div>
        </div>

        {undo && (
          <div
            className="alert alert-success d-flex flex-wrap align-items-center gap-2 py-2 mb-0"
            role="status"
          >
            <Check size={16} className="flex-shrink-0" />
            <span className="flex-grow-1">
              Email sent — you can undo for {undo.secondsLeft}s.
            </span>
            <Button size="sm" onClick={() => void handleUndoSend()}>
              Undo
            </Button>
            <Button
              size="sm"
              variant="outline-secondary"
              onClick={() => setUndo(null)}
            >
              Dismiss
            </Button>
          </div>
        )}

        <div className="email-shell card shadow-sm overflow-hidden">
          <div className="d-flex h-100 min-w-0">
            {/* Folder rail */}
            <aside
              className={clsx(
                "email-rail flex-column border-end bg-body",
                focusMode ? "d-none" : railOpen ? "d-flex" : "d-none",
                !focusMode && "d-md-flex",
              )}
              aria-label="Mail folders"
            >
              <div className="p-2 border-bottom">
                {canManage && (
                  <Button
                    className="w-100"
                    onClick={() => openCompose({ to: "", subject: "", body: "<p></p>" })}
                  >
                    <Pencil size={15} className="me-1" /> Compose
                  </Button>
                )}
              </div>
              <div className="email-scroll px-2 py-2">
                <div className="d-flex flex-column gap-0">
                  {FOLDERS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={clsx(
                        "email-folder",
                        folder === item.id && "email-folder-active",
                      )}
                      onClick={() => changeFolder(item.id)}
                      aria-current={folder === item.id ? "true" : undefined}
                    >
                      <item.icon size={16} className="flex-shrink-0" />
                      <span className="text-truncate flex-grow-1">{item.label}</span>
                      <span className="text-muted small flex-shrink-0">
                        {folderCount(item.id)}
                      </span>
                      {folderUnread(item.id) > 0 && (
                        <span className="badge text-bg-primary rounded-pill flex-shrink-0">
                          {formatCount(folderUnread(item.id))}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-3">
                  <p className="text-muted small fw-semibold px-2 mb-1">Labels</p>
                  <div className="d-flex flex-column gap-0">
                    {labelCatalogue.map((label) => (
                      <button
                        key={label.name}
                        type="button"
                        className={clsx(
                          "email-folder small",
                          labelFilter === label.name && "email-folder-active",
                        )}
                        onClick={() =>
                          setLabelFilter((current) =>
                            current === label.name ? null : label.name,
                          )
                        }
                      >
                        <span
                          className="rounded-circle flex-shrink-0"
                          style={{
                            width: 8,
                            height: 8,
                            backgroundColor: label.color,
                          }}
                        />
                        <span className="text-truncate flex-grow-1">{label.name}</span>
                        {(labelCounts.get(label.name) ?? 0) > 0 && (
                          <span className="text-muted small flex-shrink-0">
                            {labelCounts.get(label.name)}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="px-2 mt-1">
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none"
                      onClick={() => setLabelsOpen(true)}
                    >
                      Manage labels
                    </button>
                  </div>
                </div>
              </div>
              <div className="border-top px-3 py-2">
                <p className="text-muted small mb-0">
                  Press <kbd>?</kbd> for shortcuts
                </p>
                <p className="text-muted small mb-0">
                  <kbd>c</kbd> compose · <kbd>j</kbd>/<kbd>k</kbd> move ·{" "}
                  <kbd>e</kbd> archive · <kbd>#</kbd> delete
                </p>
              </div>
            </aside>

            {/* Message list */}
            <section
              className={clsx(
                "email-list flex-column border-end bg-body",
                focusMode
                  ? "d-none"
                  : railOpen
                    ? "d-none d-md-flex"
                    : viewing
                      ? "d-none d-md-flex"
                      : "d-flex",
              )}
              aria-label="Message list"
            >
              <div className="border-bottom">
                <div className="d-flex align-items-center gap-1 px-2 pt-2 pb-1">
                  <input
                    type="checkbox"
                    className="form-check-input flex-shrink-0"
                    checked={allVisibleSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someVisibleSelected;
                    }}
                    onChange={(event) =>
                      selection.toggleAll(
                        visible.map((m) => m.id),
                        event.target.checked,
                      )
                    }
                    aria-label="Select all messages shown"
                  />
                  <button
                    type="button"
                    className="email-tool-btn"
                    aria-label="Refresh"
                    title="Refresh"
                    onClick={() => {
                      void client.invalidateQueries({ queryKey: ["emails"] });
                    }}
                  >
                    <RefreshCw size={15} />
                  </button>
                  <span className="flex-grow-1 min-w-0">
                    <SearchInput
                      value={search}
                      onChange={setSearch}
                      placeholder="Search mail…"
                    />
                  </span>
                  <button
                    type="button"
                    className="email-tool-btn d-md-none"
                    aria-label="Show folders"
                    title="Folders"
                    onClick={() => setRailOpen(true)}
                  >
                    <PanelLeft size={15} />
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      className="email-tool-btn d-md-none"
                      aria-label="Compose"
                      title="Compose"
                      onClick={() => openCompose({ to: "", subject: "", body: "<p></p>" })}
                    >
                      <Pencil size={15} />
                    </button>
                  )}
                </div>
                <div className="d-flex align-items-center gap-0 px-2 pb-1 flex-wrap">
                  <button
                    type="button"
                    className="email-tool-btn"
                    aria-label="Archive selected"
                    title="Archive"
                    disabled={!hasSelection}
                    onClick={() => bulkPatch({ folder: "archive" }, "archived")}
                  >
                    <Archive size={15} />
                  </button>
                  <button
                    type="button"
                    className="email-tool-btn"
                    aria-label="Snooze selected"
                    title="Snooze"
                    disabled={!hasSelection}
                    onClick={() => setSnoozeTarget({ kind: "bulk" })}
                  >
                    <Clock size={15} />
                  </button>
                  <button
                    type="button"
                    className="email-tool-btn"
                    aria-label="Delete selected"
                    title="Delete"
                    disabled={!hasSelection}
                    onClick={() =>
                      setDeleting({
                        kind: "bulk",
                        count: selection.count,
                        permanent: folder === "trash",
                      })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    type="button"
                    className="email-tool-btn"
                    aria-label="Mark selected as read"
                    title="Mark as read"
                    disabled={!hasSelection}
                    onClick={() => bulkPatch({ read: true }, "marked as read")}
                  >
                    <MailOpen size={15} />
                  </button>
                  <button
                    type="button"
                    className="email-tool-btn"
                    aria-label="Mark selected as unread"
                    title="Mark as unread"
                    disabled={!hasSelection}
                    onClick={() => bulkPatch({ read: false }, "marked as unread")}
                  >
                    <Mail size={15} />
                  </button>
                  <span className="vr mx-1" />
                  <ToolMenu
                    icon={FolderInput}
                    label="Move to"
                    title="Move selected to a folder"
                    disabled={!hasSelection}
                    items={moveMenuItems(folder)}
                  />
                  <ToolMenu
                    icon={Tag}
                    label="Labels"
                    title="Apply a label to selected"
                    disabled={!hasSelection || bulkLabelMenuItems.length === 0}
                    items={bulkLabelMenuItems}
                  />
                  <ToolMenu
                    icon={MoreHorizontal}
                    title="More actions"
                    disabled={false}
                    alignEnd
                    items={[
                      {
                        label: "Mark all as read",
                        icon: MailOpen,
                        onClick: () =>
                          bulkPatch({ read: true }, "marked as read"),
                      },
                      {
                        label: "Star selected",
                        icon: Star,
                        disabled: !hasSelection,
                        onClick: () => bulkPatch({ starred: true }, "starred"),
                      },
                      {
                        label: "Select all shown",
                        icon: Mail,
                        onClick: () =>
                          selection.toggleAll(
                            visible.map((m) => m.id),
                            true,
                          ),
                      },
                      {
                        label: "Clear selection",
                        icon: X,
                        disabled: !hasSelection,
                        onClick: () => selection.clear(),
                      },
                    ]}
                  />
                  {hasSelection && (
                    <span className="text-muted small ms-1">
                      {selection.count} selected
                    </span>
                  )}
                </div>
                {folder === "inbox" && (
                  <ul className="nav nav-underline px-2 mb-0">
                    {CATEGORIES.map((item) => (
                      <li key={item.id} className="nav-item">
                        <button
                          type="button"
                          className={clsx(
                            "nav-link px-2 py-1 small d-flex align-items-center gap-1",
                            category === item.id && "active",
                          )}
                          onClick={() => {
                            setCategory(item.id);
                            setSelectedId(null);
                          }}
                        >
                          {item.label}
                          <span className="text-muted">
                            {categoryCounts[item.id].total}
                          </span>
                          {categoryCounts[item.id].unread > 0 && (
                            <span className="badge text-bg-primary rounded-pill">
                              {formatCount(categoryCounts[item.id].unread)}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="d-flex align-items-center gap-2 px-2 py-1">
                  <span className="text-muted small">
                    {visible.length} message{visible.length === 1 ? "" : "s"}
                  </span>
                  <select
                    className="form-select form-select-sm ms-auto"
                    style={{ width: 148 }}
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as StatusFilter)
                    }
                    aria-label="Filter messages by status"
                  >
                    <option value="all">All messages</option>
                    <option value="unread">Unread</option>
                    <option value="starred">Starred</option>
                    <option value="attachments">With attachments</option>
                  </select>
                </div>
                {labelFilter && (
                  <div className="px-2 pb-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                      onClick={() => setLabelFilter(null)}
                    >
                      <span
                        className="rounded-circle"
                        style={{
                          width: 8,
                          height: 8,
                          backgroundColor: labelColor(labelFilter),
                        }}
                      />
                      Label: {labelFilter}
                      <X size={13} />
                    </button>
                  </div>
                )}
              </div>
              <div className="email-scroll">
                {isLoading ? (
                  <Loading label="Loading email…" />
                ) : visible.length === 0 ? (
                  <EmptyState
                    icon={Mail}
                    title={
                      labelFilter
                        ? `No mail labelled “${labelFilter}”`
                        : search
                          ? "No results"
                          : EMPTY_STATES[folder].title
                    }
                    message={
                      labelFilter
                        ? "Try another label, or clear the filter."
                        : search
                          ? `Nothing matches “${search}” in this folder.`
                          : EMPTY_STATES[folder].message
                    }
                    action={
                      labelFilter || search ? (
                        <Button
                          variant="outline-secondary"
                          onClick={() => {
                            setLabelFilter(null);
                            setSearch("");
                          }}
                        >
                          Clear filters
                        </Button>
                      ) : folder === "inbox" && canManage ? (
                        <Button
                          onClick={() =>
                            openCompose({ to: "", subject: "", body: "<p></p>" })
                          }
                        >
                          Compose email
                        </Button>
                      ) : undefined
                    }
                  />
                ) : (
                  visible.map((message) => (
                    <div
                      key={message.id}
                      role="button"
                      tabIndex={0}
                      className={clsx(
                        "email-row d-flex gap-2 align-items-start px-2 py-2 border-bottom",
                        selectedId === message.id && "email-row-active",
                      )}
                      onClick={() => selectMessage(message.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ")
                          selectMessage(message.id);
                      }}
                    >
                      <input
                        type="checkbox"
                        className="form-check-input mt-1 flex-shrink-0"
                        checked={selection.has(message.id)}
                        onChange={() => selection.toggle(message.id)}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={`Select ${message.subject}`}
                      />
                      <Avatar
                        name={message.from}
                        color={avatarColor(message.from)}
                        size={34}
                      />
                      <div className="flex-grow-1 min-w-0">
                        <div className="d-flex justify-content-between align-items-center gap-2">
                          <span
                            className={clsx(
                              "text-truncate d-inline-flex align-items-center min-w-0",
                              !message.read && "fw-bold",
                            )}
                          >
                            {!message.read && (
                              <span className="email-unread-dot" aria-label="Unread" />
                            )}
                            <span className="text-truncate">{message.from}</span>
                          </span>
                          <span className="d-flex align-items-center gap-1 flex-shrink-0">
                            <span className="text-muted small">
                              {formatDate(message.at)}
                            </span>
                            <button
                              type="button"
                              className="btn btn-sm p-0 border-0 bg-transparent lh-1"
                              aria-label={
                                message.starred ? "Remove star" : "Star message"
                              }
                              title={message.starred ? "Remove star" : "Star message"}
                              onClick={(event) => {
                                event.stopPropagation();
                                patch.mutate({
                                  id: message.id,
                                  patch: { starred: !message.starred },
                                });
                              }}
                            >
                              <Star
                                size={15}
                                className={
                                  message.starred ? "text-warning" : "text-muted"
                                }
                                fill={message.starred ? "currentColor" : "none"}
                              />
                            </button>
                          </span>
                        </div>
                        <div
                          className={clsx(
                            "text-truncate small",
                            !message.read && "fw-bold",
                          )}
                        >
                          {message.subject}
                        </div>
                        <div className="text-muted small text-truncate">
                          {previewText(message.body)}
                        </div>
                        <div className="d-flex align-items-center gap-1 mt-1 flex-wrap">
                          {message.important && (
                            <span
                              className="d-inline-flex align-items-center text-warning"
                              title="Important"
                              aria-label="Important"
                            >
                              <Flag size={12} fill="currentColor" />
                            </span>
                          )}
                          {message.labels.map((label) => (
                            <span
                              key={label}
                              className="email-label-chip"
                              style={{
                                backgroundColor: `${labelColor(label)}1f`,
                                color: labelColor(label),
                              }}
                            >
                              {label}
                            </span>
                          ))}
                          {(message.attachments?.length ?? 0) > 0 && (
                            <span className="text-muted small d-inline-flex align-items-center gap-1">
                              <Paperclip size={12} />
                              {message.attachments!.length}
                            </span>
                          )}
                          {message.scheduledFor && (
                            <span className="text-muted small d-inline-flex align-items-center gap-1">
                              <Clock size={12} />
                              {formatDateTime(message.scheduledFor)}
                            </span>
                          )}
                          {message.folder === "snoozed" && message.snoozedUntil && (
                            <span className="text-muted small d-inline-flex align-items-center gap-1">
                              <Clock size={12} />
                              Snoozed until {formatDateTime(message.snoozedUntil)}
                            </span>
                          )}
                          <span className="email-row-actions ms-auto d-inline-flex gap-1">
                            <button
                              type="button"
                              className="email-tool-btn"
                              aria-label="Archive"
                              title="Archive"
                              onClick={(event) => {
                                event.stopPropagation();
                                patch.mutate({
                                  id: message.id,
                                  patch: { folder: "archive" },
                                });
                              }}
                            >
                              <Archive size={13} />
                            </button>
                            {folder === "trash" && (
                              <button
                                type="button"
                                className="email-tool-btn"
                                aria-label="Move back to Inbox"
                                title="Move back to Inbox"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  restoreMessage(message);
                                }}
                              >
                                <Undo2 size={13} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="email-tool-btn"
                              aria-label="Mark as read"
                              title="Mark as read"
                              onClick={(event) => {
                                event.stopPropagation();
                                patch.mutate({
                                  id: message.id,
                                  patch: { read: true },
                                });
                              }}
                            >
                              <MailOpen size={13} />
                            </button>
                            <button
                              type="button"
                              className="email-tool-btn"
                              aria-label="Delete"
                              title="Delete"
                              onClick={(event) => {
                                event.stopPropagation();
                                setDeleting({
                                  kind: "single",
                                  message,
                                  permanent: folder === "trash",
                                });
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Reading pane */}
            <section
              className={clsx(
                "flex-column flex-grow-1 min-w-0 bg-body",
                viewing ? "d-flex" : "d-none d-md-flex",
              )}
              aria-label="Reading pane"
            >
              {selected ? (
                <>
                  <div className="px-3 py-2 border-bottom">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary d-md-none flex-shrink-0"
                        onClick={() => {
                          setSelectedId(null);
                          setFocusMode(false);
                        }}
                      >
                        <ArrowLeft size={15} className="me-1" /> Back
                      </button>
                      <Avatar
                        name={latest!.from}
                        color={avatarColor(latest!.from)}
                        size={40}
                      />
                      <div className="flex-grow-1 min-w-0">
                        <h5 className="mb-1 text-break">{latest!.subject}</h5>
                        <p className="text-muted small mb-0">
                          {threadList.length} message
                          {threadList.length === 1 ? "" : "s"} ·{" "}
                          {[...new Set(threadList.map((m) => m.from))].join(", ")}
                        </p>
                        <p className="text-muted small mb-0 text-break">
                          From {latest!.from} · To {latest!.to}
                          {latest!.cc ? ` · Cc ${latest!.cc}` : ""} ·{" "}
                          {formatDateTime(latest!.at)}
                        </p>
                        <span className="d-flex gap-1 mt-1 flex-wrap align-items-center">
                          {latest!.important && (
                            <span className="d-inline-flex align-items-center gap-1 text-warning small">
                              <Flag size={12} fill="currentColor" /> Important
                            </span>
                          )}
                          {threadLabels.map((label) => (
                            <span
                              key={label}
                              className="email-label-chip"
                              style={{
                                backgroundColor: `${labelColor(label)}1f`,
                                color: labelColor(label),
                              }}
                            >
                              {label}
                            </span>
                          ))}
                          {latest!.scheduledFor && (
                            <span className="text-muted small d-inline-flex align-items-center gap-1">
                              <Clock size={12} />
                              Scheduled for {formatDateTime(latest!.scheduledFor)}
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="d-flex gap-0 flex-wrap flex-shrink-0 align-items-center ms-auto">
                        <button
                          type="button"
                          className={clsx(
                            "email-tool-btn",
                            focusMode && "email-tool-btn--active",
                          )}
                          aria-label={focusMode ? "Show panels" : "Hide panels"}
                          title={
                            focusMode
                              ? "Show panels"
                              : "Hide panels — focus on this message"
                          }
                          aria-pressed={focusMode}
                          onClick={() => setFocusMode((value) => !value)}
                        >
                          {focusMode ? (
                            <PanelLeftOpen size={15} />
                          ) : (
                            <PanelLeftClose size={15} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="email-tool-btn"
                          aria-label={latest!.starred ? "Remove star" : "Star message"}
                          title={latest!.starred ? "Remove star" : "Star message"}
                          onClick={() =>
                            patch.mutate({
                              id: latest!.id,
                              patch: { starred: !latest!.starred },
                            })
                          }
                        >
                          <Star
                            size={15}
                            className={latest!.starred ? "text-warning" : "text-muted"}
                            fill={latest!.starred ? "currentColor" : "none"}
                          />
                        </button>
                        <button
                          type="button"
                          className="email-tool-btn"
                          aria-label="Archive thread"
                          title="Archive thread"
                          onClick={() =>
                            patchThread({ folder: "archive" }, "Thread archived")
                          }
                        >
                          <Archive size={15} />
                        </button>
                        <button
                          type="button"
                          className="email-tool-btn"
                          aria-label="Snooze thread"
                          title="Snooze thread"
                          onClick={() => setSnoozeTarget({ kind: "thread" })}
                        >
                          <Clock size={15} />
                        </button>
                        <ToolMenu
                          icon={Tag}
                          label="Labels"
                          title="Labels for this thread"
                          items={[
                            ...threadLabelMenuItems,
                            {
                              label: "Manage labels…",
                              icon: Tag,
                              onClick: () => setLabelsOpen(true),
                            },
                          ]}
                        />
                        <ToolMenu
                          icon={FolderInput}
                          label="Move to"
                          title="Move thread to a folder"
                          items={threadMoveMenuItems}
                        />
                        {folder === "trash" && (
                          <button
                            type="button"
                            className="email-tool-btn"
                            aria-label="Move back to Inbox"
                            title="Move back to Inbox"
                            onClick={() =>
                              patchThread(
                                { folder: "inbox", snoozedUntil: null },
                                "Moved back to Inbox",
                              )
                            }
                          >
                            <Undo2 size={15} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="email-tool-btn"
                          aria-label="Delete thread"
                          title="Delete thread"
                          onClick={() =>
                            setDeleting({
                              kind: "thread",
                              subject: latest!.subject,
                              permanent: folder === "trash",
                            })
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                        <ToolMenu
                          icon={MoreHorizontal}
                          title="More actions"
                          alignEnd
                          items={[
                            {
                              label: latest!.read
                                ? "Mark as unread"
                                : "Mark as read",
                              icon: latest!.read ? Mail : MailOpen,
                              onClick: () =>
                                patch.mutate({
                                  id: latest!.id,
                                  patch: { read: !latest!.read },
                                }),
                            },
                            {
                              label: latest!.important
                                ? "Remove importance marker"
                                : "Mark as important",
                              icon: Flag,
                              onClick: () =>
                                patch.mutate({
                                  id: latest!.id,
                                  patch: { important: !latest!.important },
                                }),
                            },
                            {
                              label: "Print",
                              icon: Printer,
                              onClick: () => window.print(),
                            },
                          ]}
                        />
                      </div>
                    </div>
                    {isSnoozed && latest!.snoozedUntil && (
                      <p className="mt-2 mb-0 d-flex flex-wrap align-items-center gap-2 rounded border bg-body-tertiary px-2 py-2 small">
                        <Clock size={14} className="text-muted flex-shrink-0" />
                        <span>
                          Snoozed until {formatDateTime(latest!.snoozedUntil)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary ms-auto"
                          onClick={() =>
                            patchThread(
                              { folder: "inbox", snoozedUntil: null },
                              "Moved back to Inbox",
                            )
                          }
                        >
                          <Inbox size={14} className="me-1" /> Unsnooze
                        </button>
                      </p>
                    )}
                  </div>
                  <div className="email-scroll px-3 py-3">
                    {threadList.map((threadMessage) => {
                      const isOpen =
                        threadList.length === 1 ||
                        expandedIds.has(threadMessage.id);
                      return (
                        <article
                          key={threadMessage.id}
                          className="email-thread-card border rounded mb-2"
                        >
                          <button
                            type="button"
                            className="email-thread-head btn w-100 text-start d-flex align-items-center gap-2 px-2 py-2"
                            onClick={() => toggleExpanded(threadMessage.id)}
                            aria-expanded={isOpen}
                          >
                            <Avatar
                              name={threadMessage.from}
                              color={avatarColor(threadMessage.from)}
                              size={32}
                            />
                            <span className="flex-grow-1 min-w-0">
                              <span className="d-flex flex-wrap align-items-center gap-2">
                                <span className="small fw-medium">
                                  {threadMessage.from}
                                </span>
                                {!threadMessage.read && (
                                  <span className="badge text-bg-primary">
                                    Unread
                                  </span>
                                )}
                                {threadMessage.folder === "drafts" && (
                                  <span className="badge text-bg-secondary">
                                    Draft
                                  </span>
                                )}
                                {threadMessage.starred && (
                                  <Star
                                    size={13}
                                    className="text-warning"
                                    fill="currentColor"
                                  />
                                )}
                              </span>
                              <span className="d-block text-truncate text-muted small">
                                to {threadMessage.to} ·{" "}
                                {formatDateTime(threadMessage.at)}
                              </span>
                            </span>
                            {isOpen ? (
                              <ChevronDown
                                size={15}
                                className="flex-shrink-0 text-muted"
                              />
                            ) : (
                              <ChevronRight
                                size={15}
                                className="flex-shrink-0 text-muted"
                              />
                            )}
                          </button>
                          {isOpen ? (
                            <div className="border-top px-3 py-2">
                              <div className="d-flex flex-wrap gap-1 pb-2">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                                  onClick={() =>
                                    patch.mutate({
                                      id: threadMessage.id,
                                      patch: {
                                        starred: !threadMessage.starred,
                                      },
                                    })
                                  }
                                >
                                  <Star
                                    size={13}
                                    className={
                                      threadMessage.starred
                                        ? "text-warning"
                                        : ""
                                    }
                                    fill={
                                      threadMessage.starred
                                        ? "currentColor"
                                        : "none"
                                    }
                                  />
                                  {threadMessage.starred ? "Starred" : "Star"}
                                </button>
                                {canManage && (
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                                    onClick={() => openReply(threadMessage)}
                                  >
                                    <Reply size={13} /> Reply
                                  </button>
                                )}
                                {canManage && (
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                                    onClick={() => openForward(threadMessage)}
                                  >
                                    <Forward size={13} /> Forward
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                                  onClick={() =>
                                    patch.mutate({
                                      id: threadMessage.id,
                                      patch: { read: !threadMessage.read },
                                    })
                                  }
                                >
                                  {threadMessage.read ? (
                                    <>
                                      <Mail size={13} /> Mark unread
                                    </>
                                  ) : (
                                    <>
                                      <MailOpen size={13} /> Mark read
                                    </>
                                  )}
                                </button>
                              </div>
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: threadMessage.body,
                                }}
                              />
                              {(threadMessage.attachments?.length ?? 0) > 0 && (
                                <ul className="mt-3 mb-0 list-unstyled d-flex flex-column gap-2 border-top pt-3">
                                  {threadMessage.attachments!.map(
                                    (attachment) => (
                                      <li
                                        key={attachment.name}
                                        className="d-flex align-items-center gap-2 border rounded px-2 py-1 small"
                                      >
                                        <FileIcon
                                          kind={toFileKind(attachment.kind)}
                                          size={16}
                                        />
                                        <span className="flex-grow-1 min-w-0">
                                          <span className="d-block text-truncate fw-medium">
                                            {attachment.name}
                                          </span>
                                          <span className="d-block text-muted">
                                            {attachment.size}
                                          </span>
                                        </span>
                                        <button
                                          type="button"
                                          className="email-tool-btn"
                                          aria-label={`Download ${attachment.name}`}
                                          title="Download"
                                          onClick={() =>
                                            downloadAttachment(attachment)
                                          }
                                        >
                                          <Download size={15} />
                                        </button>
                                      </li>
                                    ),
                                  )}
                                </ul>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleExpanded(threadMessage.id)}
                              className="d-block w-100 text-start text-truncate px-3 pb-2 small text-muted border-0 bg-transparent"
                            >
                              {previewText(threadMessage.body)}
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                  <div className="email-reading-actions border-top px-3 py-2 d-flex gap-2 align-items-center flex-wrap">
                    {canManage && (
                      <>
                        <Button size="sm" onClick={() => openReply(latest!)}>
                          <Reply size={15} className="me-1" /> Reply
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => openReply(latest!, true)}
                        >
                          <ReplyAll size={15} className="me-1" /> Reply all
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => openForward(latest!)}
                        >
                          <Forward size={15} className="me-1" /> Forward
                        </Button>
                      </>
                    )}
                    <span className="text-muted small ms-auto d-none d-lg-inline">
                      Press <kbd>?</kbd> for shortcuts
                    </span>
                  </div>
                </>
              ) : (
                <div className="email-scroll p-3 d-flex align-items-center justify-content-center">
                  <EmptyState
                    icon={Mail}
                    title="Select an email to read it"
                    message="Pick a message from the list — threads, attachments and replies open here."
                  />
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
      {compose && (
        <ComposeModal
          key={composeNonce}
          open
          initial={compose}
          onClose={() => setCompose(null)}
          onSent={handleSent}
          onEditSignature={() => setSignatureOpen(true)}
        />
      )}
      <SignatureDialog
        open={signatureOpen}
        onClose={() => setSignatureOpen(false)}
      />
      <LabelsDialog
        open={labelsOpen}
        onClose={() => setLabelsOpen(false)}
        onChanged={() => setLabelsVersion((v) => v + 1)}
      />
      <SnoozeDialog
        open={snoozeTarget !== null}
        targetLabel={
          snoozeTarget?.kind === "bulk"
            ? `${selection.count} selected emails`
            : latest
              ? `“${latest.subject}”`
              : "this thread"
        }
        onClose={() => setSnoozeTarget(null)}
        onSnooze={handleSnoozeConfirm}
      />
      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
      <ConfirmModal
        open={deleting !== null}
        title={deleteTitle}
        message={deleteMessage}
        confirmLabel={
          deleting && deleting.kind !== "view" && deleting.permanent
            ? "Delete forever"
            : "Delete"
        }
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
