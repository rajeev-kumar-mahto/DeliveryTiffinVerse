import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ApexChart as Chart } from "@/components/ui/ApexChart";
import { ArrowRight, DollarSign, Package, ShoppingCart, Users, X } from "lucide-react";
import { useDashboard } from "@/features/dashboard/hooks";
import {
  Card,
  ErrorState,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { ActivityFeed } from "@/components/ui/ActivityTimeline";
import { WhileYouWereAway } from "@/components/ui/WhileYouWereAway";
import { CardSkeleton, ChartSkeleton } from "@/components/ui/ProgressBar";
import { readAudit } from "@/lib/audit";
import { useUiStore } from "@/lib/store/ui";
import { useAuthStore } from "@/lib/store/auth";
import { chartColors } from "@/lib/theme";
import { formatMoney } from "@/lib/utils/format";
import {
  DASHBOARD_WIDGET_LABELS,
  loadDashboardLayout,
  moveWidget,
  moveWidgetTo,
  resetDashboardLayout,
  saveDashboardLayout,
  toggleWidgetHidden,
  visibleWidgetIds,
  type DashboardLayout,
  type DashboardWidgetId,
} from "@/features/dashboard-widgets/layout";
import { WidgetShell } from "@/features/dashboard-widgets/WidgetShell";
import { CustomizeMenu } from "@/features/dashboard-widgets/CustomizeMenu";
import {
  useSetupProgress,
  useSetupStore,
} from "@/features/setup/setupStore";

/**
 * Dashboard — the four widget blocks (overview stats, Revenue chart,
 * Sales-by-category donut, Recent activity) can be reordered by drag or by
 * the up/down buttons on each widget / in the Customise menu, and hidden
 * from the same menu. Layout (order + hidden flags) is saved per user in
 * localStorage (`asb_dashboard_widgets`). WhileYouWereAway is a
 * dismissible banner, not a widget, and always stays visible.
 */
export function DashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboard();
  const palette = useUiStore((state) => state.palette);
  const activity = useMemo(() => readAudit(), []);
  const [layout, setLayout] = useState<DashboardLayout>(loadDashboardLayout);
  const setup = useSetupProgress();
  const canSetup = useAuthStore((state) => state.hasPermission("setup.view"));
  const bannerDismissed = useSetupStore((state) => state.bannerDismissed);
  const dismissSetupBanner = useSetupStore((state) => state.dismissBanner);

  useEffect(() => {
    saveDashboardLayout(layout);
  }, [layout]);

  const visible = visibleWidgetIds(layout);
  const handleMove = (id: DashboardWidgetId, direction: "up" | "down") =>
    setLayout((current) => moveWidget(current, id, direction));
  const handleHide = (id: DashboardWidgetId) =>
    setLayout((current) => toggleWidgetHidden(current, id));
  const handleDropOn = (draggedId: DashboardWidgetId, targetId: DashboardWidgetId) =>
    setLayout((current) =>
      moveWidgetTo(current, draggedId, current.order.indexOf(targetId)),
    );

  if (isLoading)
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Your business at a glance." />
        <div className="row g-3 mb-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="col-12 col-sm-6 col-xl-3">
              <CardSkeleton />
            </div>
          ))}
        </div>
        <div className="row g-3 mb-3">
          <div className="col-12 col-lg-8">
            <ChartSkeleton height={300} />
          </div>
          <div className="col-12 col-lg-4">
            <CardSkeleton />
          </div>
        </div>
      </>
    );
  if (isError || !data)
    return (
      <ErrorState
        message="Could not load the dashboard."
        onRetry={() => void refetch()}
      />
    );

  // Group the two chart widgets into one row when they sit next to each
  // other in the visible order; every other widget gets its own row.
  const rows: DashboardWidgetId[][] = [];
  for (const id of visible) {
    const last = rows[rows.length - 1];
    if (
      (id === "revenue" || id === "sales") &&
      last &&
      last.length === 1 &&
      (last[0] === "revenue" || last[0] === "sales")
    ) {
      last.push(id);
    } else {
      rows.push([id]);
    }
  }

  const shellProps = (id: DashboardWidgetId) => ({
    id,
    title: DASHBOARD_WIDGET_LABELS[id],
    isFirst: layout.order.indexOf(id) === 0,
    isLast: layout.order.indexOf(id) === layout.order.length - 1,
    onMove: handleMove,
    onHide: handleHide,
    onDropOn: handleDropOn,
  });

  const renderWidget = (id: DashboardWidgetId) => {
    switch (id) {
      case "stats":
        return (
          <WidgetShell {...shellProps(id)}>
            <div className="row g-3">
              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Users"
                  value={String(data.users)}
                  change="Registered accounts"
                  icon={Users}
                />
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Products"
                  value={String(data.products)}
                  change="In the catalogue"
                  icon={Package}
                />
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Revenue"
                  value={formatMoney(data.revenue)}
                  change="Last 6 months"
                  icon={DollarSign}
                />
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Orders"
                  value={String(data.orders)}
                  change="Last 6 months"
                  icon={ShoppingCart}
                />
              </div>
            </div>
          </WidgetShell>
        );
      case "revenue":
        return (
          <WidgetShell {...shellProps(id)}>
            <Card title="Revenue">
              <Chart
                type="line"
                height={300}
                series={[
                  {
                    name: "Revenue",
                    data: data.revenueSeries.map((point) => point.value),
                  },
                ]}
                options={{
                  chart: { toolbar: { show: false } },
                  xaxis: {
                    categories: data.revenueSeries.map((point) => point.month),
                  },
                  stroke: { curve: "smooth" },
                  colors: [chartColors(palette)[0]],
                }}
              />
            </Card>
          </WidgetShell>
        );
      case "sales":
        return (
          <WidgetShell {...shellProps(id)}>
            <Card title="Sales by category">
              <Chart
                type="donut"
                height={300}
                series={data.salesByCategory.map((item) => item.value)}
                options={{
                  labels: data.salesByCategory.map((item) => item.label),
                  legend: { position: "bottom" },
                  colors: chartColors(palette).slice(0, 3),
                }}
              />
            </Card>
          </WidgetShell>
        );
      case "activity":
        return (
          <WidgetShell {...shellProps(id)}>
            <ActivityFeed items={activity} limit={8} />
          </WidgetShell>
        );
    }
  };

  return (
    <div className="asb-dashboard">
      <style>{`
        .asb-dashboard .asb-activity-item { animation: none; }
      `}</style>
      <PageHeader
        title="Dashboard"
        subtitle="Your business at a glance."
        actions={
          <CustomizeMenu
            layout={layout}
            onToggle={handleHide}
            onMove={handleMove}
            onReset={() => setLayout(resetDashboardLayout())}
          />
        }
      />
      {!setup.complete && canSetup && !bannerDismissed && (
        <div
          className="alert alert-info d-flex flex-wrap align-items-center gap-2"
          role="alert"
        >
          <span className="flex-grow-1">
            Finish setup — {setup.doneCount} of {setup.total} steps done.
          </span>
          <Link to="/setup" className="btn btn-sm btn-primary">
            Continue setup
            <ArrowRight size={14} className="ms-1" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-ghost-secondary"
            aria-label="Dismiss setup reminder"
            onClick={dismissSetupBanner}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      <div className="row g-3 mb-3">
        <div className="col-12">
          <WhileYouWereAway />
        </div>
      </div>
      {rows.map((row, rowIndex) => (
        <div className="row g-3 mb-3" key={row.join("-") || rowIndex}>
          {row.map((id) => (
            <div
              key={id}
              className={
                row.length > 1
                  ? id === "revenue"
                    ? "col-12 col-lg-8"
                    : "col-12 col-lg-4"
                  : "col-12"
              }
            >
              {renderWidget(id)}
            </div>
          ))}
        </div>
      ))}
      {visible.length === 0 && (
        <div className="alert alert-secondary" role="alert">
          All dashboard widgets are hidden. Use{" "}
          <strong>Customise</strong> above to bring them back, or{" "}
          <button
            type="button"
            className="btn btn-link btn-sm p-0 align-baseline"
            onClick={() => setLayout(resetDashboardLayout())}
          >
            reset the layout
          </button>
          .
        </div>
      )}
    </div>
  );
}
