import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/ui/primitives";
import { SearchInput } from "@/components/ui/forms";
import { EmptyState } from "@/components/ui/primitives";
import { DemoCard } from "@/features/components/DemoCard";
import {
  CATEGORIES,
  DEMOS,
  type DemoCategory,
} from "@/features/components/demos";

export function ComponentsPage() {
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState<DemoCategory | "all">("all");
  const q = params.get("q") ?? "";

  const setQuery = (value: string) => {
    setParams(value ? { q: value } : {}, { replace: true });
  };

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return DEMOS.filter((demo) => {
      if (category !== "all" && demo.category !== category) return false;
      if (!needle) return true;
      const label =
        CATEGORIES.find((item) => item.id === demo.category)?.label ?? "";
      return `${demo.title} ${demo.description} ${label}`
        .toLowerCase()
        .includes(needle);
    });
  }, [q, category]);

  const counts = useMemo(() => {
    const map = new Map<DemoCategory, number>();
    for (const demo of DEMOS)
      map.set(demo.category, (map.get(demo.category) ?? 0) + 1);
    return map;
  }, []);

  return (
    <>
      <PageHeader
        title="Components"
        subtitle={`${DEMOS.length} live demos across ${CATEGORIES.length} categories — every demo renders the real component, and its code is copyable.`}
      />
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-6">
          <SearchInput
            value={q}
            onChange={setQuery}
            placeholder="Search demos — try “modal”, “date” or “chart”…"
          />
        </div>
        <div className="col-12 col-lg-6 d-flex flex-wrap gap-2 align-items-start">
          <button
            type="button"
            className={`btn btn-sm flex-shrink-0 text-nowrap ${category === "all" ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setCategory("all")}
          >
            All ({DEMOS.length})
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn btn-sm flex-shrink-0 text-nowrap ${category === item.id ? "btn-primary" : "btn-outline-secondary"}`}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.label} ({counts.get(item.id) ?? 0})
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No demos match"
          message={
            q
              ? `Nothing matches “${q}”. Try a different search or category.`
              : "Nothing in this category yet."
          }
          action={
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Clear search &amp; filters
            </button>
          }
        />
      ) : (
        CATEGORIES.filter(
          (item) => category === "all" || category === item.id,
        ).map((item) => {
          const demos = visible.filter((demo) => demo.category === item.id);
          if (demos.length === 0) return null;
          return (
            <section key={item.id} className="mb-4" aria-label={item.label}>
              <h2 className="h5 mb-3">
                {item.label}{" "}
                <span className="text-muted small">({demos.length})</span>
              </h2>
              <div className="row g-3">
                {demos.map((demo) => (
                  <div
                    key={demo.id}
                    className={demo.wide ? "col-12" : "col-12 col-lg-6"}
                  >
                    <DemoCard
                      title={demo.title}
                      description={demo.description}
                      code={demo.code}
                    >
                      <demo.Component />
                    </DemoCard>
                  </div>
                ))}
              </div>
            </section>
          );
        })
      )}
    </>
  );
}
