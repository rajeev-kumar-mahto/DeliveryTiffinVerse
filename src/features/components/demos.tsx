import { useMemo, useState, type ComponentType } from "react";
import { appConfig } from "@/config/app";
import { SEMANTIC_COLORS } from "@/lib/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import {
  Archive,
  ArrowRight,
  Ban,
  BarChart3,
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Command,
  Database,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Folder,
  Globe,
  Heart,
  Home,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Moon,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Sun,
  Save,
  Trash2,
  TriangleAlert,
  Truck,
  User,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconBell,
  IconBolt,
  IconCalendar,
  IconChartBar,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconDashboard,
  IconDatabase,
  IconDownload,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconFile,
  IconFilter,
  IconFolder,
  IconGlobe,
  IconHeart,
  IconHome,
  IconInfoCircle,
  IconLock,
  IconLogout,
  IconMail,
  IconMapPin,
  IconMenu,
  IconMoon,
  IconPhone,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconShoppingCart,
  IconStar,
  IconSun,
  IconTrash,
  IconUpload,
  IconUser,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import {
  Button,
  EmptyState,
  ErrorState,
  Loading,
} from "@/components/ui/primitives";
import {
  ConfirmModal,
  Field,
  Modal,
  type ModalSize,
} from "@/components/ui/Modal";
import { DataTable, Pagination } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";
import {
  Alert,
  Accordion,
  Popover,
  Tabs,
  Timeline,
  Tooltip,
} from "@/components/ui/feedback";
import {
  Avatar,
  Badge,
  Progress,
  Skeleton,
  Spinner,
} from "@/components/ui/display";
import { Breadcrumbs, Dropdown } from "@/components/ui/navigation";
import { DeleteConfirmDialog, Drawer } from "@/components/ui/overlays";
import {
  CheckboxField,
  DatePicker,
  MaskedInput,
  MultiSelect,
  RadioGroupField,
  SearchInput,
  SelectField,
  SwitchField,
  TextareaField,
  TextInput,
} from "@/components/ui/forms";
import { VirtualList } from "@/components/ui/VirtualList";
import { InfiniteList } from "@/components/ui/InfiniteList";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { NotificationCentre } from "@/components/ui/NotificationCentre";
import {
  FileUploader,
  ImageCropper,
  type UploadedFile,
} from "@/components/ui/FileUploader";
import { KanbanBoard, SortableList } from "@/components/ui/KanbanBoard";
import { Calendar } from "@/components/ui/Calendar";
import { ChatThread } from "@/components/ui/ChatThread";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { FullCalendarView } from "@/components/ui/FullCalendarView";
import { FlatpickrField } from "@/components/ui/FlatpickrField";
import {
  FilterButton,
  FilterChips,
  FilterSheet,
  type ActiveFilter,
} from "@/components/ui/FilterSheet";
import { ExportMenu } from "@/components/ui/ExportMenu";
import { FileIcon } from "@/components/ui/FileIcon";
import { EmojiPicker } from "@/components/ui/EmojiPicker";
import {
  LikeDislike,
  ReactionBar,
  type ReactionCounts,
} from "@/components/ui/ReactionBar";
import { MapView } from "@/components/ui/MapView";
import {
  HoverLift,
  PageTransition,
  StaggerItem,
  StaggerList,
} from "@/components/ui/motion";
import { MultiDatePicker } from "@/components/ui/pickers";
import { Stepper, WizardShell } from "@/components/ui/Stepper";
import {
  AvatarGroup,
  CopyButton,
  Countdown,
  Pill,
  RatingDisplay,
  TreeView,
} from "@/components/ui/collections";
import {
  CardSkeleton,
  ChartSkeleton,
  ProgressBar,
  TableSkeleton,
} from "@/components/ui/ProgressBar";
import {
  ActivityFeedBlock,
  AuthBlock,
  DashboardHomeBlock,
  InvoiceBlock,
  PricingBlock,
  ProductCard,
  ProfileHeaderBlock,
  UserCard,
} from "@/components/blocks/blocks";
import { ActivityTimeline } from "@/components/ui/ActivityTimeline";
import {
  CheckboxGroup,
  ColorPicker,
  DateRangePresets,
  OtpInput,
  PasswordStrength,
  RangeSlider,
  RatingInput,
  SearchableSelect,
  SegmentedControl,
  TagsSelect,
} from "@/components/ui/inputs";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  useColumnPrefs,
} from "@/components/ui/tableTools";
import { readAudit } from "@/lib/audit";
import { SelectionCards } from "@/components/ui/selectionCards";
import { TransferList } from "@/components/ui/transferList";
import { Gauge } from "@/components/ui/gauge";
import { CountUp } from "@/components/ui/countUp";
import { HoverCard } from "@/components/ui/hoverCard";
import { ContextMenu } from "@/components/ui/contextMenu";
import { Lightbox } from "@/components/ui/lightbox";
import { SplitPane } from "@/components/ui/splitPane";
import { Carousel } from "@/components/ui/carousel";
import { ChartCard, Sparkline } from "@/components/ui/charts";
import { NumberInput, PasswordInput } from "@/components/ui/inputs";
import { Callout, Kbd } from "@/components/ui/feedback";
import { ScrollArea } from "@/components/ui/primitives";
import { Ticker } from "@/components/ui/motion";
import { Comment } from "@/components/ui/collections";
import { useUiStore } from "@/lib/store/ui";
import type { ExportRow } from "@/lib/api/exports";

export type DemoCategory =
  | "buttons"
  | "forms"
  | "tables"
  | "feedback"
  | "navigation"
  | "charts"
  | "display"
  | "advanced"
  | "blocks"
  | "icons";

export const CATEGORIES: { id: DemoCategory; label: string }[] = [
  { id: "buttons", label: "Buttons & badges" },
  { id: "forms", label: "Forms" },
  { id: "tables", label: "Tables" },
  { id: "feedback", label: "Feedback" },
  { id: "navigation", label: "Navigation" },
  { id: "charts", label: "Charts" },
  { id: "display", label: "Display" },
  { id: "advanced", label: "Advanced" },
  { id: "blocks", label: "Blocks" },
  { id: "icons", label: "Icons" },
];

export interface Demo {
  id: string;
  title: string;
  category: DemoCategory;
  description: string;
  code: string;
  wide?: boolean;
  Component: ComponentType;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

function ButtonsDemo() {
  return (
    <div className="d-flex flex-wrap gap-2">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="success">Success</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="outline-primary">Outline</Button>
      <Button variant="link">Link</Button>
      <Button loading>Loading</Button>
      <Button disabled>Disabled</Button>
      <Button icon={Save}>Save</Button>
      <Button variant="outline-primary" icon={Download} iconPosition="end">
        Export
      </Button>
    </div>
  );
}

function ButtonSizesDemo() {
  return (
    <div className="d-flex flex-wrap align-items-center gap-2">
      <Button size="sm" icon={Plus}>
        Small
      </Button>
      <Button icon={Plus}>Default</Button>
      <Button size="lg" icon={Plus}>
        Large
      </Button>
      <Button variant="outline-primary" icon={Download} iconPosition="end">
        Export
      </Button>
      <Button icon={Save} iconSize="lg">
        Big icon
      </Button>
    </div>
  );
}

const ACTION_BUTTONS = [
  { variant: "approve", icon: Check, label: "Approve", useCase: "Approve a leave request", toast: "Request approved", toastVariant: "success" },
  { variant: "reject", icon: X, label: "Reject", useCase: "Reject a submitted invoice", toast: "Invoice rejected", toastVariant: "danger" },
  { variant: "deny", icon: Ban, label: "Deny access", useCase: "Deny access to a restricted report", toast: "Access denied", toastVariant: "danger" },
  { variant: "info", icon: Info, label: "More info", useCase: "Show details about a record", toast: "Details opened", toastVariant: "info" },
  { variant: "warn", icon: TriangleAlert, label: "Needs review", useCase: "Flag a record for review", toast: "Flagged for review", toastVariant: "warning" },
  { variant: "save", icon: Save, label: "Save changes", useCase: "Save the edited form", toast: "Changes saved", toastVariant: "success" },
  { variant: "cancel", icon: X, label: "Cancel", useCase: "Discard changes and go back", toast: "Changes discarded", toastVariant: "info" },
  { variant: "delete", icon: Trash2, label: "Delete", useCase: "Delete a user — asks for confirmation first", toast: "Delete requested", toastVariant: "danger" },
  { variant: "publish", icon: Send, label: "Publish", useCase: "Publish a draft announcement", toast: "Announcement published", toastVariant: "success" },
  { variant: "archive", icon: Archive, label: "Archive", useCase: "Archive a closed project", toast: "Project archived", toastVariant: "info" },
  { variant: "export", icon: Download, label: "Export CSV", useCase: "Download the current table as CSV", toast: "Export started", toastVariant: "info" },
] as const;

function ActionButtonsDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  return (
    <div className="d-flex flex-column gap-3">
      {ACTION_BUTTONS.map((action) => (
        <div key={action.label} className="d-flex flex-wrap align-items-center gap-3">
          <Button
            variant={action.variant}
            icon={action.icon}
            onClick={() =>
              pushToast({ title: action.toast, variant: action.toastVariant as "success" | "danger" | "info" | "warning" })
            }
          >
            {action.label}
          </Button>
          <span className="text-muted small">{action.useCase}</span>
        </div>
      ))}
    </div>
  );
}

function BadgesDemo() {
  return (
    <div className="d-flex flex-wrap gap-2 align-items-center">
      <Badge>Primary</Badge>
      <Badge>Active</Badge>
      <Badge>Pending</Badge>
      <Badge tone="danger">Failed</Badge>
      <Badge>Info</Badge>
      <Badge tone="secondary">Draft</Badge>
      <span className="badge text-bg-primary rounded-pill">Pill badge</span>
      <span className="badge text-bg-success">
        <Check size={12} className="me-1" /> Verified
      </span>
    </div>
  );
}

function StatCardsDemo() {
  return (
    <div className="row g-3">
      <div className="col-6 col-xl-3">
        <StatCard
          title="Users"
          value="1,284"
          change="+12% vs last month"
          icon={Users}
        />
      </div>
      <div className="col-6 col-xl-3">
        <StatCard
          title="Revenue"
          value="$48,230"
          change="+8% vs last month"
          icon={BarChart3}
        />
      </div>
      <div className="col-6 col-xl-3">
        <StatCard
          title="Orders"
          value="3,412"
          change="-2% vs last month"
          icon={ShoppingCart}
        />
      </div>
      <div className="col-6 col-xl-3">
        <StatCard
          title="Tickets"
          value="27"
          change="4 unresolved"
          icon={Mail}
        />
      </div>
    </div>
  );
}

const validationSchema = z.object({
  name: z.string().min(2, "Name needs at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
  role: z.string().min(1, "Pick a role."),
  bio: z.string().max(140, "Bio must be 140 characters or fewer.").optional(),
});

type ValidationValues = z.infer<typeof validationSchema>;

function ValidationFormDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [submitted, setSubmitted] = useState<ValidationValues | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ValidationValues>({
    resolver: zodResolver(validationSchema),
    defaultValues: { name: "", email: "", role: "", bio: "" },
  });
  return (
    <form
      onSubmit={handleSubmit((values) => {
        setSubmitted(values);
        pushToast({
          title: "Form valid",
          message: `${values.name} passed validation.`,
          variant: "success",
        });
      })}
      noValidate
    >
      <div className="row">
        <div className="col-md-6">
          <TextInput
            label="Name"
            error={errors.name?.message}
            required
            placeholder="Ada Lovelace"
            {...register("name")}
          />
        </div>
        <div className="col-md-6">
          <TextInput
            label="Email"
            type="email"
            error={errors.email?.message}
            required
            placeholder="ada@example.com"
            {...register("email")}
          />
        </div>
      </div>
      <SelectField
        label="Role"
        error={errors.role?.message}
        required
        options={[
          { value: "", label: "Choose a role…" },
          { value: "admin", label: "Admin" },
          { value: "editor", label: "Editor" },
          { value: "viewer", label: "Viewer" },
        ]}
        {...register("role")}
      />
      <TextareaField
        label="Bio"
        error={errors.bio?.message}
        hint="Optional, max 140 characters."
        placeholder="Short bio…"
        {...register("bio")}
      />
      <Button type="submit">Validate &amp; submit</Button>
      {submitted && (
        <div className="alert alert-success mt-3 mb-0">
          Submitted: {submitted.name} ({submitted.email}) — {submitted.role}
        </div>
      )}
    </form>
  );
}

function BasicInputsDemo() {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState("editor");
  return (
    <div className="row">
      <div className="col-md-6">
        <TextInput
          label="Full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Type a name…"
          hint={name ? `Hello, ${name}.` : undefined}
        />
        <TextareaField
          label="Bio"
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="A few words…"
        />
      </div>
      <div className="col-md-6">
        <SelectField
          label="Role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          options={[
            { value: "admin", label: "Admin" },
            { value: "editor", label: "Editor" },
            { value: "viewer", label: "Viewer" },
          ]}
        />
        <SearchInput
          value={name}
          onChange={setName}
          placeholder="Search by name…"
        />
      </div>
    </div>
  );
}

function ChecksRadiosDemo() {
  const [plan, setPlan] = useState("pro");
  const [notify, setNotify] = useState(true);
  const [terms, setTerms] = useState(false);
  return (
    <div>
      <RadioGroupField
        label="Plan"
        name="demo-plan"
        value={plan}
        onChange={setPlan}
        options={[
          { value: "starter", label: "Starter — free" },
          { value: "pro", label: "Pro — $29/mo" },
          { value: "team", label: "Team — $79/mo" },
        ]}
      />
      <SwitchField
        label="Email notifications"
        checked={notify}
        onChange={setNotify}
        hint="Weekly digest and security alerts."
      />
      <CheckboxField
        id="demo-terms"
        label="I accept the terms of service"
        checked={terms}
        onChange={(event) => setTerms(event.target.checked)}
      />
      <p className="text-muted small mb-0">
        Plan: {plan} · Notifications: {notify ? "on" : "off"} · Terms:{" "}
        {terms ? "accepted" : "not accepted"}
      </p>
    </div>
  );
}

function DatePickersDemo() {
  const [date, setDate] = useState("2026-06-10");
  const [multi, setMulti] = useState<string[]>(["2026-06-10", "2026-06-15"]);
  const [range, setRange] = useState("2026-06-01..2026-06-15");
  const [month, setMonth] = useState("2026-06");
  const [year, setYear] = useState("2026");
  const [datetime, setDatetime] = useState("2026-06-10T10:30");
  const [time, setTime] = useState("10:30");
  return (
    <div className="row">
      <div className="col-md-6">
        <DatePicker
          label="Single date"
          variant="date"
          value={date}
          onChange={setDate}
        />
        <DatePicker
          label="Month"
          variant="month"
          value={month}
          onChange={setMonth}
        />
        <DatePicker
          label="Year"
          variant="year"
          value={year}
          onChange={setYear}
        />
        <DatePicker
          label="Date & time"
          variant="datetime"
          value={datetime}
          onChange={setDatetime}
        />
      </div>
      <div className="col-md-6">
        <DatePicker
          label="Time"
          variant="time"
          value={time}
          onChange={setTime}
        />
        <DatePicker
          label="Date range"
          variant="range"
          value={range}
          onChange={setRange}
        />
        <MultiDatePicker
          label="Multiple dates"
          value={multi}
          onChange={setMulti}
        />
      </div>
      <div className="col-12">
        <p className="text-muted small mb-0">
          Date: {date} · Range: {range} · Month: {month} · Year: {year} ·
          Date-time: {datetime} · Time: {time} · Multi:{" "}
          {multi.join(", ") || "none"}
        </p>
      </div>
    </div>
  );
}

function FlatpickrDemo() {
  const [single, setSingle] = useState("2026-06-10");
  const [range, setRange] = useState("2026-06-01..2026-06-15");
  const [time, setTime] = useState("10:30");
  return (
    <div className="row">
      <div className="col-md-4">
        <FlatpickrField
          label="Flatpickr date"
          mode="single"
          value={single}
          onChange={setSingle}
        />
      </div>
      <div className="col-md-4">
        <FlatpickrField
          label="Flatpickr range"
          mode="range"
          value={range}
          onChange={setRange}
        />
      </div>
      <div className="col-md-4">
        <FlatpickrField
          label="Flatpickr time"
          mode="time"
          value={time}
          onChange={setTime}
        />
      </div>
      <div className="col-12">
        <p className="text-muted small mb-0">
          Date: {single} · Range: {range} · Time: {time}
        </p>
      </div>
    </div>
  );
}

function MaskedInputsDemo() {
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [currency, setCurrency] = useState("");
  const [card, setCard] = useState("");
  return (
    <div className="row">
      <div className="col-md-6">
        <MaskedInput
          label="Phone"
          kind="phone"
          value={phone}
          onChange={setPhone}
        />
        <MaskedInput label="Date" kind="date" value={date} onChange={setDate} />
      </div>
      <div className="col-md-6">
        <MaskedInput
          label="Currency"
          kind="currency"
          value={currency}
          onChange={setCurrency}
        />
        <MaskedInput
          label="Card number"
          kind="card"
          value={card}
          onChange={setCard}
        />
      </div>
    </div>
  );
}

function MultiSelectDemo() {
  const [tags, setTags] = useState<string[]>(["react", "typescript"]);
  return (
    <div>
      <MultiSelect
        label="Tags"
        options={["react", "typescript", "bootstrap", "tabler", "vite", "zod"]}
        value={tags}
        onChange={setTags}
      />
      <p className="text-muted small mb-0">
        Selected: {tags.join(", ") || "none"} — type a new tag and press Enter
        to create it.
      </p>
    </div>
  );
}

interface DemoRow {
  name: string;
  email: string;
  role: string;
  status: string;
  orders: number;
}

const TABLE_ROWS: DemoRow[] = [
  {
    name: "Ada Lovelace",
    email: "ada@example.com",
    role: "Admin",
    status: "active",
    orders: 42,
  },
  {
    name: "Alan Turing",
    email: "alan@example.com",
    role: "Editor",
    status: "active",
    orders: 31,
  },
  {
    name: "Grace Hopper",
    email: "grace@example.com",
    role: "Editor",
    status: "invited",
    orders: 27,
  },
  {
    name: "Linus Torvalds",
    email: "linus@example.com",
    role: "Viewer",
    status: "active",
    orders: 19,
  },
  {
    name: "Margaret Hamilton",
    email: "margaret@example.com",
    role: "Admin",
    status: "suspended",
    orders: 15,
  },
  {
    name: "Tim Berners-Lee",
    email: "tim@example.com",
    role: "Viewer",
    status: "active",
    orders: 12,
  },
  {
    name: "Radia Perlman",
    email: "radia@example.com",
    role: "Editor",
    status: "active",
    orders: 9,
  },
  {
    name: "Vint Cerf",
    email: "vint@example.com",
    role: "Viewer",
    status: "invited",
    orders: 6,
  },
  {
    name: "Barbara Liskov",
    email: "barbara@example.com",
    role: "Admin",
    status: "active",
    orders: 24,
  },
  {
    name: "Donald Knuth",
    email: "donald@example.com",
    role: "Viewer",
    status: "active",
    orders: 18,
  },
  {
    name: "Edsger Dijkstra",
    email: "edsger@example.com",
    role: "Editor",
    status: "suspended",
    orders: 11,
  },
  {
    name: "Katherine Johnson",
    email: "katherine@example.com",
    role: "Editor",
    status: "active",
    orders: 33,
  },
];

const tableColumns = createColumnHelper<DemoRow>();
const STATUS_TONE: Record<string, string> = {
  active: "text-bg-success",
  invited: "text-bg-warning",
  suspended: "text-bg-secondary",
};

function DataTableDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [rows, setRows] = useState<DemoRow[]>(TABLE_ROWS);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "orders", desc: true },
  ]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);
  const prefs = useColumnPrefs("components-data-table");
  const pageSize = 5;
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = needle
      ? rows.filter((row) =>
          `${row.name} ${row.email} ${row.role} ${row.status}`
            .toLowerCase()
            .includes(needle),
        )
      : [...rows];
    const sort = sorting[0];
    if (sort) {
      list.sort((a, b) => {
        const av = a[sort.id as keyof DemoRow];
        const bv = b[sort.id as keyof DemoRow];
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
        return sort.desc ? -cmp : cmp;
      });
    }
    return list;
  }, [query, sorting, rows]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const table = useReactTable({
    data: pageRows,
    columns: [
      tableColumns.display({
        id: "select",
        header: ({ table: t }) => (
          <input
            type="checkbox"
            className="form-check-input"
            checked={t.getIsAllPageRowsSelected()}
            ref={(el) => {
              if (el) el.indeterminate = t.getIsSomePageRowsSelected();
            }}
            onChange={t.getToggleAllPageRowsSelectedHandler()}
            aria-label="Select all rows on this page"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            className="form-check-input"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            aria-label={`Select ${row.original.name}`}
          />
        ),
      }),
      tableColumns.accessor("name", { header: "Name" }),
      tableColumns.accessor("email", { header: "Email" }),
      tableColumns.accessor("role", { header: "Role" }),
      tableColumns.accessor("status", {
        header: "Status",
        cell: ({ getValue }) => (
          <span
            className={`badge ${STATUS_TONE[getValue()] ?? "text-bg-secondary"}`}
          >
            {getValue()}
          </span>
        ),
      }),
      tableColumns.accessor("orders", { header: "Orders" }),
    ],
    state: { sorting, rowSelection, columnVisibility: prefs.visibility },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    getRowId: (row) => row.email,
    getCoreRowModel: getCoreRowModel(),
  });
  const selectedCount = table.getSelectedRowModel().rows.length;
  const deleteSelected = () => {
    const selectedEmails = table
      .getSelectedRowModel()
      .rows.map((row) => row.original.email);
    setRows((prev) => prev.filter((row) => !selectedEmails.includes(row.email)));
    setRowSelection({});
    setPage(1);
    pushToast({
      title: `${selectedEmails.length} row(s) deleted`,
      message: "The demo rows are removed for this session.",
      variant: "danger",
    });
  };
  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <form
          className="d-flex gap-2 flex-grow-1"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setQuery(search);
          }}
        >
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search name, email, role…"
          />
          <Button type="submit">Search</Button>
        </form>
        <ColumnChooser table={table} prefs={prefs} />
        <DensityToggle prefs={prefs} />
      </div>
      <BulkBar count={selectedCount} onClear={() => setRowSelection({})}>
        <Button
          size="sm"
          variant="outline-primary"
          icon={Download}
          onClick={() =>
            pushToast({
              title: `${selectedCount} row(s) exported`,
              message: "Export queued — downloads when ready.",
              variant: "info",
            })
          }
        >
          Export
        </Button>
        <Button size="sm" variant="delete" icon={Trash2} onClick={deleteSelected}>
          Delete
        </Button>
      </BulkBar>
      <DataTable
        table={table}
        density={prefs.density}
        emptyTitle="No matching rows"
      />
      <Pagination
        meta={{ total: filtered.length, page: safePage, pageSize, totalPages }}
        onPage={setPage}
      />
    </div>
  );
}

function VirtualListDemo() {
  const items = useMemo(
    () =>
      Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        sku: `SKU-${1000 + i}`,
      })),
    [],
  );
  return (
    <VirtualList
      items={items}
      height={320}
      renderItem={(item) => (
        <span>
          {item.name} <span className="text-muted small ms-2">{item.sku}</span>
        </span>
      )}
    />
  );
}

function InfiniteListDemo() {
  const [items, setItems] = useState<string[]>(() =>
    Array.from({ length: 10 }, (_, i) => `Activity ${i + 1}`),
  );
  const [loading, setLoading] = useState(false);
  const total = 50;
  return (
    <div style={{ maxHeight: 320, overflowY: "auto" }}>
      <InfiniteList
        items={items}
        hasMore={items.length < total}
        isLoading={loading}
        onLoadMore={() => {
          setLoading(true);
          window.setTimeout(() => {
            setItems((prev) => [
              ...prev,
              ...Array.from(
                { length: 10 },
                (_, i) => `Activity ${prev.length + i + 1}`,
              ),
            ]);
            setLoading(false);
          }, 500);
        }}
        renderItem={(item) => (
          <span>
            {item} <span className="text-muted small">— loaded on demand</span>
          </span>
        )}
      />
    </div>
  );
}

function ExportMenuDemo() {
  const rows = (): ExportRow[] =>
    TABLE_ROWS.map((row) => ({
      Name: row.name,
      Email: row.email,
      Role: row.role,
      Status: row.status,
      Orders: row.orders,
    }));
  return (
    <div>
      <p className="text-muted small">
        Exports the {TABLE_ROWS.length} demo rows — CSV, XLSX and PDF are
        generated in the browser by the export job, then downloaded.
      </p>
      <ExportMenu rows={rows} filename="components-demo-rows" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sticky table — 12 columns, 60 rows. Sticky rules (see DataTable):   */
/* Name (first data column) sticks left and Actions sticks right by    */
/* default; Email sticks left and Status sticks right because the CODE */
/* says so (meta.sticky). The chooser below reads/writes the same      */
/* sticky state and persists it per table in localStorage.             */
/* ------------------------------------------------------------------ */

interface StickyRow {
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
  orders: number;
  revenue: number;
  region: string;
  plan: string;
  joined: string;
  lastActive: string;
}

const STICKY_NAMES = [
  "Ada Lovelace",
  "Alan Turing",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Tim Berners-Lee",
  "Radia Perlman",
  "Vint Cerf",
  "Barbara Liskov",
  "Donald Knuth",
];
const STICKY_ROWS: StickyRow[] = Array.from({ length: 60 }, (_, i) => {
  const name = STICKY_NAMES[i % STICKY_NAMES.length]!;
  const id = Math.floor(i / STICKY_NAMES.length) + 1;
  return {
    name: id === 1 ? name : `${name} ${id}`,
    email: `${name.toLowerCase().replace(/ /g, ".")}@example.com`,
    role: ["Admin", "Manager", "Editor", "Viewer"][i % 4]!,
    department: ["Engineering", "Sales", "Support", "Finance"][i % 4]!,
    status: ["active", "invited", "suspended"][i % 3]!,
    orders: 5 + ((i * 7) % 60),
    revenue: 120 + ((i * 53) % 2400),
    region: ["Mumbai", "Delhi", "Bengaluru", "Pune"][i % 4]!,
    plan: ["Free", "Pro", "Team"][i % 3]!,
    joined: `2026-0${(i % 6) + 1}-1${i % 9}`,
    lastActive: `2026-06-${String((i % 28) + 1).padStart(2, "0")}`,
  };
});

const stickyColumns = createColumnHelper<StickyRow>();

function StickyTableDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const prefs = useColumnPrefs("demo-sticky");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle
      ? STICKY_ROWS.filter((row) =>
          `${row.name} ${row.email} ${row.role} ${row.department} ${row.status}`
            .toLowerCase()
            .includes(needle),
        )
      : STICKY_ROWS;
  }, [query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const table = useReactTable({
    data: pageRows,
    columns: [
      stickyColumns.accessor("name", { header: "Name", meta: { width: 200 } }),
      // Code-chosen sticky columns — Email pinned left, Status pinned right.
      stickyColumns.accessor("email", {
        header: "Email",
        meta: { sticky: "left", width: 240 },
      }),
      stickyColumns.accessor("role", { header: "Role" }),
      stickyColumns.accessor("department", { header: "Department" }),
      stickyColumns.accessor("status", {
        header: "Status",
        meta: { sticky: "right", width: 110 },
        cell: ({ getValue }) => (
          <span
            className={`badge ${STATUS_TONE[getValue()] ?? "text-bg-secondary"}`}
          >
            {getValue()}
          </span>
        ),
      }),
      stickyColumns.accessor("orders", { header: "Orders" }),
      stickyColumns.accessor("revenue", {
        header: "Revenue",
        cell: ({ getValue }) => `$${getValue().toLocaleString("en-IN")}`,
      }),
      stickyColumns.accessor("region", { header: "Region" }),
      stickyColumns.accessor("plan", { header: "Plan" }),
      stickyColumns.accessor("joined", { header: "Joined" }),
      stickyColumns.accessor("lastActive", { header: "Last active" }),
      stickyColumns.display({
        id: "actions",
        header: "",
        meta: { width: 112 },
        cell: ({ row }) => (
          <div className="d-flex gap-1 justify-content-end">
            <Button
              size="sm"
              variant="outline-primary"
              onClick={() =>
                pushToast({
                  title: `Edit ${row.original.name}`,
                  variant: "info",
                })
              }
            >
              Edit
            </Button>
          </div>
        ),
      }),
    ],
    state: { columnVisibility: prefs.visibility },
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <div>
      <p className="text-muted small">
        Scroll down inside the card (60 rows, 60vh) and sideways (12 columns) —
        the header, Name, Email, Status, Actions and pagination all stay put. On
        mobile only Name + Actions stay sticky.
      </p>
      <DataTable
        table={table}
        emptyTitle="No rows match your search"
        stickyOverride={prefs.stickyOverride}
        density={prefs.density}
        isFiltered={query.trim() !== ""}
        onClearFilters={() => {
          setQuery("");
          setPage(1);
        }}
        toolbar={
          <div className="d-flex flex-wrap gap-2">
            <div className="flex-grow-1" style={{ minWidth: 220 }}>
              <SearchInput
                value={query}
                onChange={(value) => {
                  setQuery(value);
                  setPage(1);
                }}
                placeholder="Search sticky rows…"
              />
            </div>
            <ColumnChooser table={table} prefs={prefs} />
            <DensityToggle prefs={prefs} />
          </div>
        }
        footer={
          <Pagination
            meta={{
              total: filtered.length,
              page: safePage,
              pageSize,
              totalPages,
            }}
            onPage={setPage}
          />
        }
      />
    </div>
  );
}

function TagsSelectDemo() {
  const [tags, setTags] = useState<string[]>(["react", "typescript"]);
  return (
    <div>
      <TagsSelect label="Tags" value={tags} onChange={setTags} max={8} />
      <p className="text-muted small mb-0">
        Type a tag and press Enter to create it · Backspace on an empty input
        removes the last tag · max 8.
      </p>
    </div>
  );
}

function SearchableSelectDemo() {
  const [value, setValue] = useState("editor");
  return (
    <SearchableSelect
      label="Role"
      value={value}
      options={[
        { value: "admin", label: "Admin", group: "Roles" },
        { value: "manager", label: "Manager", group: "Roles" },
        { value: "editor", label: "Editor", group: "Roles" },
        { value: "viewer", label: "Viewer", group: "Roles" },
        { value: "ada", label: "Ada Lovelace", group: "People" },
        { value: "alan", label: "Alan Turing", group: "People" },
      ]}
      onChange={setValue}
    />
  );
}

function OtpInputDemo() {
  const [code, setCode] = useState("");
  return (
    <div>
      <OtpInput label="One-time code" value={code} onChange={setCode} />
      <p className="text-muted small mb-0">
        {code.length === 6
          ? `Code entered: ${code}`
          : "Type or paste 6 digits — boxes advance automatically, Backspace goes back."}
      </p>
    </div>
  );
}

function ExtraInputsDemo() {
  const [range, setRange] = useState({ from: "2026-06-01", to: "2026-06-10" });
  const [budget, setBudget] = useState(60);
  const [rating, setRating] = useState(4);
  const [color, setColor] = useState(appConfig.primaryColor);
  const [channels, setChannels] = useState<string[]>(["database"]);
  const [audience, setAudience] = useState("all");
  const [password, setPassword] = useState("");
  return (
    <div className="row g-3">
      <div className="col-12 col-md-6">
        <DateRangePresets value={range} onChange={setRange} />
        <RangeSlider
          label="Budget"
          value={budget}
          min={0}
          max={100}
          onChange={setBudget}
          format={(v) => `$${v}k`}
        />
        <RatingInput label="Rating" value={rating} onChange={setRating} />
      </div>
      <div className="col-12 col-md-6">
        <ColorPicker label="Brand colour" value={color} onChange={setColor} />
        <CheckboxGroup
          label="Channels"
          options={[
            { value: "database", label: "Database" },
            { value: "email", label: "Email" },
          ]}
          value={channels}
          onChange={setChannels}
        />
        <SegmentedControl
          label="Audience"
          options={[
            { value: "all", label: "All users" },
            { value: "role", label: "By role" },
          ]}
          value={audience}
          onChange={setAudience}
        />
        <div className="mb-3">
          <label className="form-label" htmlFor="demo-password">
            Password
          </label>
          <input
            id="demo-password"
            type="password"
            className="form-control"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Type to see the strength meter"
          />
          <PasswordStrength password={password} confirmPassword={password} />
        </div>
      </div>
    </div>
  );
}

function ActivityTimelineDemo() {
  const items = useMemo(() => readAudit(), []);
  return <ActivityTimeline items={items} limit={8} />;
}

function ActivityFeedBlockDemo() {
  return <ActivityFeedBlock limit={5} />;
}

function ModalSizesDemo() {
  const [size, setSize] = useState<ModalSize | null>(null);
  const sizes: ModalSize[] = ["sm", "md", "lg", "xl", "fullscreen"];
  return (
    <div>
      <div className="d-flex flex-wrap gap-2">
        {sizes.map((item) => (
          <Button
            key={item}
            variant="outline-primary"
            onClick={() => setSize(item)}
          >
            {item === "fullscreen" ? "Fullscreen" : item.toUpperCase()}
          </Button>
        ))}
      </div>
      <Modal
        open={size !== null}
        size={size ?? "md"}
        title={`${size ?? "md"} modal`}
        onClose={() => setSize(null)}
        footer={<Button onClick={() => setSize(null)}>Done</Button>}
      >
        <p className="mb-0">
          This is the {size} modal. Click the backdrop or the close button to
          dismiss it.
        </p>
      </Modal>
    </div>
  );
}

const inviteSchema = z.object({
  name: z.string().min(2, "Name needs at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
});

type InviteValues = z.infer<typeof inviteSchema>;

function ModalFormDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: "", email: "" },
  });
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Invite a user</Button>
      <Modal
        open={open}
        title="Invite user"
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="invite-form">
              Send invite
            </Button>
          </>
        }
      >
        <form
          id="invite-form"
          onSubmit={handleSubmit((values) => {
            pushToast({
              title: "Invite sent",
              message: `Invite sent to ${values.email}.`,
              variant: "success",
            });
            reset();
            setOpen(false);
          })}
          noValidate
        >
          <Field label="Name" error={errors.name?.message} required>
            <input
              className="form-control"
              placeholder="Ada Lovelace"
              {...register("name")}
            />
          </Field>
          <Field label="Email" error={errors.email?.message} required>
            <input
              type="email"
              className="form-control"
              placeholder="ada@example.com"
              {...register("email")}
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}

function ConfirmModalDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  return (
    <div>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete item
      </Button>
      <ConfirmModal
        open={open}
        title="Delete item?"
        message="This permanently deletes the item. This action cannot be undone."
        confirmLabel="Delete"
        loading={confirming}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setConfirming(true);
          window.setTimeout(() => {
            setConfirming(false);
            setOpen(false);
            pushToast({ title: "Item deleted", variant: "success" });
          }, 600);
        }}
      />
    </div>
  );
}

function DrawerDemo() {
  const [side, setSide] = useState<"start" | "end" | null>(null);
  return (
    <div>
      <div className="d-flex gap-2">
        <Button variant="secondary" onClick={() => setSide("end")}>
          Open right drawer
        </Button>
        <Button variant="secondary" onClick={() => setSide("start")}>
          Open left drawer
        </Button>
      </div>
      <Drawer
        open={side !== null}
        side={side ?? "end"}
        title="Drawer details"
        onClose={() => setSide(null)}
      >
        <p>
          This drawer slides in from the {side} side. It is the same overlay
          used for filters and detail panels.
        </p>
        <Button onClick={() => setSide(null)}>Close drawer</Button>
      </Drawer>
    </div>
  );
}

function DeleteConfirmDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button variant="outline-danger" onClick={() => setOpen(true)}>
        <Trash2 size={18} className="me-1" /> Remove user
      </Button>
      <DeleteConfirmDialog
        open={open}
        title="Remove user?"
        message="Ada Lovelace will lose access immediately."
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          pushToast({ title: "User removed", variant: "success" });
        }}
      />
    </div>
  );
}

function AlertsDemo() {
  return (
    <div className="d-flex flex-column gap-2">
      <Alert tone="success" title="Saved">
        Your changes were saved successfully.
      </Alert>
      <Alert tone="info">
        Heads up — exports run in the background and download when ready.
      </Alert>
      <Alert tone="warning" title="Low stock">
        Three products are below their reorder level.
      </Alert>
      <Alert tone="danger" dismissible>
        The last sync failed. Check the connection and retry.
      </Alert>
    </div>
  );
}

function ToastsDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  return (
    <div className="d-flex flex-wrap gap-2">
      <Button
        variant="success"
        onClick={() =>
          pushToast({
            title: "Saved",
            message: "Your changes were saved.",
            variant: "success",
          })
        }
      >
        Success toast
      </Button>
      <Button
        variant="danger"
        onClick={() =>
          pushToast({
            title: "Something failed",
            message: "The request could not be completed.",
            variant: "danger",
          })
        }
      >
        Error toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          pushToast({
            title: "Note",
            message: "This is an informational toast.",
            variant: "info",
          })
        }
      >
        Info toast
      </Button>
      <Button
        variant="warning"
        onClick={() =>
          pushToast({
            title: "Low stock",
            message: "USB-C Hub has only 3 units left.",
            variant: "warning",
          })
        }
      >
        Warning toast
      </Button>
    </div>
  );
}

function TooltipPopoverDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  return (
    <div className="d-flex flex-wrap gap-3 align-items-center">
      <Tooltip label="Deletes the selected row">
        <Button variant="outline-danger">
          <Trash2 size={18} /> Delete
        </Button>
      </Tooltip>
      <Popover
        title="About this page"
        content="Every demo on this page is a live component — open it, click it, break it."
      >
        <Button variant="outline-secondary">
          <Info size={18} className="me-1" /> About
        </Button>
      </Popover>
      <span className="text-muted small">
        Hover the Delete button for a tooltip; click About for a popover.
      </span>
      <Button
        variant="link"
        onClick={() =>
          pushToast({
            title: "Popover hint",
            message: "Popovers close when you click outside them.",
            variant: "info",
          })
        }
      >
        How do popovers close?
      </Button>
    </div>
  );
}

function DropdownDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  return (
    <div className="d-flex flex-wrap gap-2">
      <Dropdown
        label="Actions"
        items={[
          {
            label: "Edit",
            onClick: () =>
              pushToast({ title: "Edit clicked", variant: "info" }),
          },
          {
            label: "Duplicate",
            onClick: () =>
              pushToast({ title: "Duplicated", variant: "success" }),
          },
          {
            label: "Delete",
            danger: true,
            onClick: () =>
              pushToast({ title: "Delete clicked", variant: "danger" }),
          },
        ]}
      />
      <Dropdown
        label="Export as"
        variant="primary"
        items={[
          {
            label: "CSV",
            onClick: () =>
              pushToast({ title: "CSV export queued", variant: "info" }),
          },
          {
            label: "Excel",
            onClick: () =>
              pushToast({ title: "Excel export queued", variant: "info" }),
          },
          {
            label: "PDF",
            onClick: () =>
              pushToast({ title: "PDF export queued", variant: "info" }),
          },
        ]}
      />
    </div>
  );
}

function BreadcrumbsDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <Breadcrumbs
        items={[
          { label: "Home", url: "/dashboard" },
          { label: "Users", url: "/users" },
          { label: "Ada Lovelace" },
        ]}
      />
      <Breadcrumbs
        items={[{ label: "Home", url: "/dashboard" }, { label: "Components" }]}
      />
    </div>
  );
}

function TabsDemo() {
  return (
    <Tabs
      tabs={[
        {
          id: "overview",
          label: "Overview",
          content: (
            <p className="mb-0">
              Overview content — summary, stats and recent activity live here.
            </p>
          ),
        },
        {
          id: "settings",
          label: "Settings",
          content: (
            <p className="mb-0">
              Settings content — toggles and preferences for this section.
            </p>
          ),
        },
        {
          id: "activity",
          label: "Activity",
          content: (
            <p className="mb-0">
              Activity content — a chronological log of changes.
            </p>
          ),
        },
      ]}
    />
  );
}

function AccordionDemo() {
  return (
    <Accordion
      items={[
        {
          id: "a1",
          title: "How do exports work?",
          content:
            "Pick a format from the Export menu. The job runs in the background and the file downloads when it is ready.",
        },
        {
          id: "a2",
          title: "Who can delete a user?",
          content:
            "Only users with the users.delete permission. The delete button is disabled otherwise.",
        },
        {
          id: "a3",
          title: "Where is my data stored?",
          content:
            "In the connected backend — this starter ships with a mock API adapter for local development.",
        },
      ]}
    />
  );
}

function PaginationDemo() {
  const [page, setPage] = useState(2);
  return (
    <Pagination
      meta={{ total: 47, page, pageSize: 10, totalPages: 5 }}
      onPage={setPage}
    />
  );
}

function LineChartDemo() {
  return (
    <ChartCard
      title="Signups"
      kind="line"
      categories={MONTHS}
      series={[{ name: "Signups", data: [42, 58, 49, 71, 66, 88] }]}
      height={220}
    />
  );
}

function BarChartDemo() {
  return (
    <ChartCard
      title="Orders by month"
      kind="bar"
      categories={MONTHS}
      series={[{ name: "Orders", data: [12, 19, 8, 15, 22, 17] }]}
      height={220}
    />
  );
}

function AreaChartDemo() {
  return (
    <ChartCard
      title="Revenue"
      kind="area"
      categories={MONTHS}
      series={[{ name: "Revenue", data: [4200, 5100, 4800, 6300, 5900, 7400] }]}
      height={220}
    />
  );
}

function DonutChartDemo() {
  return (
    <ChartCard
      title="Sales by category"
      kind="donut"
      categories={["Hardware", "Accessories", "Software"]}
      series={[44, 36, 20]}
      height={220}
    />
  );
}

function PieChartDemo() {
  return (
    <ChartCard
      title="Traffic sources"
      kind="pie"
      categories={["Search", "Direct", "Referral", "Social"]}
      series={[52, 24, 14, 10]}
      height={220}
    />
  );
}

function AvatarBadgeDemo() {
  return (
    <div className="d-flex flex-wrap align-items-center gap-3">
      <Avatar name="Ada Lovelace" size={48} />
      <Avatar name="Alan Turing" color={SEMANTIC_COLORS.success} size={48} />
      <Avatar name="Grace Hopper" color={SEMANTIC_COLORS.danger} size={48} />
      <Avatar name="Linus Torvalds" color={SEMANTIC_COLORS.violet} size={32} />
      <span className="d-flex gap-2">
        <Badge>Admin</Badge>
        <Badge>Verified</Badge>
      </span>
    </div>
  );
}

function ProgressDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <Progress value={72} label="Onboarding" />
      <Progress value={45} label="Storage used" />
      <Progress value={90} label="Quota" />
      <Progress value={100} label="Migration complete" />
    </div>
  );
}

function SpinnerSkeletonDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex gap-3 align-items-center">
        <Spinner label="Loading…" />
        <Loading label="Loading page…" />
      </div>
      <div className="d-flex flex-column gap-2">
        <Skeleton height={20} />
        <Skeleton height={14} className="w-75" />
        <Skeleton height={14} className="w-50" />
      </div>
    </div>
  );
}

function StatesDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [showError, setShowError] = useState(true);
  return (
    <div>
      <EmptyState
        title="No products yet"
        message="Add your first product to get started."
        action={
          <Button
            size="sm"
            onClick={() =>
              pushToast({
                title: "Add product",
                message: "This would open the product form.",
                variant: "info",
              })
            }
          >
            Add product
          </Button>
        }
      />
      {showError && (
        <ErrorState
          message="Could not load the list."
          onRetry={() => setShowError(false)}
        />
      )}
      {!showError && (
        <div className="alert alert-success mb-0">Loaded after retry.</div>
      )}
    </div>
  );
}

function TimelineDemo() {
  return (
    <Timeline
      items={[
        {
          id: "t1",
          title: "Account created",
          description: "Ada Lovelace joined the workspace.",
          at: "10 Jun 2026, 09:12",
          tone: "primary",
        },
        {
          id: "t2",
          title: "Export finished",
          description: "users-export.xlsx is ready to download.",
          at: "10 Jun 2026, 09:02",
          tone: "success",
        },
        {
          id: "t3",
          title: "Plan changed",
          description: "Workspace moved to the Pro plan.",
          at: "9 Jun 2026, 16:40",
          tone: "warning",
        },
      ]}
    />
  );
}

function PillsDemo() {
  const [tags, setTags] = useState(["Design", "Charcoal", "Admin"]);
  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex flex-wrap gap-2">
        <Pill tone="primary">Active</Pill>
        <Pill tone="success">Paid</Pill>
        <Pill tone="warning">Pending</Pill>
        <Pill tone="danger">Failed</Pill>
        <Pill tone="info">Info</Pill>
        <Pill tone="secondary">Draft</Pill>
      </div>
      <div className="d-flex flex-wrap gap-2">
        <Pill tone="success" variant="outline" dot>Online</Pill>
        <Pill tone="danger" variant="outline" dot>Offline</Pill>
        <Pill tone="primary" variant="solid">New</Pill>
        <Pill tone="warning" variant="solid" count={3}>Inbox</Pill>
      </div>
      <div className="d-flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Pill key={tag} tone="secondary" onRemove={() => setTags(tags.filter((t) => t !== tag))}>
            {tag}
          </Pill>
        ))}
        {tags.length === 0 && <span className="text-muted small">All tags removed — reload the page to reset.</span>}
      </div>
    </div>
  );
}

function AvatarGroupDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <AvatarGroup
        people={[
          { name: "Ada Lovelace" },
          { name: "Alan Turing", color: SEMANTIC_COLORS.success },
          { name: "Grace Hopper", color: SEMANTIC_COLORS.danger },
          { name: "Linus Torvalds", color: SEMANTIC_COLORS.violet },
          { name: "Margaret Hamilton", color: SEMANTIC_COLORS.warning },
          { name: "Tim Berners-Lee", color: SEMANTIC_COLORS.info },
        ]}
      />
      <AvatarGroup
        max={3}
        people={[
          { name: "Ada Lovelace" },
          { name: "Alan Turing", color: SEMANTIC_COLORS.success },
          { name: "Grace Hopper", color: SEMANTIC_COLORS.danger },
        ]}
      />
    </div>
  );
}

function TreeViewDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div>
      <TreeView
        defaultExpanded={["src", "components"]}
        onSelect={(node) => setSelected(node.label)}
        nodes={[
          {
            id: "src",
            label: "src",
            icon: <Folder size={15} className="text-warning" />,
            children: [
              {
                id: "components",
                label: "components",
                icon: <Folder size={15} className="text-warning" />,
                children: [
                  { id: "button", label: "Button.tsx", icon: <FileText size={15} className="text-muted" /> },
                  { id: "modal", label: "Modal.tsx", icon: <FileText size={15} className="text-muted" /> },
                ],
              },
              { id: "app", label: "App.tsx", icon: <FileText size={15} className="text-muted" /> },
            ],
          },
          { id: "public", label: "public", icon: <Folder size={15} className="text-warning" /> },
        ]}
      />
      {selected && <p className="small text-muted mt-2 mb-0">Selected: {selected}</p>}
    </div>
  );
}

function CountdownDemo() {
  const target = useMemo(() => Date.now() + 3 * 86_400_000 + 5 * 3_600_000 + 42 * 60_000, []);
  return <Countdown to={target} label="Sale ends in" />;
}

function CopyButtonDemo() {
  return (
    <div className="d-flex flex-wrap align-items-center gap-3">
      <code className="bg-body-secondary rounded px-2 py-1">sk_live_9f2…7ac1</code>
      <CopyButton text="sk_live_9f2a41c07ac1" label="Copy API key" />
    </div>
  );
}

function RatingDisplayDemo() {
  return (
    <div className="d-flex flex-column gap-2">
      <RatingDisplay value={4.5} />
      <RatingDisplay value={3} />
      <RatingDisplay value={5} />
      <span className="small text-muted">Read-only — use RatingInput for an editable rating.</span>
    </div>
  );
}

function StepperVariantsDemo() {
  const [step, setStep] = useState(1);
  const steps = [
    { id: "account", label: "Account", description: "Name and email" },
    { id: "plan", label: "Plan", description: "Pick a plan" },
    { id: "billing", label: "Billing", description: "Payment details" },
    { id: "done", label: "Done", description: "All set" },
  ];
  return (
    <div>
      <Stepper variant="numbered" steps={steps} current={step} onStep={setStep} />
      <div className="row g-3">
        <div className="col-md-6">
          <Stepper variant="vertical" steps={steps} current={step} onStep={setStep} />
        </div>
        <div className="col-md-6">
          <p className="small text-muted mb-0">
            Click a completed step (or the current one) to jump back. Later
            steps unlock as you advance — try the buttons below.
          </p>
          <div className="d-flex gap-2 mt-2">
            <Button size="sm" variant="outline-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
            <Button size="sm" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineTrackingDemo() {
  return (
    <Timeline
      items={[
        { id: "o1", title: "Order placed", description: "Order #4821 confirmed.", at: "10 Jun 2026, 09:12", icon: ShoppingCart, status: "done" },
        { id: "o2", title: "Packed", description: "Packed at the Delhi warehouse.", at: "10 Jun 2026, 14:30", icon: Package, status: "done" },
        { id: "o3", title: "Shipped", description: "Handed to the courier — tracking AWB 8841.", at: "11 Jun 2026, 08:05", icon: Truck, status: "current" },
        { id: "o4", title: "Out for delivery", description: "Expected today by 9 PM.", at: "—", icon: MapPin, status: "upcoming" },
        { id: "o5", title: "Delivered", description: "Signed by the recipient.", at: "—", icon: Check, status: "upcoming" },
      ]}
    />
  );
}

function TabsVariantsDemo() {
  const tabs = [
    { id: "a", label: "Overview", content: <p className="mb-0">Overview content.</p> },
    { id: "b", label: "Settings", content: <p className="mb-0">Settings content.</p> },
    { id: "c", label: "Activity", content: <p className="mb-0">Activity content.</p> },
  ];
  return (
    <div className="d-flex flex-column gap-4">
      <Tabs variant="pills" tabs={tabs} />
      <Tabs variant="underline" tabs={tabs} />
    </div>
  );
}

function ProgressLoadingDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <ProgressBar value={72} label="Onboarding" showPercent />
      <ProgressBar indeterminate label="Syncing data…" />
      <TableSkeleton rows={4} columns={4} />
      <div className="row g-3">
        <div className="col-md-6">
          <CardSkeleton />
        </div>
        <div className="col-md-6">
          <ChartSkeleton height={120} />
        </div>
      </div>
    </div>
  );
}

function EmptyStatesDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <EmptyState
        icon={Package}
        title="No orders yet"
        message="Orders you place will show up here."
        action={<Button size="sm">Place an order</Button>}
      />
      <EmptyState
        icon={Search}
        title="No results for “zzz”"
        message="Try a different search term or clear the filters."
        action={<Button size="sm" variant="outline-secondary">Clear search</Button>}
      />
      <EmptyState
        icon={Lock}
        title="You don’t have access"
        message="Ask an admin to grant you the reports permission."
      />
    </div>
  );
}

function StatCardTrendsDemo() {
  return (
    <div className="row g-3">
      <div className="col-md-4">
        <StatCard title="Revenue" value="$48,230" change="Last 6 months" icon={BarChart3} trend={{ direction: "up", value: "+12.4%" }} />
      </div>
      <div className="col-md-4">
        <StatCard title="Refunds" value="18" change="This month" icon={RefreshCw} trend={{ direction: "down", value: "-3.1%" }} />
      </div>
      <div className="col-md-4">
        <StatCard title="Users" value="30" change="Registered accounts" icon={Users} />
      </div>
    </div>
  );
}

function FileIconsDemo() {
  const kinds = [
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
  ] as const;
  return (
    <div className="d-flex flex-wrap gap-3">
      {kinds.map((kind) => (
        <span
          key={kind}
          className="d-flex flex-column align-items-center gap-1"
        >
          <FileIcon kind={kind} />
          <span className="text-muted small">{kind}</span>
        </span>
      ))}
    </div>
  );
}

function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="text-muted small">
        Searches navigation, theme and sign-out actions. Type to filter, Enter
        to run, Esc to close.
      </p>
      <Button variant="outline-secondary" onClick={() => setOpen(true)}>
        <Command size={18} className="me-2" /> Open command palette
      </Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function KanbanDemo() {
  return <KanbanBoard />;
}

function SortableListDemo() {
  const [order, setOrder] = useState<string[]>([
    "Design login page",
    "Write API docs",
    "Build users table",
    "Set up Vite + TS",
  ]);
  return (
    <div>
      <SortableList
        initial={[
          "Design login page",
          "Write API docs",
          "Build users table",
          "Set up Vite + TS",
        ]}
        onChange={setOrder}
      />
      <p className="text-muted small mt-2 mb-0">
        Drag rows to reorder. Current order: {order.join(" → ")}
      </p>
    </div>
  );
}

function CalendarDemo() {
  return <Calendar />;
}

function FullCalendarDemo() {
  const [clicked, setClicked] = useState<string | null>(null);
  return (
    <div>
      <FullCalendarView onDateClick={setClicked} />
      {clicked && (
        <p className="text-muted small mt-2 mb-0">Clicked date: {clicked}</p>
      )}
    </div>
  );
}

function ChatDemo() {
  return <ChatThread />;
}

function RichTextDemo() {
  const [value, setValue] = useState(
    "<p>Write something <strong>bold</strong> here.</p>",
  );
  return (
    <div>
      <RichTextEditor value={value} onChange={setValue} />
      <p className="text-muted small mt-2 mb-0">
        HTML length: {value.length} characters.
      </p>
    </div>
  );
}

const SAMPLE_IMAGE =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${appConfig.primaryColor}"/><circle cx="200" cy="160" r="80" fill="#fff"/><text x="200" y="330" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif">Sample photo</text></svg>`,
  );

function FileUploaderDemo() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  return (
    <div>
      <FileUploader
        onFiles={(next) => {
          setFiles(next);
        }}
      />
      {files.length > 0 && (
        <ul className="list-group mt-3">
          {files.map((file) => (
            <li
              key={file.id}
              className="list-group-item d-flex justify-content-between"
            >
              <span>{file.file.name}</span>
              <span className="text-muted small">
                {(file.file.size / 1024).toFixed(1)} KB
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ImageCropperDemo() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [cropped, setCropped] = useState<string | null>(null);
  const src = files[0]?.previewUrl ?? SAMPLE_IMAGE;
  return (
    <div>
      <p className="text-muted small">
        Upload an image to crop it, or crop the built-in sample. Adjust zoom and
        position, then crop to 256×256.
      </p>
      <FileUploader
        accept="image/*"
        multiple={false}
        onFiles={(next) => {
          setFiles(next);
          setCropped(null);
        }}
      />
      <div className="mt-3">
        <ImageCropper src={src} onCrop={setCropped} />
      </div>
      {cropped && (
        <p className="text-success small mt-2 mb-0">
          Cropped image ready ({cropped.length.toLocaleString()} characters of
          data URL).
        </p>
      )}
    </div>
  );
}

function FilterSheetDemo() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("");
  const [filters, setFilters] = useState<ActiveFilter[]>([]);
  const activeCount = (status ? 1 : 0) + (role ? 1 : 0);
  return (
    <div>
      <FilterButton
        activeCount={filters.length}
        onClick={() => setOpen(true)}
      />
      <div className="mt-3">
        <FilterChips
          filters={filters}
          onRemove={(key) => {
            if (key === "status") setStatus("");
            if (key === "role") setRole("");
            setFilters((prev) => prev.filter((filter) => filter.key !== key));
          }}
          onClearAll={() => {
            setStatus("");
            setRole("");
            setFilters([]);
          }}
        />
      </div>
      <FilterSheet
        open={open}
        title="Filters"
        activeCount={activeCount}
        onClose={() => setOpen(false)}
        onClear={() => {
          setStatus("");
          setRole("");
          setFilters([]);
        }}
        onApply={() => {
          const next: ActiveFilter[] = [];
          if (status)
            next.push({ key: "status", label: "Status", value: status });
          if (role) next.push({ key: "role", label: "Role", value: role });
          setFilters(next);
          setOpen(false);
        }}
      >
        <SelectField
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: "", label: "Any status" },
            { value: "active", label: "Active" },
            { value: "invited", label: "Invited" },
            { value: "suspended", label: "Suspended" },
          ]}
        />
        <SelectField
          label="Role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          options={[
            { value: "", label: "Any role" },
            { value: "admin", label: "Admin" },
            { value: "editor", label: "Editor" },
            { value: "viewer", label: "Viewer" },
          ]}
        />
      </FilterSheet>
    </div>
  );
}

function NotificationCentreDemo() {
  return (
    <div>
      <p className="text-muted small">
        Seeded from the notifications store — mark items read or dismiss them;
        the badge count updates live.
      </p>
      <NotificationCentre />
    </div>
  );
}

function ReactionsDemo() {
  const [reactions, setReactions] = useState<ReactionCounts>({
    "👍": ["ada", "alan"],
    "❤️": ["grace"],
    "😂": [],
  });
  const [likes, setLikes] = useState(12);
  const [dislikes, setDislikes] = useState(2);
  const [vote, setVote] = useState<"like" | "dislike" | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  return (
    <div className="d-flex flex-column gap-3">
      <div>
        <p className="text-muted small mb-2">
          Reaction bar — click a reaction to toggle yours, or + to add one.
        </p>
        <ReactionBar
          reactions={reactions}
          myId="me"
          showAdd
          onToggle={(emoji) => {
            setReactions((prev) => {
              const users = prev[emoji] ?? [];
              return {
                ...prev,
                [emoji]: users.includes("me")
                  ? users.filter((user) => user !== "me")
                  : [...users, "me"],
              };
            });
          }}
        />
      </div>
      <div className="d-flex align-items-center gap-2">
        <LikeDislike
          likes={likes}
          dislikes={dislikes}
          myVote={vote}
          onVote={(next) => {
            if (vote === next) {
              setVote(null);
              if (next === "like") setLikes((value) => value - 1);
              else setDislikes((value) => value - 1);
            } else {
              if (vote === "like") setLikes((value) => value - 1);
              if (vote === "dislike") setDislikes((value) => value - 1);
              if (next === "like") setLikes((value) => value + 1);
              else setDislikes((value) => value + 1);
              setVote(next);
            }
          }}
        />
        <span className="text-muted small">Your vote: {vote ?? "none"}</span>
      </div>
      <div className="position-relative">
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => setPickerOpen((value) => !value)}
        >
          Pick an emoji {picked ? `— ${picked}` : ""}
        </Button>
        {pickerOpen && (
          <span
            className="position-absolute bottom-100 start-0 mb-1"
            style={{ zIndex: 1080 }}
          >
            <EmojiPicker
              onPick={(emoji) => {
                setPicked(emoji);
                setPickerOpen(false);
              }}
              onClose={() => setPickerOpen(false)}
            />
          </span>
        )}
      </div>
    </div>
  );
}

const wizardSchema = z.object({
  name: z.string().min(2, "Name needs at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
  company: z.string().min(2, "Company needs at least 2 characters."),
  plan: z.string().min(1, "Pick a plan."),
  agree: z
    .boolean()
    .refine((value) => value, "You must accept the terms to continue."),
});

type WizardValues = z.infer<typeof wizardSchema>;

const WIZARD_STEPS = [
  { id: "account", label: "Account" },
  { id: "workspace", label: "Workspace" },
  { id: "confirm", label: "Confirm" },
];

const WIZARD_FIELDS: (keyof WizardValues)[][] = [
  ["name", "email"],
  ["company", "plan"],
  ["agree"],
];

function WizardDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [done, setDone] = useState(false);
  const {
    register,
    trigger,
    watch,
    formState: { errors },
  } = useForm<WizardValues>({
    resolver: zodResolver(wizardSchema),
    defaultValues: { name: "", email: "", company: "", plan: "", agree: false },
  });
  const values = watch();
  const next = async () => {
    const valid = await trigger(WIZARD_FIELDS[step] ?? []);
    if (!valid) return;
    if (step === WIZARD_STEPS.length - 1) {
      setDone(true);
      pushToast({
        title: "Workspace created",
        message: `${values.company} is ready on the ${values.plan} plan.`,
        variant: "success",
      });
      return;
    }
    const nextStep = step + 1;
    setStep(nextStep);
    setMaxStep((value) => Math.max(value, nextStep));
  };
  if (done) {
    return (
      <div className="alert alert-success mb-0">
        <strong>Done.</strong> {values.name} ({values.email}) created the “
        {values.company}” workspace on the {values.plan} plan.
      </div>
    );
  }
  return (
    <WizardShell
      title="Create a workspace"
      subtitle="One form, validated step by step — you cannot advance until the current step is valid."
      footer={
        <>
          <Button
            variant="secondary"
            disabled={step === 0}
            onClick={() => setStep((value) => value - 1)}
          >
            Back
          </Button>
          <Button onClick={next}>
            {step === WIZARD_STEPS.length - 1 ? "Create workspace" : "Next"}
            <ArrowRight size={15} className="ms-1" />
          </Button>
        </>
      }
    >
      <Stepper
        steps={WIZARD_STEPS}
        current={step}
        onStep={(index) => index <= maxStep && setStep(index)}
      />
      {step === 0 && (
        <div className="row">
          <div className="col-md-6">
            <Field label="Your name" error={errors.name?.message} required>
              <input
                className="form-control"
                placeholder="Ada Lovelace"
                {...register("name")}
              />
            </Field>
          </div>
          <div className="col-md-6">
            <Field label="Work email" error={errors.email?.message} required>
              <input
                type="email"
                className="form-control"
                placeholder="ada@example.com"
                {...register("email")}
              />
            </Field>
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="row">
          <div className="col-md-6">
            <Field label="Company" error={errors.company?.message} required>
              <input
                className="form-control"
                placeholder="Acme Inc"
                {...register("company")}
              />
            </Field>
          </div>
          <div className="col-md-6">
            <Field label="Plan" error={errors.plan?.message} required>
              <select className="form-select" {...register("plan")}>
                <option value="">Choose a plan…</option>
                <option value="starter">Starter</option>
                <option value="pro">Pro</option>
                <option value="team">Team</option>
              </select>
            </Field>
          </div>
        </div>
      )}
      {step === 2 && (
        <div>
          <p className="mb-2">
            {values.name} · {values.email} · {values.company} ·{" "}
            {values.plan || "no plan yet"}
          </p>
          <CheckboxField
            id="wizard-agree"
            label="I accept the terms of service"
            error={errors.agree?.message}
            {...register("agree")}
          />
        </div>
      )}
    </WizardShell>
  );
}

function MotionDemo() {
  return (
    <PageTransition>
      <StaggerList>
        <div className="d-flex flex-wrap gap-2">
          <StaggerItem>
            <HoverLift>
              <div className="card shadow-sm px-4 py-3">Hover me — I lift</div>
            </HoverLift>
          </StaggerItem>
          <StaggerItem>
            <HoverLift>
              <div className="card shadow-sm px-4 py-3">Staggered entrance</div>
            </HoverLift>
          </StaggerItem>
          <StaggerItem>
            <HoverLift>
              <div className="card shadow-sm px-4 py-3">
                Reduced-motion respected
              </div>
            </HoverLift>
          </StaggerItem>
        </div>
      </StaggerList>
    </PageTransition>
  );
}

function DashboardBlockDemo() {
  return <DashboardHomeBlock />;
}

function AuthBlockDemo() {
  const [email, setEmail] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  return (
    <div className="d-flex justify-content-center">
      <AuthBlock title="Sign in">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSignedIn(true);
          }}
        >
          <TextInput
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
          <TextInput
            label="Password"
            type="password"
            placeholder="••••••••"
            required
          />
          <Button type="submit" className="w-100">
            Sign in
          </Button>
          {signedIn && (
            <p className="text-success small mt-2 mb-0">
              Signed in as {email || "demo user"} (demo only).
            </p>
          )}
        </form>
      </AuthBlock>
    </div>
  );
}

function PricingBlockDemo() {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div>
      <PricingBlock onChoose={setChosen} />
      {chosen && (
        <p className="text-muted small mt-2 mb-0">Chosen plan: {chosen}</p>
      )}
    </div>
  );
}

function UserCardDemo() {
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <UserCard
          name="Ada Lovelace"
          email="ada@example.com"
          roles={["Admin"]}
          status="active"
        />
      </div>
      <div className="col-md-6">
        <UserCard
          name="Alan Turing"
          email="alan@example.com"
          roles={["Editor", "Viewer"]}
          status="suspended"
          color={SEMANTIC_COLORS.success}
        />
      </div>
    </div>
  );
}

function ProductCardDemo() {
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <ProductCard
          name="Wireless Mouse"
          sku="SKU-1001"
          price={29.99}
          stock={14}
          category="Accessories"
        />
      </div>
      <div className="col-md-6">
        <ProductCard
          name="Monitor 27-inch"
          sku="SKU-1002"
          price={249.0}
          stock={0}
          category="Hardware"
        />
      </div>
    </div>
  );
}

function InvoiceBlockDemo() {
  return (
    <InvoiceBlock
      number="INV-2026-0142"
      date="2026-06-10"
      items={[
        { label: "Pro plan — June", amount: 29 },
        { label: "Extra seats (×2)", amount: 20 },
      ]}
      total={49}
    />
  );
}

function ProfileHeaderBlockDemo() {
  return (
    <ProfileHeaderBlock
      name="Ada Lovelace"
      email="ada@example.com"
      role="Admin"
      joined="2026-01-15"
    />
  );
}

type IconEntry = {
  name: string;
  Icon: ComponentType<{ size?: number | string }>;
  source: "Lucide" | "Tabler";
};

const LUCIDE_ICONS: IconEntry[] = [
  { name: "Search", Icon: Search, source: "Lucide" },
  { name: "Home", Icon: Home, source: "Lucide" },
  { name: "User", Icon: User, source: "Lucide" },
  { name: "Users", Icon: Users, source: "Lucide" },
  { name: "Settings", Icon: Settings, source: "Lucide" },
  { name: "Bell", Icon: Bell, source: "Lucide" },
  { name: "Calendar", Icon: CalendarIcon, source: "Lucide" },
  { name: "Mail", Icon: Mail, source: "Lucide" },
  { name: "Trash2", Icon: Trash2, source: "Lucide" },
  { name: "Plus", Icon: Plus, source: "Lucide" },
  { name: "Download", Icon: Download, source: "Lucide" },
  { name: "Eye", Icon: Eye, source: "Lucide" },
  { name: "EyeOff", Icon: EyeOff, source: "Lucide" },
  { name: "RefreshCw", Icon: RefreshCw, source: "Lucide" },
  { name: "Filter", Icon: Filter, source: "Lucide" },
  { name: "Menu", Icon: Menu, source: "Lucide" },
  { name: "LogOut", Icon: LogOut, source: "Lucide" },
  { name: "ChevronDown", Icon: ChevronDown, source: "Lucide" },
  { name: "ArrowRight", Icon: ArrowRight, source: "Lucide" },
  { name: "Clock", Icon: Clock, source: "Lucide" },
  { name: "MapPin", Icon: MapPin, source: "Lucide" },
  { name: "Phone", Icon: Phone, source: "Lucide" },
  { name: "Globe", Icon: Globe, source: "Lucide" },
  { name: "Database", Icon: Database, source: "Lucide" },
  { name: "Zap", Icon: Zap, source: "Lucide" },
  { name: "Sun", Icon: Sun, source: "Lucide" },
  { name: "Moon", Icon: Moon, source: "Lucide" },
  { name: "Check", Icon: Check, source: "Lucide" },
  { name: "X", Icon: X, source: "Lucide" },
  { name: "Star", Icon: Star, source: "Lucide" },
  { name: "Heart", Icon: Heart, source: "Lucide" },
  { name: "ShoppingCart", Icon: ShoppingCart, source: "Lucide" },
  { name: "LayoutDashboard", Icon: LayoutDashboard, source: "Lucide" },
  { name: "BarChart3", Icon: BarChart3, source: "Lucide" },
  { name: "FileText", Icon: FileText, source: "Lucide" },
  { name: "Folder", Icon: Folder, source: "Lucide" },
  { name: "Lock", Icon: Lock, source: "Lucide" },
  { name: "Info", Icon: Info, source: "Lucide" },
  { name: "Code2", Icon: Code2, source: "Lucide" },
  { name: "Command", Icon: Command, source: "Lucide" },
  { name: "SlidersHorizontal", Icon: SlidersHorizontal, source: "Lucide" },
];

const TABLER_ICONS: IconEntry[] = [
  { name: "IconHome", Icon: IconHome, source: "Tabler" },
  { name: "IconUser", Icon: IconUser, source: "Tabler" },
  { name: "IconUsers", Icon: IconUsers, source: "Tabler" },
  { name: "IconSettings", Icon: IconSettings, source: "Tabler" },
  { name: "IconSearch", Icon: IconSearch, source: "Tabler" },
  { name: "IconBell", Icon: IconBell, source: "Tabler" },
  { name: "IconCalendar", Icon: IconCalendar, source: "Tabler" },
  { name: "IconMail", Icon: IconMail, source: "Tabler" },
  { name: "IconTrash", Icon: IconTrash, source: "Tabler" },
  { name: "IconEdit", Icon: IconEdit, source: "Tabler" },
  { name: "IconPlus", Icon: IconPlus, source: "Tabler" },
  { name: "IconDownload", Icon: IconDownload, source: "Tabler" },
  { name: "IconUpload", Icon: IconUpload, source: "Tabler" },
  { name: "IconCheck", Icon: IconCheck, source: "Tabler" },
  { name: "IconX", Icon: IconX, source: "Tabler" },
  { name: "IconAlertTriangle", Icon: IconAlertTriangle, source: "Tabler" },
  { name: "IconInfoCircle", Icon: IconInfoCircle, source: "Tabler" },
  { name: "IconStar", Icon: IconStar, source: "Tabler" },
  { name: "IconHeart", Icon: IconHeart, source: "Tabler" },
  { name: "IconShoppingCart", Icon: IconShoppingCart, source: "Tabler" },
  { name: "IconDashboard", Icon: IconDashboard, source: "Tabler" },
  { name: "IconChartBar", Icon: IconChartBar, source: "Tabler" },
  { name: "IconFile", Icon: IconFile, source: "Tabler" },
  { name: "IconFolder", Icon: IconFolder, source: "Tabler" },
  { name: "IconLock", Icon: IconLock, source: "Tabler" },
  { name: "IconEye", Icon: IconEye, source: "Tabler" },
  { name: "IconEyeOff", Icon: IconEyeOff, source: "Tabler" },
  { name: "IconRefresh", Icon: IconRefresh, source: "Tabler" },
  { name: "IconFilter", Icon: IconFilter, source: "Tabler" },
  { name: "IconMenu", Icon: IconMenu, source: "Tabler" },
  { name: "IconLogout", Icon: IconLogout, source: "Tabler" },
  { name: "IconChevronDown", Icon: IconChevronDown, source: "Tabler" },
  { name: "IconArrowRight", Icon: IconArrowRight, source: "Tabler" },
  { name: "IconClock", Icon: IconClock, source: "Tabler" },
  { name: "IconMapPin", Icon: IconMapPin, source: "Tabler" },
  { name: "IconPhone", Icon: IconPhone, source: "Tabler" },
  { name: "IconGlobe", Icon: IconGlobe, source: "Tabler" },
  { name: "IconDatabase", Icon: IconDatabase, source: "Tabler" },
  { name: "IconBolt", Icon: IconBolt, source: "Tabler" },
  { name: "IconSun", Icon: IconSun, source: "Tabler" },
  { name: "IconMoon", Icon: IconMoon, source: "Tabler" },
];

function IconsBrowserDemo() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const lucide = LUCIDE_ICONS.filter((entry) =>
    entry.name.toLowerCase().includes(needle),
  );
  const tabler = TABLER_ICONS.filter((entry) =>
    entry.name.toLowerCase().includes(needle),
  );
  const copy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
    } catch {
      // clipboard unavailable; still show the name as picked
    }
    setCopied(name);
    window.setTimeout(
      () => setCopied((value) => (value === name ? null : value)),
      1500,
    );
  };
  const renderGrid = (entries: IconEntry[]) => (
    <div
      className="d-grid gap-2"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))" }}
    >
      {entries.map(({ name, Icon }) => (
        <button
          key={name}
          type="button"
          className="btn btn-light d-flex flex-column align-items-center gap-1 py-3"
          onClick={() => copy(name)}
          title={`Copy ${name}`}
        >
          <Icon size={22} />
          <span className="small text-truncate w-100">
            {copied === name ? "Copied!" : name}
          </span>
        </button>
      ))}
    </div>
  );
  return (
    <div>
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Search icons by name…"
      />
      <p className="text-muted small mt-2">
        Click an icon to copy its name. {lucide.length + tabler.length} of{" "}
        {LUCIDE_ICONS.length + TABLER_ICONS.length} shown.
      </p>
      <h6 className="mt-3">Lucide ({lucide.length})</h6>
      {lucide.length > 0 ? (
        renderGrid(lucide)
      ) : (
        <p className="text-muted small">No Lucide icons match.</p>
      )}
      <h6 className="mt-4">Tabler Icons ({tabler.length})</h6>
      {tabler.length > 0 ? (
        renderGrid(tabler)
      ) : (
        <p className="text-muted small">No Tabler icons match.</p>
      )}
    </div>
  );
}

function MapDemo() {
  return <MapView />;
}

const PLAN_OPTIONS = [
  { value: "basic", label: "Basic", description: "For individuals getting started." },
  { value: "pro", label: "Pro", description: "For teams that need roles and audit logs." },
  { value: "scale", label: "Scale", description: "For organisations with many workspaces." },
];

function SelectionCardsDemo() {
  const [plan, setPlan] = useState("pro");
  const [addons, setAddons] = useState<string[]>(["audit"]);
  return (
    <div className="d-flex flex-column gap-4">
      <SelectionCards label="Pick a plan" options={PLAN_OPTIONS} mode="radio" value={plan} onChange={setPlan} />
      <SelectionCards
        label="Add-ons"
        options={[
          { value: "audit", label: "Audit log", description: "Every change recorded." },
          { value: "sso", label: "SSO", description: "Sign in with your identity provider." },
        ]}
        mode="checkbox"
        value={addons}
        onChange={setAddons}
      />
    </div>
  );
}

function TransferListDemo() {
  const [chosen, setChosen] = useState<string[]>(["Reports"]);
  return (
    <TransferList
      left={["Dashboard", "Users", "Products", "Email", "Files", "Settings"]}
      right={chosen}
      onChange={setChosen}
    />
  );
}

function GaugeDemo() {
  return (
    <div className="d-flex flex-wrap gap-4 align-items-start">
      <Gauge value={72} label="Storage used" tone="primary" />
      <Gauge value={94} label="Uptime" tone="success" />
      <Gauge value={38} label="Tickets closed" tone="warning" />
    </div>
  );
}

function CountUpDemo() {
  return (
    <div className="d-flex flex-wrap gap-4">
      <div>
        <div className="h4 mb-0">
          <CountUp value={1284} />
        </div>
        <div className="text-muted small">Registered users</div>
      </div>
      <div>
        <div className="h4 mb-0">
          <CountUp value={48230} prefix="$" />
        </div>
        <div className="text-muted small">Revenue this year</div>
      </div>
      <div>
        <div className="h4 mb-0">
          <CountUp value={99} suffix="%" />
        </div>
        <div className="text-muted small">Uptime</div>
      </div>
    </div>
  );
}

function SparklineDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <div>
        <div className="small text-muted">Signups — last 7 days</div>
        <Sparkline data={[12, 19, 14, 22, 18, 27, 24]} />
      </div>
      <div>
        <div className="small text-muted">Orders — last 7 days</div>
        <Sparkline data={[8, 11, 9, 15, 13, 18, 16]} tone="#16A34A" />
      </div>
      <div>
        <div className="small text-muted">Errors — last 7 days</div>
        <Sparkline data={[4, 3, 5, 2, 3, 1, 2]} tone="#DC2626" />
      </div>
    </div>
  );
}

function RadarChartDemo() {
  return (
    <ChartCard
      title="Team skills"
      kind="radar"
      categories={["Frontend", "Backend", "Data", "Design", "Ops", "Support"]}
      series={[{ name: "Current", data: [82, 74, 68, 79, 71, 85] }]}
    />
  );
}

function HeatmapChartDemo() {
  return (
    <ChartCard
      title="Signups by weekday"
      kind="heatmap"
      series={[
        { name: "Week 1", data: [{ x: "Mon", y: 12 }, { x: "Tue", y: 19 }, { x: "Wed", y: 14 }, { x: "Thu", y: 22 }, { x: "Fri", y: 18 }] },
        { name: "Week 2", data: [{ x: "Mon", y: 16 }, { x: "Tue", y: 21 }, { x: "Wed", y: 17 }, { x: "Thu", y: 25 }, { x: "Fri", y: 20 }] },
      ]}
    />
  );
}

function HoverCardDemo() {
  return (
    <div className="mb-0">
      Hover or tap{" "}
      <HoverCard
        trigger={
          <span className="text-primary fw-semibold" role="button" tabIndex={0}>
            Ada Lovelace
          </span>
        }
      >
        <div className="fw-semibold">Ada Lovelace</div>
        <div className="text-muted small">Admin · ada@example.com</div>
        <div className="text-muted small">Joined 15 Jan 2026 · 214 actions</div>
      </HoverCard>{" "}
      to see her profile card.
    </div>
  );
}

function ContextMenuDemo() {
  const pushToast = useUiStore((state) => state.pushToast);
  return (
    <ContextMenu
      items={[
        { label: "Open", onClick: () => pushToast({ title: "Open clicked", variant: "info" }) },
        { label: "Rename", onClick: () => pushToast({ title: "Rename clicked", variant: "info" }) },
        { label: "Delete", danger: true, onClick: () => pushToast({ title: "Delete clicked", variant: "danger" }) },
      ]}
    >
      <div className="border rounded p-4 text-center text-muted">
        Right-click anywhere in this box for the context menu.
      </div>
    </ContextMenu>
  );
}

const LIGHTBOX_IMAGES = [
  { src: "/sugarcane-field.jpg", alt: "Sugarcane field" },
  { src: "/auth-panel.svg", alt: "Auth panel illustration" },
  { src: "/emblem.svg", alt: "Emblem" },
];

function LightboxDemo() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <div className="d-flex flex-wrap gap-2">
      {LIGHTBOX_IMAGES.map((image, i) => (
        <button key={image.src} type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setIndex(i)}>
          View {image.alt}
        </button>
      ))}
      {index !== null && (
        <Lightbox images={LIGHTBOX_IMAGES} index={index} onClose={() => setIndex(null)} onIndex={setIndex} />
      )}
    </div>
  );
}

function SplitPaneDemo() {
  return (
    <div style={{ height: 180 }}>
      <SplitPane
        left={<div className="p-3 small">Left pane — drag the divider to resize. Lists, filters and navigation usually live here.</div>}
        right={<div className="p-3 small">Right pane — the detail view expands as the divider moves.</div>}
      />
    </div>
  );
}

function CarouselDemo() {
  return (
    <Carousel
      slides={[
        <div key="1" className="bg-primary text-white rounded p-4 text-center">
          <div className="fw-bold">Welcome to the starter</div>
          <div className="small opacity-75">Slide 1 of 3 — every block is a real component.</div>
        </div>,
        <div key="2" className="bg-success text-white rounded p-4 text-center">
          <div className="fw-bold">Tables, charts and forms</div>
          <div className="small opacity-75">Slide 2 of 3 — all wired to the same mock API.</div>
        </div>,
        <div key="3" className="bg-dark text-white rounded p-4 text-center">
          <div className="fw-bold">Light and dark, 360 to 4K</div>
          <div className="small opacity-75">Slide 3 of 3 — responsive by default.</div>
        </div>,
      ]}
    />
  );
}

function TickerDemo() {
  return (
    <div className="border rounded py-2">
      <Ticker items={["Order #4821 shipped", "New user: Cara Manager", "Backup finished", "Release v1.1 notes published"]} />
    </div>
  );
}

function CommentDemo() {
  return (
    <Comment
      author="Nisha Verma"
      time="2h ago"
      body="The Q3 hiring plan looks good — two roles approved, one held for next quarter."
      actions={<button type="button" className="btn btn-link btn-sm p-0">Reply</button>}
      replies={
        <Comment author="Ava Admin" time="1h ago" body="Agreed — I'll update the plan and notify the hiring panel." />
      }
    />
  );
}

function NumberPasswordDemo() {
  const [quantity, setQuantity] = useState(3);
  const [password, setPassword] = useState("starter-2026");
  return (
    <div className="d-flex flex-column gap-3">
      <NumberInput label="Quantity" value={quantity} onChange={setQuantity} min={0} max={10} />
      <PasswordInput label="Password" value={password} onChange={setPassword} />
    </div>
  );
}

function CalloutKbdDemo() {
  return (
    <div className="d-flex flex-column gap-3">
      <Callout tone="info" title="Heads up">
        Exports run on the server — you can close this page while a report generates.
      </Callout>
      <Callout tone="warning" title="Low stock">
        Three products are below their reorder level.
      </Callout>
      <p className="mb-0 small text-muted">
        Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to open the command palette, or <Kbd>?</Kbd> for all shortcuts.
      </p>
    </div>
  );
}

function ScrollAreaDemo() {
  return (
    <ScrollArea height={140}>
      <div className="d-flex flex-column gap-2">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="border rounded px-3 py-2 small">
            Row {i + 1} — the scroll area keeps its own thin scrollbar inside the card.
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

export const DEMOS: Demo[] = [
  {
    id: "buttons",
    title: "Buttons",
    category: "buttons",
    description: "Variants, loading and disabled states.",
    code: `<Button>Primary</Button>\n<Button variant="secondary">Secondary</Button>\n<Button variant="success">Success</Button>\n<Button variant="danger">Danger</Button>\n<Button variant="outline-primary">Outline</Button>\n<Button variant="link">Link</Button>\n<Button loading>Loading</Button>\n// Icons go through the icon prop — pass the component, not an element:\n<Button icon={Save}>Save</Button>\n<Button variant="outline-primary" icon={Download} iconPosition="end">Export</Button>`,
    Component: ButtonsDemo,
  },
  {
    id: "button-sizes",
    title: "Button sizes & icons",
    category: "buttons",
    description: "Small, default and large buttons with leading icons.",
    code: `<Button size="sm" icon={Plus}>Small</Button>\n<Button icon={Plus}>Default</Button>\n<Button size="lg" icon={Plus}>Large</Button>\n<Button variant="outline-primary" icon={Download} iconPosition="end">Export</Button>\n// Icon sizes follow the button size (sm 16 · md 18 · lg 20);\n// pass iconSize to override: <Button icon={Save} iconSize="lg">Big icon</Button>`,
    Component: ButtonSizesDemo,
  },
  {
    id: "action-buttons",
    title: "Action buttons",
    category: "buttons",
    description:
      "Pre-designed semantic actions — one variant per use case, each with its icon. Click one to see its toast.",
    code: `<Button variant="approve" icon={Check} onClick={approveRequest}>Approve</Button>\n<Button variant="reject" icon={X} onClick={rejectRequest}>Reject</Button>\n<Button variant="deny" icon={Ban}>Deny access</Button>\n<Button variant="info" icon={Info}>More info</Button>\n<Button variant="warn" icon={TriangleAlert}>Needs review</Button>\n<Button variant="save" icon={Save}>Save changes</Button>\n<Button variant="cancel">Cancel</Button>\n<Button variant="delete" icon={Trash2}>Delete</Button>\n<Button variant="publish" icon={Send}>Publish</Button>\n<Button variant="archive" icon={Archive}>Archive</Button>\n<Button variant="export" icon={Download} iconPosition="end">Export CSV</Button>`,
    Component: ActionButtonsDemo,
    wide: true,
  },
  {
    id: "badges",
    title: "Badges",
    category: "buttons",
    description: "Tone badges and pill badges for status labels.",
    code: `<Badge>Primary</Badge>\n<Badge>Active</Badge>\n<Badge>Pending</Badge>\n<Badge tone="danger">Failed</Badge>\n<span className="badge text-bg-primary rounded-pill">Pill badge</span>`,
    Component: BadgesDemo,
  },
  {
    id: "pills",
    title: "Pills",
    category: "buttons",
    description: "Soft, outline and solid pills with dots, counts and removable tags.",
    code: `<Pill tone="success">Paid</Pill>\n<Pill tone="success" variant="outline" dot>Online</Pill>\n<Pill tone="primary" variant="solid">New</Pill>\n<Pill tone="warning" variant="solid" count={3}>Inbox</Pill>\n<Pill tone="secondary" onRemove={() => setTags(tags.filter((t) => t !== tag))}>Design</Pill>`,
    Component: PillsDemo,
  },
  {
    id: "copy-button",
    title: "Copy to clipboard",
    category: "buttons",
    description: "Copies text and flips to a Copied check state.",
    code: `<CopyButton text="sk_live_9f2a41c07ac1" label="Copy API key" />`,
    Component: CopyButtonDemo,
  },
  {
    id: "stat-cards",
    title: "Stat cards",
    category: "buttons",
    description: "KPI cards with an icon, value and change note.",
    code: `<StatCard title="Users" value="1,284" change="+12% vs last month" icon={Users} />\n<StatCard title="Revenue" value="$48,230" change="+8% vs last month" icon={BarChart3} />`,
    Component: StatCardsDemo,
    wide: true,
  },
  {
    id: "stat-card-trends",
    title: "Stat cards with trends",
    category: "buttons",
    description: "StatCard with an up/down trend chip.",
    code: `<StatCard title="Revenue" value="$48,230" change="Last 6 months" icon={BarChart3} trend={{ direction: "up", value: "+12.4%" }} />`,
    Component: StatCardTrendsDemo,
    wide: true,
  },
  {
    id: "basic-inputs",
    title: "Text inputs & select",
    category: "forms",
    description: "TextInput, TextareaField, SelectField and SearchInput.",
    code: `<TextInput label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Type a name…" />\n<TextareaField label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />\n<SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value)} options={[{ value: 'admin', label: 'Admin' }]} />`,
    Component: BasicInputsDemo,
  },
  {
    id: "validation-form",
    title: "RHF + Zod validation",
    category: "forms",
    description:
      "Live inline errors from a Zod schema; submit only succeeds when valid.",
    code: `const schema = z.object({\n  name: z.string().min(2, 'Name needs at least 2 characters.'),\n  email: z.string().email('Enter a valid email address.'),\n  role: z.string().min(1, 'Pick a role.'),\n})\nconst { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })\n<TextInput label="Name" error={errors.name?.message} required {...register('name')} />`,
    Component: ValidationFormDemo,
    wide: true,
  },
  {
    id: "checks-radios",
    title: "Checkbox, radio & switch",
    category: "forms",
    description:
      "RadioGroupField, SwitchField and CheckboxField with live state.",
    code: `<RadioGroupField label="Plan" name="demo-plan" value={plan} onChange={setPlan} options={[{ value: 'pro', label: 'Pro — $29/mo' }]} />\n<SwitchField label="Email notifications" checked={notify} onChange={setNotify} />\n<CheckboxField id="demo-terms" label="I accept the terms" checked={terms} onChange={(e) => setTerms(e.target.checked)} />`,
    Component: ChecksRadiosDemo,
  },
  {
    id: "date-pickers",
    title: "Date pickers",
    category: "forms",
    description:
      "Single, multi-date, range, month, year, date-time and time pickers.",
    code: `<DatePicker label="Single date" variant="date" value={date} onChange={setDate} />\n<DatePicker label="Month" variant="month" value={month} onChange={setMonth} />\n<DatePicker label="Year" variant="year" value={year} onChange={setYear} />\n<DatePicker label="Date & time" variant="datetime" value={datetime} onChange={setDatetime} />\n<DatePicker label="Time" variant="time" value={time} onChange={setTime} />\n<DatePicker label="Date range" variant="range" value={range} onChange={setRange} />\n<MultiDatePicker label="Multiple dates" value={multi} onChange={setMulti} />`,
    Component: DatePickersDemo,
    wide: true,
  },
  {
    id: "flatpickr",
    title: "Flatpickr pickers",
    category: "forms",
    description: "Flatpickr calendar in single, range and time modes.",
    code: `<FlatpickrField label="Flatpickr date" mode="single" value={single} onChange={setSingle} />\n<FlatpickrField label="Flatpickr range" mode="range" value={range} onChange={setRange} />\n<FlatpickrField label="Flatpickr time" mode="time" value={time} onChange={setTime} />`,
    Component: FlatpickrDemo,
    wide: true,
  },
  {
    id: "masked-inputs",
    title: "Masked inputs",
    category: "forms",
    description: "Phone, date, currency and card masks applied as you type.",
    code: `<MaskedInput label="Phone" kind="phone" value={phone} onChange={setPhone} />\n<MaskedInput label="Date" kind="date" value={date} onChange={setDate} />\n<MaskedInput label="Currency" kind="currency" value={currency} onChange={setCurrency} />\n<MaskedInput label="Card number" kind="card" value={card} onChange={setCard} />`,
    Component: MaskedInputsDemo,
  },
  {
    id: "multi-select",
    title: "Multi-select tags",
    category: "forms",
    description:
      "Pick from suggestions or type a new tag and press Enter to create it.",
    code: `<MultiSelect label="Tags" options={['react', 'typescript', 'bootstrap']} value={tags} onChange={setTags} />`,
    Component: MultiSelectDemo,
  },
  {
    id: "tags-select",
    title: "TagsSelect — chips with create-new",
    category: "forms",
    description:
      "Chips, create-new-tag, remove, max tags, RHF-friendly. Used in the Product form.",
    code: `<TagsSelect label="Tags" value={tags} onChange={setTags} max={8} />`,
    Component: TagsSelectDemo,
  },
  {
    id: "searchable-select",
    title: "SearchableSelect / Combobox",
    category: "forms",
    description:
      "Dropdown with search, keyboard navigation, grouped options, clear, empty state. Used in the Product form category picker.",
    code: `<SearchableSelect label="Role" value={value} options={[{ value: 'admin', label: 'Admin', group: 'Roles' }]} onChange={setValue} />`,
    Component: SearchableSelectDemo,
  },
  {
    id: "otp-input",
    title: "OTP input",
    category: "forms",
    description:
      "One box per digit, auto-advance, backspace goes back, paste fills all boxes. Used on the Verify OTP and 2FA pages.",
    code: `<OtpInput label="One-time code" value={code} onChange={setCode} />`,
    Component: OtpInputDemo,
  },
  {
    id: "extra-inputs",
    title: "Date range, slider, rating, colour & more",
    category: "forms",
    description:
      "DateRangePresets, RangeSlider, RatingInput, ColorPicker, CheckboxGroup, SegmentedControl and a password-strength meter.",
    code: `<DateRangePresets value={range} onChange={setRange} />\n<RangeSlider label="Budget" value={budget} min={0} max={100} onChange={setBudget} />\n<RatingInput label="Rating" value={rating} onChange={setRating} />\n<ColorPicker label="Brand colour" value={color} onChange={setColor} />\n<PasswordStrength password={password} confirmPassword={confirmPassword} />`,
    Component: ExtraInputsDemo,
  },
  {
    id: "data-table",
    title: "DataTable — sort, search, bulk actions, column control",
    category: "tables",
    description:
      "TanStack Table with sortable headers, search, pagination, row selection with a bulk bar, a column chooser and a density toggle (prefs persist in this browser).",
    code: `const prefs = useColumnPrefs("components-data-table")\nconst table = useReactTable({ data: pageRows, columns, state: { sorting, rowSelection, columnVisibility: prefs.visibility }, onSortingChange: setSorting, onRowSelectionChange: setRowSelection, onColumnVisibilityChange: prefs.onColumnVisibilityChange, getRowId: (row) => row.email, getCoreRowModel: getCoreRowModel() })\n<ColumnChooser table={table} prefs={prefs} />\n<DensityToggle prefs={prefs} />\n<BulkBar count={selectedCount} onClear={() => setRowSelection({})}>\n  <Button size="sm" variant="export" icon={Download}>Export</Button>\n  <Button size="sm" variant="delete" icon={Trash2}>Delete</Button>\n</BulkBar>\n<DataTable table={table} density={prefs.density} emptyTitle="No matching rows" />\n<Pagination meta={{ total, page, pageSize, totalPages }} onPage={setPage} />`,
    Component: DataTableDemo,
    wide: true,
  },
  {
    id: "virtual-list",
    title: "Virtual list",
    category: "tables",
    description:
      "1,000 rows rendered with TanStack Virtual — only the visible rows are in the DOM.",
    code: `<VirtualList items={items} height={320} renderItem={(item) => <span>{item.name}</span>} />`,
    Component: VirtualListDemo,
  },
  {
    id: "infinite-list",
    title: "Infinite list",
    category: "tables",
    description: "Loads the next batch when the sentinel scrolls into view.",
    code: `<InfiniteList items={items} hasMore={items.length < total} isLoading={loading} onLoadMore={loadMore} renderItem={(item) => <span>{item}</span>} />`,
    Component: InfiniteListDemo,
  },
  {
    id: "export-menu",
    title: "Export menu",
    category: "tables",
    description: "CSV, XLSX, PDF and print exports of the demo rows.",
    code: `<ExportMenu rows={() => TABLE_ROWS.map((row) => ({ Name: row.name, Email: row.email, Orders: row.orders }))} filename="components-demo-rows" />`,
    Component: ExportMenuDemo,
  },
  {
    id: "sticky-table",
    title: "Sticky table — header, columns, pagination",
    category: "tables",
    description:
      "12 columns, 60 rows. Sticky header, sticky Name left + Actions right by default, Email sticky left and Status sticky right in code, sticky pagination, column chooser with sticky toggles.",
    code: `// Defaults: Name sticks left, Actions sticks right. Anything else is the developer's choice in code:\ncolumns.accessor('email', { header: 'Email', meta: { sticky: 'left', width: 240 } })\ncolumns.accessor('status', { header: 'Status', meta: { sticky: 'right', width: 110 } })\n// The column chooser reads/writes the same sticky state (useColumnPrefs) and persists it per table.\n<DataTable table={table} stickyOverride={prefs.stickyOverride} toolbar={<ColumnChooser table={table} prefs={prefs} />} footer={<Pagination meta={meta} onPage={setPage} />} />`,
    Component: StickyTableDemo,
    wide: true,
  },
  {
    id: "modal-sizes",
    title: "Modal sizes",
    category: "feedback",
    description: "Small, medium, large, extra-large and fullscreen modals.",
    code: `<Modal open={size !== null} size={size ?? 'md'} title="Example modal" onClose={() => setSize(null)} footer={<Button onClick={() => setSize(null)}>Done</Button>}>\n  <p>Modal body content.</p>\n</Modal>`,
    Component: ModalSizesDemo,
  },
  {
    id: "modal-form",
    title: "Modal with form (RHF + Zod)",
    category: "feedback",
    description:
      "A validated invite form inside a modal — errors stay in the modal, success toasts and closes.",
    code: `const schema = z.object({ name: z.string().min(2), email: z.string().email() })\nconst { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })\n<Modal open={open} title="Invite user" onClose={() => setOpen(false)} footer={<Button type="submit" form="invite-form">Send invite</Button>}>\n  <form id="invite-form" onSubmit={handleSubmit(onSubmit)} noValidate>\n    <Field label="Name" error={errors.name?.message} required>\n      <input className="form-control" {...register('name')} />\n    </Field>\n  </form>\n</Modal>`,
    Component: ModalFormDemo,
  },
  {
    id: "confirm-modal",
    title: "Confirm modal",
    category: "feedback",
    description:
      "Destructive-action confirmation with a loading confirm button.",
    code: `<ConfirmModal open={open} title="Delete item?" message="This permanently deletes the item." confirmLabel="Delete" loading={confirming} onClose={() => setOpen(false)} onConfirm={handleConfirm} />`,
    Component: ConfirmModalDemo,
  },
  {
    id: "drawer",
    title: "Drawer",
    category: "feedback",
    description: "Off-canvas drawer from the left or right edge.",
    code: `<Drawer open={side !== null} side={side ?? 'end'} title="Drawer details" onClose={() => setSide(null)}>\n  <p>Drawer content.</p>\n</Drawer>`,
    Component: DrawerDemo,
  },
  {
    id: "delete-confirm",
    title: "Delete confirm dialog",
    category: "feedback",
    description: "ConfirmModal wrapped as a delete dialog.",
    code: `<DeleteConfirmDialog open={open} title="Remove user?" message="Ada Lovelace will lose access immediately." onClose={() => setOpen(false)} onConfirm={handleConfirm} />`,
    Component: DeleteConfirmDemo,
  },
  {
    id: "alerts",
    title: "Alerts",
    category: "feedback",
    description: "Success, info, warning and dismissible danger alerts.",
    code: `<Alert tone="success" title="Saved">Your changes were saved successfully.</Alert>\n<Alert tone="info">Heads up — exports run in the background.</Alert>\n<Alert tone="warning" title="Low stock">Three products are below their reorder level.</Alert>\n<Alert tone="danger" dismissible>The last sync failed.</Alert>`,
    Component: AlertsDemo,
  },
  {
    id: "toasts",
    title: "Toasts",
    category: "feedback",
    description: "Push success, error and info toasts from the UI store.",
    code: `const pushToast = useUiStore((state) => state.pushToast)\npushToast({ title: 'Saved', message: 'Your changes were saved.', variant: 'success' })`,
    Component: ToastsDemo,
  },
  {
    id: "tooltip-popover",
    title: "Tooltip & popover",
    category: "feedback",
    description: "Hover tooltip and click popover.",
    code: `<Tooltip label="Deletes the selected row"><Button variant="outline-danger">Delete</Button></Tooltip>\n<Popover title="About this page" content="Every demo is a live component."><Button>About</Button></Popover>`,
    Component: TooltipPopoverDemo,
  },
  {
    id: "dropdown",
    title: "Dropdown",
    category: "navigation",
    description: "Action menu with a danger item; closes on outside click.",
    code: `<Dropdown label="Actions" items={[{ label: 'Edit', onClick: edit }, { label: 'Delete', danger: true, onClick: remove }]} />`,
    Component: DropdownDemo,
  },
  {
    id: "breadcrumbs",
    title: "Breadcrumbs",
    category: "navigation",
    description: "Two- and three-level breadcrumb trails.",
    code: `<Breadcrumbs items={[{ label: 'Home', url: '/dashboard' }, { label: 'Users', url: '/users' }, { label: 'Ada Lovelace' }]} />`,
    Component: BreadcrumbsDemo,
  },
  {
    id: "tabs",
    title: "Tabs",
    category: "navigation",
    description: "Tabbed content panels.",
    code: `<Tabs tabs={[{ id: 'overview', label: 'Overview', content: <p>Overview content.</p> }, { id: 'settings', label: 'Settings', content: <p>Settings content.</p> }]} />`,
    Component: TabsDemo,
  },
  {
    id: "tabs-variants",
    title: "Tabs variants",
    category: "navigation",
    description: "Pills and underline tab styles alongside the default tabs.",
    code: `<Tabs variant="pills" tabs={tabs} />\n<Tabs variant="underline" tabs={tabs} />`,
    Component: TabsVariantsDemo,
  },
  {
    id: "accordion",
    title: "Accordion",
    category: "navigation",
    description: "Collapsible FAQ-style sections, one open at a time.",
    code: `<Accordion items={[{ id: 'a1', title: 'How do exports work?', content: 'Pick a format from the Export menu.' }]} />`,
    Component: AccordionDemo,
  },
  {
    id: "pagination",
    title: "Pagination",
    category: "navigation",
    description: "Standalone pagination control with a showing-x-of-y label.",
    code: `<Pagination meta={{ total: 47, page, pageSize: 10, totalPages: 5 }} onPage={setPage} />`,
    Component: PaginationDemo,
  },
  {
    id: "stepper-variants",
    title: "Stepper variants",
    category: "navigation",
    description: "Numbered and vertical steppers with a progress line and clickable steps.",
    code: `<Stepper variant="numbered" steps={steps} current={step} onStep={setStep} />\n<Stepper variant="vertical" steps={steps} current={step} onStep={setStep} />`,
    Component: StepperVariantsDemo,
    wide: true,
  },
  {
    id: "chart-line",
    title: "Line chart",
    category: "charts",
    description: "ApexCharts line chart via ChartCard.",
    code: `<ChartCard title="Signups" kind="line" categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']} series={[{ name: 'Signups', data: [42, 58, 49, 71, 66, 88] }]} />`,
    Component: LineChartDemo,
  },
  {
    id: "chart-bar",
    title: "Bar chart",
    category: "charts",
    description: "ApexCharts bar chart via ChartCard.",
    code: `<ChartCard title="Orders by month" kind="bar" categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']} series={[{ name: 'Orders', data: [12, 19, 8, 15, 22, 17] }]} />`,
    Component: BarChartDemo,
  },
  {
    id: "chart-area",
    title: "Area chart",
    category: "charts",
    description: "ApexCharts area chart via ChartCard.",
    code: `<ChartCard title="Revenue" kind="area" categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']} series={[{ name: 'Revenue', data: [4200, 5100, 4800, 6300, 5900, 7400] }]} />`,
    Component: AreaChartDemo,
  },
  {
    id: "chart-donut",
    title: "Donut chart",
    category: "charts",
    description: "ApexCharts donut chart via ChartCard.",
    code: `<ChartCard title="Sales by category" kind="donut" categories={['Hardware', 'Accessories', 'Software']} series={[44, 36, 20]} />`,
    Component: DonutChartDemo,
  },
  {
    id: "chart-pie",
    title: "Pie chart",
    category: "charts",
    description: "ApexCharts pie chart via ChartCard.",
    code: `<ChartCard title="Traffic sources" kind="pie" categories={['Search', 'Direct', 'Referral', 'Social']} series={[52, 24, 14, 10]} />`,
    Component: PieChartDemo,
  },
  {
    id: "avatars",
    title: "Avatars",
    category: "display",
    description: "Initial avatars in brand colours and sizes.",
    code: `<Avatar name="Ada Lovelace" size={48} />\n<Avatar name="Alan Turing" color={SEMANTIC_COLORS.success} size={48} />\n<Avatar name="Grace Hopper" color={SEMANTIC_COLORS.danger} size={48} />`,
    Component: AvatarBadgeDemo,
  },
  {
    id: "avatar-group",
    title: "Avatar group",
    category: "display",
    description: "Stacked avatars with a +N overflow count.",
    code: `<AvatarGroup people={[{ name: "Ada Lovelace" }, { name: "Alan Turing" }, { name: "Grace Hopper" }]} />\n<AvatarGroup max={3} people={people} />`,
    Component: AvatarGroupDemo,
  },
  {
    id: "progress",
    title: "Progress bars",
    category: "display",
    description: "Labelled progress bars in several tones.",
    code: `<Progress value={72} label="Onboarding" />\n<Progress value={45} label="Storage used" />`,
    Component: ProgressDemo,
  },
  {
    id: "progress-loading",
    title: "Progress & loading states",
    category: "display",
    description: "Shared ProgressBar (determinate + indeterminate) and table/card/chart skeletons.",
    code: `<ProgressBar value={72} label="Onboarding" showPercent />\n<ProgressBar indeterminate label="Syncing data…" />\n<TableSkeleton rows={4} columns={4} />\n<CardSkeleton />\n<ChartSkeleton height={120} />`,
    Component: ProgressLoadingDemo,
    wide: true,
  },
  {
    id: "spinner-skeleton",
    title: "Spinner & skeleton",
    category: "display",
    description:
      "Inline spinner, page loading state and placeholder skeletons.",
    code: `<Spinner label="Loading…" />\n<Loading label="Loading page…" />\n<Skeleton height={20} />\n<Skeleton height={14} className="w-75" />`,
    Component: SpinnerSkeletonDemo,
  },
  {
    id: "states",
    title: "Empty & error states",
    category: "display",
    description: "EmptyState with an action and ErrorState with retry.",
    code: `<EmptyState title="No products yet" message="Add your first product to get started." action={<Button>Add product</Button>} />\n<ErrorState message="Could not load the list." onRetry={retry} />`,
    Component: StatesDemo,
  },
  {
    id: "empty-states",
    title: "Empty state variants",
    category: "display",
    description: "EmptyState for no data, no search results and no access.",
    code: `<EmptyState icon={Package} title="No orders yet" message="Orders you place will show up here." action={<Button size="sm">Place an order</Button>} />`,
    Component: EmptyStatesDemo,
  },
  {
    id: "timeline",
    title: "Timeline",
    category: "display",
    description: "Chronological event list with tone dots.",
    code: `<Timeline items={[{ id: 't1', title: 'Account created', description: 'Ada joined the workspace.', at: '10 Jun 2026, 09:12', tone: 'primary' }]} />`,
    Component: TimelineDemo,
  },
  {
    id: "activity-timeline",
    title: "Activity timeline",
    category: "display",
    description:
      "Live audit feed — actor, action, timestamp, icon per action type, filterable. New items animate in at the top.",
    code: `<ActivityTimeline items={readAudit()} limit={8} />`,
    Component: ActivityTimelineDemo,
  },
  {
    id: "timeline-tracking",
    title: "Order tracking timeline",
    category: "display",
    description: "Timeline with icons and done / current / upcoming step states.",
    code: `<Timeline items={[{ id: 'o1', title: 'Order placed', description: 'Order #4821 confirmed.', at: '10 Jun 2026, 09:12', icon: ShoppingCart, status: 'done' }, { id: 'o3', title: 'Shipped', description: 'Handed to the courier.', at: '11 Jun 2026, 08:05', icon: Truck, status: 'current' }]} />`,
    Component: TimelineTrackingDemo,
  },
  {
    id: "file-icons",
    title: "File icons",
    category: "display",
    description: "Kind-coloured file icons for every supported file type.",
    code: `<FileIcon kind="pdf" />\n<FileIcon kind="excel" />\n<FileIcon kind="image" />\n<FileIcon kind="zip" />`,
    Component: FileIconsDemo,
  },
  {
    id: "tree-view",
    title: "Tree view",
    category: "display",
    description: "Expandable file tree with icons and selection.",
    code: `<TreeView defaultExpanded={["src", "components"]} onSelect={(node) => setSelected(node.label)} nodes={[{ id: "src", label: "src", children: [{ id: "app", label: "App.tsx" }] }]} />`,
    Component: TreeViewDemo,
  },
  {
    id: "countdown",
    title: "Countdown timer",
    category: "display",
    description: "Days / hours / minutes / seconds to a target date.",
    code: `<Countdown to={Date.now() + 3 * 86_400_000 + 5 * 3_600_000 + 42 * 60_000} label="Sale ends in" />`,
    Component: CountdownDemo,
  },
  {
    id: "rating-display",
    title: "Rating display",
    category: "display",
    description: "Read-only star rating; use RatingInput for editable ratings.",
    code: `<RatingDisplay value={4.5} />`,
    Component: RatingDisplayDemo,
  },
  {
    id: "command-palette",
    title: "Command palette",
    category: "advanced",
    description: "Keyboard-first navigation, theme switch and sign-out.",
    code: `<Button variant="outline-secondary" onClick={() => setOpen(true)}>Open command palette</Button>\n<CommandPalette open={open} onClose={() => setOpen(false)} />`,
    Component: CommandPaletteDemo,
  },
  {
    id: "kanban",
    title: "Kanban board",
    category: "advanced",
    description: "Drag cards between columns; add a card to To do.",
    code: `<KanbanBoard />`,
    Component: KanbanDemo,
    wide: true,
  },
  {
    id: "sortable-list",
    title: "Sortable list",
    category: "advanced",
    description: "Drag rows to reorder; the current order is shown below.",
    code: `<SortableList initial={['Design login page', 'Write API docs']} onChange={setOrder} />`,
    Component: SortableListDemo,
  },
  {
    id: "calendar",
    title: "Calendar",
    category: "advanced",
    description: "Month calendar with events; click a day to see its events.",
    code: `<Calendar />`,
    Component: CalendarDemo,
    wide: true,
  },
  {
    id: "full-calendar",
    title: "FullCalendar",
    category: "advanced",
    description: "FullCalendar month/week/day views with date-click reporting.",
    code: `<FullCalendarView onDateClick={setClicked} />`,
    Component: FullCalendarDemo,
    wide: true,
  },
  {
    id: "map",
    title: "Map (Leaflet + OpenStreetMap)",
    category: "advanced",
    description:
      "Leaflet map with markers; tiles from OpenStreetMap, no API key.",
    code: `<MapView />\n// or with your own markers:\n<MapView markers={[{ lat: 28.6139, lng: 77.209, label: 'New Delhi' }]} center={[22.5, 79.5]} zoom={5} />`,
    Component: MapDemo,
    wide: true,
  },
  {
    id: "chat",
    title: "Chat thread",
    category: "advanced",
    description: "Message thread with a simulated reply after sending.",
    code: `<ChatThread />`,
    Component: ChatDemo,
    wide: true,
  },
  {
    id: "rich-text",
    title: "Rich text editor",
    category: "advanced",
    description: "Tiptap editor with bold, italic, lists and links.",
    code: `<RichTextEditor value={value} onChange={setValue} />`,
    Component: RichTextDemo,
    wide: true,
  },
  {
    id: "file-uploader",
    title: "File uploader",
    category: "advanced",
    description:
      "Drag-and-drop or browse; images get previews, oversize files are rejected.",
    code: `<FileUploader onFiles={(next) => setFiles(next)} />`,
    Component: FileUploaderDemo,
  },
  {
    id: "image-cropper",
    title: "Image cropper",
    category: "advanced",
    description:
      "Upload an image (or use the sample), adjust zoom and position, crop to 256×256.",
    code: `<FileUploader accept="image/*" multiple={false} onFiles={(next) => setFiles(next)} />\n<ImageCropper src={src} onCrop={setCropped} />`,
    Component: ImageCropperDemo,
    wide: true,
  },
  {
    id: "filter-sheet",
    title: "Filter sheet",
    category: "advanced",
    description: "Off-canvas filters with active filter chips and clear-all.",
    code: `<FilterButton activeCount={filters.length} onClick={() => setOpen(true)} />\n<FilterChips filters={filters} onRemove={remove} onClearAll={clearAll} />\n<FilterSheet open={open} title="Filters" activeCount={activeCount} onClose={close} onApply={apply} onClear={clear}>…</FilterSheet>`,
    Component: FilterSheetDemo,
  },
  {
    id: "notifications",
    title: "Notification centre",
    category: "advanced",
    description: "Bell with unread badge, mark-all-read and dismiss.",
    code: `<NotificationCentre />`,
    Component: NotificationCentreDemo,
  },
  {
    id: "reactions",
    title: "Emoji picker & reactions",
    category: "advanced",
    description:
      "ReactionBar, LikeDislike voting and a standalone EmojiPicker.",
    code: `<ReactionBar reactions={reactions} myId="me" onToggle={toggle} />\n<LikeDislike likes={likes} dislikes={dislikes} myVote={vote} onVote={setVote} />\n<EmojiPicker onPick={setPicked} onClose={() => setPickerOpen(false)} />`,
    Component: ReactionsDemo,
  },
  {
    id: "wizard",
    title: "Stepper wizard",
    category: "advanced",
    description:
      "Three steps, one RHF form, per-step Zod validation — you cannot advance with invalid fields.",
    code: `const schema = z.object({ name: z.string().min(2), email: z.string().email(), company: z.string().min(2), plan: z.string().min(1), agree: z.boolean().refine((v) => v) })\nconst next = async () => { if (await trigger(FIELDS[step])) setStep(step + 1) }\n<Stepper steps={STEPS} current={step} onStep={setStep} />\n<WizardShell title="Create a workspace" footer={<><Button>Back</Button><Button>Next</Button></>}><!— step fields —></WizardShell>`,
    Component: WizardDemo,
    wide: true,
  },
  {
    id: "motion",
    title: "Motion",
    category: "advanced",
    description:
      "PageTransition, staggered entrance and hover lift; reduced-motion is respected.",
    code: `<PageTransition>\n  <StaggerList>\n    <StaggerItem><HoverLift><div className="card shadow-sm px-4 py-3">Hover me — I lift</div></HoverLift></StaggerItem>\n  </StaggerList>\n</PageTransition>`,
    Component: MotionDemo,
  },
  {
    id: "block-dashboard",
    title: "Dashboard block",
    category: "blocks",
    description:
      "Stats block plus revenue and sales charts, composed from primitives.",
    code: `<DashboardHomeBlock />`,
    Component: DashboardBlockDemo,
    wide: true,
  },
  {
    id: "block-auth",
    title: "Auth block",
    category: "blocks",
    description: "Centred sign-in card used by the auth pages.",
    code: `<AuthBlock title="Sign in">\n  <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />\n  <Button type="submit" className="w-100">Sign in</Button>\n</AuthBlock>`,
    Component: AuthBlockDemo,
  },
  {
    id: "block-pricing",
    title: "Pricing block",
    category: "blocks",
    description: "Three-tier pricing with a featured plan.",
    code: `<PricingBlock onChoose={setChosen} />`,
    Component: PricingBlockDemo,
    wide: true,
  },
  {
    id: "block-user-card",
    title: "User card",
    category: "blocks",
    description: "Avatar, contact details, roles and status badge.",
    code: `<UserCard name="Ada Lovelace" email="ada@example.com" roles={['Admin']} status="active" />`,
    Component: UserCardDemo,
  },
  {
    id: "block-product-card",
    title: "Product card",
    category: "blocks",
    description: "Name, SKU, category, price and stock badge.",
    code: `<ProductCard name="Wireless Mouse" sku="SKU-1001" price={29.99} stock={14} category="Accessories" />`,
    Component: ProductCardDemo,
  },
  {
    id: "block-invoice",
    title: "Invoice block",
    category: "blocks",
    description: "Line items with a formatted total.",
    code: `<InvoiceBlock number="INV-2026-0142" date="2026-06-10" items={[{ label: 'Pro plan — June', amount: 29 }]} total={49} />`,
    Component: InvoiceBlockDemo,
  },
  {
    id: "block-profile",
    title: "Profile header block",
    category: "blocks",
    description: "Large avatar, identity and joined date.",
    code: `<ProfileHeaderBlock name="Ada Lovelace" email="ada@example.com" role="Admin" joined="2026-01-15" />`,
    Component: ProfileHeaderBlockDemo,
  },
  {
    id: "block-activity-feed",
    title: "Activity feed block",
    category: "blocks",
    description:
      "Card-wrapped activity timeline fed by the shared audit store — the same feed as the Dashboard.",
    code: `<ActivityFeedBlock limit={5} />`,
    Component: ActivityFeedBlockDemo,
  },
  {
    id: "icons-browser",
    title: "Icon browser",
    category: "icons",
    description:
      "Searchable grid of Lucide and Tabler icons — click any icon to copy its name.",
    code: `import { Search, Home, User } from 'lucide-react'\nimport { IconHome, IconUser } from '@tabler/icons-react'\n<Search size={22} />\n<IconHome size={22} />`,
    Component: IconsBrowserDemo,
    wide: true,
  },
  {
    id: "selection-cards",
    title: "Selection cards",
    category: "forms",
    description: "Radio and checkbox options as bordered cards with a clear selected state.",
    code: `<SelectionCards label="Pick a plan" options={options} mode="radio" value={plan} onChange={setPlan} />\n<SelectionCards label="Add-ons" options={addons} mode="checkbox" value={selected} onChange={setSelected} />`,
    Component: SelectionCardsDemo,
  },
  {
    id: "transfer-list",
    title: "Transfer list",
    category: "forms",
    description: "Move items between two lists, with search and select-all on each side.",
    code: `<TransferList left={available} right={chosen} onChange={setChosen} />`,
    Component: TransferListDemo,
  },
  {
    id: "number-password-inputs",
    title: "Number & password inputs",
    category: "forms",
    description: "Stepper input with min/max clamping and a password field with show/hide.",
    code: `<NumberInput label="Quantity" value={quantity} onChange={setQuantity} min={0} max={10} />\n<PasswordInput label="Password" value={password} onChange={setPassword} />`,
    Component: NumberPasswordDemo,
  },
  {
    id: "callout-kbd",
    title: "Callout & keyboard keys",
    category: "feedback",
    description: "Flat icon-led banners and keyboard-key chips for shortcut hints.",
    code: `<Callout tone="warning" title="Low stock">Three products are below their reorder level.</Callout>\nPress <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to open the command palette.`,
    Component: CalloutKbdDemo,
  },
  {
    id: "hover-card",
    title: "Hover card",
    category: "feedback",
    description: "Profile-style card revealed on hover, focus or tap.",
    code: `<HoverCard trigger={<span>Ada Lovelace</span>}>\n  <div>Ada Lovelace</div>\n  <div>Admin · ada@example.com</div>\n</HoverCard>`,
    Component: HoverCardDemo,
  },
  {
    id: "context-menu",
    title: "Context menu",
    category: "feedback",
    description: "Right-click menu that clamps to the viewport and closes on Esc.",
    code: `<ContextMenu items={[{ label: 'Open', onClick: open }, { label: 'Delete', danger: true, onClick: remove }]}>\n  <div>Right-click me</div>\n</ContextMenu>`,
    Component: ContextMenuDemo,
  },
  {
    id: "lightbox",
    title: "Lightbox",
    category: "feedback",
    description: "Full-screen image viewer with prev/next, arrow keys and Esc to close.",
    code: `<Lightbox images={images} index={index} onClose={close} onIndex={setIndex} />`,
    Component: LightboxDemo,
  },
  {
    id: "gauge",
    title: "Gauge",
    category: "charts",
    description: "Flat SVG arc gauge with a coloured value and reduced-motion support.",
    code: `<Gauge value={72} label="Storage used" tone="primary" />\n<Gauge value={94} label="Uptime" tone="success" />`,
    Component: GaugeDemo,
  },
  {
    id: "sparkline",
    title: "Sparklines",
    category: "charts",
    description: "Minimal axis-free trend lines for KPI cards and tables.",
    code: `<Sparkline data={[12, 19, 14, 22, 18, 27, 24]} />\n<Sparkline data={[8, 11, 9, 15, 13, 18, 16]} tone="#16A34A" />`,
    Component: SparklineDemo,
  },
  {
    id: "chart-radar",
    title: "Radar chart",
    category: "charts",
    description: "ApexCharts radar chart via ChartCard.",
    code: `<ChartCard title="Team skills" kind="radar" categories={['Frontend', 'Backend', 'Data']} series={[{ name: 'Current', data: [82, 74, 68] }]} />`,
    Component: RadarChartDemo,
  },
  {
    id: "chart-heatmap",
    title: "Heatmap chart",
    category: "charts",
    description: "ApexCharts heatmap chart via ChartCard.",
    code: `<ChartCard title="Signups by weekday" kind="heatmap" series={[{ name: 'Week 1', data: [{ x: 'Mon', y: 12 }] }]} />`,
    Component: HeatmapChartDemo,
  },
  {
    id: "count-up",
    title: "Count-up numbers",
    category: "display",
    description: "Animated numbers that count up on mount and stop for reduced motion.",
    code: `<CountUp value={1284} />\n<CountUp value={48230} prefix="$" />\n<CountUp value={99} suffix="%" />`,
    Component: CountUpDemo,
  },
  {
    id: "comment",
    title: "Comment",
    category: "display",
    description: "Comment row with avatar, author, time, actions and nested replies.",
    code: `<Comment author="Nisha Verma" time="2h ago" body="The plan looks good." actions={<button>Reply</button>} replies={<Comment author="Ava Admin" time="1h ago" body="Agreed." />} />`,
    Component: CommentDemo,
  },
  {
    id: "scroll-area",
    title: "Scroll area",
    category: "display",
    description: "Scrollable region with a thin theme-aware scrollbar.",
    code: `<ScrollArea height={140}>\n  <div>Row 1</div>\n  <div>Row 2</div>\n</ScrollArea>`,
    Component: ScrollAreaDemo,
  },
  {
    id: "split-pane",
    title: "Split pane",
    category: "advanced",
    description: "Two panes with a draggable divider; stacks vertically on small screens.",
    code: `<SplitPane left={<div>List</div>} right={<div>Detail</div>} initialSplit={50} />`,
    Component: SplitPaneDemo,
    wide: true,
  },
  {
    id: "carousel",
    title: "Carousel",
    category: "advanced",
    description: "Slides with arrows and dots; autoplay pauses on hover and for reduced motion.",
    code: `<Carousel slides={[<div>Slide 1</div>, <div>Slide 2</div>]} />`,
    Component: CarouselDemo,
  },
  {
    id: "ticker",
    title: "Ticker",
    category: "advanced",
    description: "Scrolling activity strip that pauses on hover.",
    code: `<Ticker items={['Order #4821 shipped', 'New user: Cara Manager']} />`,
    Component: TickerDemo,
  },
];
