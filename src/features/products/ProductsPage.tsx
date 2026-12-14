import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  AlertTriangle,
  Package,
  PackageCheck,
  PackageX,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { errorMessage } from "@/lib/api/client";
import type { ExportRow } from "@/lib/api/exports";
import { z } from "zod";
import {
  useBulkDeleteProducts,
  useBulkStatusProducts,
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useProductsAll,
} from "@/features/products/hooks";
import type { Product } from "@/features/products/types";
import { productStatus } from "@/features/products/types";
import { ProductFormModal } from "@/features/products/ProductFormModal";
import { DataTable, Pagination } from "@/components/ui/DataTable";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  CsvImport,
  SavedViewsBar,
  useColumnPrefs,
  useSavedViews,
  type SavedViewState,
} from "@/components/ui/tableTools";
import { ExportMenu } from "@/components/ui/ExportMenu";
import {
  FilterButton,
  FilterChips,
  FilterSheet,
  type ActiveFilter,
} from "@/components/ui/FilterSheet";
import { SearchInput } from "@/components/ui/forms";
import { ConfirmModal } from "@/components/ui/Modal";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { ChartCard } from "@/components/ui/charts";
import { formatDate } from "@/lib/utils/format";

const columns = createColumnHelper<Product>();

const categoryOptions = ["Hardware", "Accessories", "Software"];

type DeleteTarget =
  { kind: "single"; product: Product } | { kind: "bulk"; count: number };
interface SheetDraft {
  q: string;
  category: string;
  status: string;
  from: string;
  to: string;
}
const emptyDraft: SheetDraft = {
  q: "",
  category: "",
  status: "",
  from: "",
  to: "",
};

function toExportRow(product: Product): ExportRow {
  return {
    Name: product.name,
    SKU: product.sku,
    Price: product.price,
    Stock: product.stock,
    Category: product.category,
    Status: product.status,
    Created: formatDate(product.createdAt),
  };
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [deleting, setDeleting] = useState<DeleteTarget | null>(null);
  const [deletingView, setDeletingView] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<SheetDraft>(emptyDraft);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const canCreate = useAuthStore((state) => state.hasPermission("products.create"));
  const canEdit = useAuthStore((state) => state.hasPermission("products.edit"));
  const canDelete = useAuthStore((state) => state.hasPermission("products.delete"));
  const pushToast = useUiStore((state) => state.pushToast);
  const deleteProduct = useDeleteProduct();
  const bulkDelete = useBulkDeleteProducts();
  const bulkStatus = useBulkStatusProducts();
  const createProduct = useCreateProduct();
  const prefs = useColumnPrefs("products");
  const { views, saveView, deleteView, setDefault } = useSavedViews("products");
  const [activeViewId, setActiveViewId] = useState<string | null>(null);

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const status = searchParams.get("status") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const filterParams = {
    page,
    pageSize: 10,
    search: q || undefined,
    category: category || undefined,
    status: status || undefined,
    from: from || undefined,
    to: to || undefined,
  };
  const exportParams = {
    search: q || undefined,
    category: category || undefined,
    status: status || undefined,
    from: from || undefined,
    to: to || undefined,
  };

  const { data, isLoading, isError, refetch } = useProducts(filterParams);
  const { data: exportRows } = useProductsAll(exportParams);

  useEffect(() => {
    setRowSelection({});
  }, [searchParams]);

  useEffect(() => {
    const onNew = () => {
      if (canCreate) setEditing("new");
    };
    window.addEventListener("asb:new", onNew);
    return () => window.removeEventListener("asb:new", onNew);
  }, [canCreate]);

  const updateParams = (
    patch: Record<string, string | undefined>,
    resetPage = true,
  ) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage) next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const activeFilters: ActiveFilter[] = [];
  if (q) activeFilters.push({ key: "q", label: "Search", value: q });
  if (category)
    activeFilters.push({ key: "category", label: "Category", value: category });
  if (status)
    activeFilters.push({ key: "status", label: "Status", value: status });
  if (from || to)
    activeFilters.push({
      key: "dates",
      label: "Created",
      value: `${from || "…"} – ${to || "…"}`,
    });
  const sheetActiveCount = [category, status, from, to].filter(Boolean).length;

  const removeFilter = (key: string) => {
    if (key === "q") updateParams({ q: undefined });
    else if (key === "category") updateParams({ category: undefined });
    else if (key === "status") updateParams({ status: undefined });
    else if (key === "dates") updateParams({ from: undefined, to: undefined });
  };
  const clearAllFilters = () =>
    updateParams({
      q: undefined,
      category: undefined,
      status: undefined,
      from: undefined,
      to: undefined,
    });

  const items = data?.items ?? [];
  const productStats = useMemo(() => {
    const rows = exportRows ?? [];
    return {
      total: rows.length,
      inStock: rows.filter((product) => product.stock > 0).length,
      lowStock: rows.filter(
        (product) => product.stock > 0 && product.stock < 10,
      ).length,
      outOfStock: rows.filter((product) => product.stock === 0).length,
    };
  }, [exportRows]);
  const stockByCategory = useMemo(() => {
    const totals = new Map<string, number>();
    for (const product of exportRows ?? [])
      totals.set(
        product.category,
        (totals.get(product.category) ?? 0) + product.stock,
      );
    return [...totals.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [exportRows]);
  const selectedIds = Object.keys(rowSelection).filter(
    (id) => rowSelection[id],
  );
  const selectedRows = items.filter((product) => rowSelection[product.id]);

  const table = useReactTable({
    data: items,
    columns: useMemo(
      () => [
        columns.display({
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
        // Code-chosen sticky columns: SKU stays pinned left after Name, Category
        // and Status stay pinned right before Actions — same state the chooser uses.
        columns.accessor("name", { header: "Name", meta: { width: 160 } }),
        columns.accessor("sku", {
          header: "SKU",
          meta: { sticky: "left", width: 110 },
        }),
        columns.accessor("price", {
          header: "Price",
          cell: ({ getValue }) => `$${getValue().toFixed(2)}`,
        }),
        columns.accessor("stock", { header: "Stock" }),
        columns.display({
          id: "stockValue",
          header: "Stock value",
          meta: { width: 100 },
          cell: ({ row }) =>
            `$${(row.original.price * row.original.stock).toFixed(2)}`,
        }),
        columns.accessor("category", {
          header: "Category",
          meta: { sticky: "right", width: 110 },
        }),
        columns.accessor("tags", {
          header: "Tags",
          cell: ({ getValue }) => (getValue() ?? []).join(", ") || "—",
        }),
        columns.accessor("status", {
          header: "Status",
          meta: { sticky: "right", width: 95 },
          cell: ({ getValue }) => (
            <span
              className={`badge ${getValue() === "active" ? "text-bg-success" : "text-bg-secondary"}`}
            >
              {getValue()}
            </span>
          ),
        }),
        columns.accessor("createdAt", {
          header: "Created",
          cell: ({ getValue }) => formatDate(getValue()),
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 96 },
          cell: ({ row }) => (
            <div className="d-flex gap-1 justify-content-end">
              {canEdit && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  aria-label={`Edit ${row.original.name}`}
                  onClick={() => setEditing(row.original)}
                >
                  <Pencil size={15} />
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  aria-label={`Delete ${row.original.name}`}
                  onClick={() =>
                    setDeleting({ kind: "single", product: row.original })
                  }
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ),
        }),
      ],
      [canEdit, canDelete],
    ),
    state: { rowSelection, columnVisibility: prefs.visibility },
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  });

  const currentViewState = (): SavedViewState => ({
    params: { q, category, status, from, to },
    hidden: Object.entries(prefs.visibility)
      .filter(([, visible]) => visible === false)
      .map(([id]) => id),
    sticky: prefs.stickyOverride,
  });
  const activeView = views.find((view) => view.id === activeViewId) ?? null;
  const viewModified = activeView
    ? JSON.stringify(currentViewState()) !== JSON.stringify(activeView.state)
    : false;

  const applyView = (view: { id: string; state: SavedViewState }) => {
    setActiveViewId(view.id);
    const params = view.state.params;
    updateParams({
      q: params.q || undefined,
      category: params.category || undefined,
      status: params.status || undefined,
      from: params.from || undefined,
      to: params.to || undefined,
    });
    const visibility: Record<string, boolean> = {};
    for (const id of view.state.hidden) visibility[id] = false;
    prefs.onColumnVisibilityChange(visibility);
    for (const [id, side] of Object.entries(view.state.sticky))
      prefs.setSticky(id, side);
  };

  const productCsvSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    sku: z.string().trim().min(2, "SKU is required."),
    price: z.coerce.number().min(0, "Price cannot be negative."),
    stock: z.coerce
      .number()
      .int("Stock must be a whole number.")
      .min(0, "Stock cannot be negative."),
    category: z.string().trim().min(1, "Category is required."),
    status: z.enum(productStatus),
  });

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === "single") {
      deleteProduct.mutate(deleting.product.id, {
        onSuccess: () => {
          pushToast({ title: "Product deleted", variant: "success" });
          setDeleting(null);
        },
        onError: (error) =>
          pushToast({
            title: "Delete failed",
            message: errorMessage(error),
            variant: "danger",
          }),
      });
    } else {
      bulkDelete.mutate(selectedIds, {
        onSuccess: () => {
          pushToast({
            title: `${selectedIds.length} products deleted`,
            variant: "success",
          });
          setRowSelection({});
          setDeleting(null);
        },
        onError: (error) =>
          pushToast({
            title: "Delete failed",
            message: errorMessage(error),
            variant: "danger",
          }),
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Manage the catalogue — search, filter, import and export products."
        actions={
          canCreate ? (
            <Button onClick={() => setEditing("new")}>
              <Plus size={16} className="me-1" /> Add product
            </Button>
          ) : undefined
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total products"
            value={String(productStats.total)}
            change="Matching current filters"
            icon={Package}
           
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="In stock"
            value={String(productStats.inStock)}
            change="More than 0 units"
            icon={PackageCheck}
           
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Low stock"
            value={String(productStats.lowStock)}
            change="1–9 units in stock"
            icon={AlertTriangle}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Out of stock"
            value={String(productStats.outOfStock)}
            change="0 units"
            icon={PackageX}
          />
        </div>
      </div>
      <Card>
        <div className="mb-3">
          <SavedViewsBar
            views={views}
            activeViewId={activeViewId}
            modified={viewModified}
            onApply={applyView}
            onDelete={(id) => {
              setDeletingView({
                id,
                name: views.find((v) => v.id === id)?.name ?? "this view",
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
        </div>
        <BulkBar count={selectedIds.length} onClear={() => setRowSelection({})}>
          <ExportMenu
            rows={() => selectedRows.map(toExportRow)}
            filename="products-selected"
          />
          <select
            className="form-select form-select-sm w-auto"
            aria-label="Bulk change status"
            defaultValue=""
            onChange={(event) => {
              const next = event.target.value as Product["status"];
              if (!next) return;
              bulkStatus.mutate(
                { ids: selectedIds, status: next },
                {
                  onSuccess: () => {
                    pushToast({
                      title: `${selectedIds.length} products set to ${next}`,
                      variant: "success",
                    });
                    setRowSelection({});
                  },
                  onError: (error) =>
                    pushToast({
                      title: "Bulk status failed",
                      message: errorMessage(error),
                      variant: "danger",
                    }),
                },
              );
              event.target.value = "";
            }}
          >
            <option value="" disabled>
              Set status…
            </option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>
          {canDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                setDeleting({ kind: "bulk", count: selectedIds.length })
              }
            >
              <Trash2 size={15} className="me-1" /> Delete selected
            </Button>
          )}
        </BulkBar>
        {isError || (!data && !isLoading) ? (
          <ErrorState
            message="Could not load products."
            onRetry={() => void refetch()}
          />
        ) : data && data.items.length === 0 && activeFilters.length === 0 && !isLoading ? (
          <EmptyState
            icon={Package}
            title="No products yet"
            message="Add the first product to see the table pattern."
            action={
              canCreate ? (
                <Button onClick={() => setEditing("new")}>Add product</Button>
              ) : undefined
            }
          />
        ) : (
          <DataTable
            table={table}
            isLoading={isLoading}
            emptyTitle="No products match your filters"
            isFiltered={activeFilters.length > 0}
            onClearFilters={clearAllFilters}
            density={prefs.density}
            stickyOverride={prefs.stickyOverride}
            toolbar={
              <>
                <div className="d-flex flex-wrap gap-2">
                  <div className="flex-grow-1" style={{ minWidth: 220 }}>
                    <SearchInput
                      value={q}
                      onChange={(value) =>
                        updateParams({ q: value || undefined })
                      }
                      placeholder="Search by name…"
                    />
                  </div>
                  <select
                    className="form-select w-auto"
                    value={category}
                    onChange={(event) =>
                      updateParams({
                        category: event.target.value || undefined,
                      })
                    }
                    aria-label="Filter by category"
                  >
                    <option value="">All categories</option>
                    {categoryOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <FilterButton
                    activeCount={sheetActiveCount}
                    onClick={() => {
                      setDraft({ q, category, status, from, to });
                      setSheetOpen(true);
                    }}
                  />
                  <ColumnChooser table={table} prefs={prefs} />
                  <DensityToggle prefs={prefs} />
                  <CsvImport
                    title="Import products from CSV"
                    templateName="products-template"
                    columns={[
                      { key: "name", label: "Name" },
                      { key: "sku", label: "SKU" },
                      { key: "price", label: "Price" },
                      { key: "stock", label: "Stock" },
                      { key: "category", label: "Category" },
                      { key: "status", label: "Status" },
                    ]}
                    exampleRow={{
                      name: "USB-C Hub",
                      sku: "HUB-001",
                      price: "49.99",
                      stock: "24",
                      category: "Hardware",
                      status: "active",
                    }}
                    schema={productCsvSchema}
                    onImport={async (rows) => {
                      for (const row of rows) {
                        await createProduct.mutateAsync({
                          name: row.name,
                          sku: row.sku,
                          price: row.price,
                          stock: row.stock,
                          category: row.category,
                          status: row.status,
                        });
                      }
                      pushToast({
                        title: `${rows.length} products imported`,
                        variant: "success",
                      });
                    }}
                  />
                  <ExportMenu
                    rows={() => (exportRows ?? []).map(toExportRow)}
                    filename="products"
                    disabled={exportRows === undefined}
                  />
                </div>
                <FilterChips
                  filters={activeFilters}
                  onRemove={removeFilter}
                  onClearAll={clearAllFilters}
                />
              </>
            }
            footer={
              <Pagination
                meta={
                  data?.meta ?? {
                    total: 0,
                    page: 1,
                    pageSize: 10,
                    totalPages: 1,
                  }
                }
                onPage={(nextPage) =>
                  updateParams({ page: String(nextPage) }, false)
                }
              />
            }
          />
        )}
      </Card>
      <div className="row g-3 mt-3">
        <div className="col-12">
          <ChartCard
            title="Stock by category"
            kind="bar"
            categories={stockByCategory.map(([category]) => category)}
            series={[
              {
                name: "Units in stock",
                data: stockByCategory.map(([, stock]) => stock),
              },
            ]}
            height={260}
          />
        </div>
      </div>
      <ProductFormModal product={editing} onClose={() => setEditing(null)} />
      <FilterSheet
        open={sheetOpen}
        title="Filter products"
        activeCount={sheetActiveCount}
        onClose={() => setSheetOpen(false)}
        onClear={() => {
          setDraft(emptyDraft);
          clearAllFilters();
          setSheetOpen(false);
        }}
        onApply={() => {
          updateParams({
            q: draft.q || undefined,
            category: draft.category || undefined,
            status: draft.status || undefined,
            from: draft.from || undefined,
            to: draft.to || undefined,
          });
          setSheetOpen(false);
        }}
      >
        <div className="mb-3">
          <label className="form-label" htmlFor="products-filter-q">
            Search
          </label>
          <input
            id="products-filter-q"
            className="form-control"
            value={draft.q}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, q: event.target.value }))
            }
            placeholder="Search by name…"
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="products-filter-category">
            Category
          </label>
          <select
            id="products-filter-category"
            className="form-select"
            value={draft.category}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, category: event.target.value }))
            }
          >
            <option value="">All categories</option>
            {categoryOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="products-filter-status">
            Status
          </label>
          <select
            id="products-filter-status"
            className="form-select"
            value={draft.status}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, status: event.target.value }))
            }
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div className="row">
          <div className="col-6">
            <div className="mb-3">
              <label className="form-label" htmlFor="products-filter-from">
                Created from
              </label>
              <input
                id="products-filter-from"
                type="date"
                className="form-control"
                value={draft.from}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, from: event.target.value }))
                }
              />
            </div>
          </div>
          <div className="col-6">
            <div className="mb-3">
              <label className="form-label" htmlFor="products-filter-to">
                Created to
              </label>
              <input
                id="products-filter-to"
                type="date"
                className="form-control"
                value={draft.to}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, to: event.target.value }))
                }
              />
            </div>
          </div>
        </div>
      </FilterSheet>
      <ConfirmModal
        open={deleting !== null}
        title={
          deleting?.kind === "bulk"
            ? "Delete selected products?"
            : "Delete product?"
        }
        message={
          deleting?.kind === "single"
            ? `Delete ${deleting.product.name}? This cannot be undone.`
            : deleting
              ? `Delete ${deleting.count} selected products? This cannot be undone.`
              : ""
        }
        onClose={() => setDeleting(null)}
        loading={deleteProduct.isPending || bulkDelete.isPending}
        onConfirm={confirmDelete}
      />
      <ConfirmModal
        open={deletingView !== null}
        title="Delete saved view?"
        message={
          deletingView
            ? `Delete view “${deletingView.name}”? This cannot be undone.`
            : ""
        }
        onClose={() => setDeletingView(null)}
        onConfirm={() => {
          if (!deletingView) return;
          deleteView(deletingView.id);
          if (deletingView.id === activeViewId) setActiveViewId(null);
          setDeletingView(null);
        }}
      />
    </>
  );
}
