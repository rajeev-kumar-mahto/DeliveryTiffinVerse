import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/primitives";

/** KPI card: flat (thin border, no shadow), bold number, small uppercase
    label, and a solid charcoal-tinted icon — the same treatment on every KPI,
    whatever it measures. Semantic colours are reserved for things that mean
    something (statuses, alerts), not for KPI identity. `trend` adds an
    up/down delta chip when the KPI moved. */
export function StatCard({
  title,
  value,
  change,
  icon: Icon,
  trend,
}: {
  title: string;
  value: string;
  change?: string;
  icon: LucideIcon;
  trend?: { direction: "up" | "down"; value: string };
}) {
  return (
    <>
      <style>{`
        @media (max-width: 479.98px) {
          .asb-stat-card .card-title { font-size: 0.7rem; }
          .asb-stat-card .asb-stat-icon { display: none; }
        }
      `}</style>
      <Card flat className="asb-stat-card">
        <div className="d-flex align-items-start justify-content-between">
          <div>
            <h5 className="card-title text-muted small text-uppercase">
              {title}
            </h5>
          <h2 className="mb-1 fw-bold">{value}</h2>
          {change && <span className="text-muted small">{change}</span>}
          {trend && (
            <span
              className={
                trend.direction === "up"
                  ? "text-success small fw-semibold ms-2"
                  : "text-danger small fw-semibold ms-2"
              }
            >
              {trend.direction === "up" ? (
                <ArrowUpRight size={14} className="me-1" />
              ) : (
                <ArrowDownRight size={14} className="me-1" />
              )}
              {trend.value}
            </span>
          )}
        </div>
        <span className="asb-stat-icon">
          <Icon size={22} />
        </span>
      </div>
      </Card>
    </>
  );
}
