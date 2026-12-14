import { Fragment, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Activity,
  Eye,
  Pencil,
  Plus,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PERMISSION_CATALOG, permissionLabel } from "@/lib/permissions";
import { rolesMock, type Role, type RolePermission } from "@/mocks/rolesApi";
import { DataTable } from "@/components/ui/DataTable";
import { ExportMenu } from "@/components/ui/ExportMenu";
import { BulkBar, useSelectedIds } from "@/components/ui/tableTools";
import { Field, Modal } from "@/components/ui/Modal";
import { Button, Card, PageHeader } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/display";
import { useUiStore } from "@/lib/store/ui";
import { useAuthStore } from "@/lib/store/auth";

const columns = createColumnHelper<Role>();

function PermissionChecklist({
  selected,
  onToggle,
}: {
  selected: RolePermission[];
  onToggle: (permission: RolePermission) => void;
}) {
  return (
    <div className="d-flex flex-column gap-3">
      {(["View", "Manage"] as const).map((group) => (
        <div key={group}>
          <p className="fw-semibold small text-muted mb-2">{group}</p>
          <div className="d-flex flex-column gap-2">
            {PERMISSION_CATALOG.filter((p) => p.group === group).map(
              (permission) => (
                <label key={permission.id} className="form-check mb-0">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={selected.includes(permission.id)}
                    onChange={() => onToggle(permission.id)}
                  />
                  <span className="form-check-label">
                    <code>{permission.id}</code>
                    <span className="text-muted"> — {permission.label}</span>
                  </span>
                </label>
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function RolesPage() {
  const [roles, setRoles] = useState<Role[]>(() => rolesMock.list());
  const [viewing, setViewing] = useState<Role | null>(null);
  const [editing, setEditing] = useState<Role | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPermissions, setEditPermissions] = useState<RolePermission[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createPermissions, setCreatePermissions] = useState<RolePermission[]>(
    [],
  );
  const [createNameError, setCreateNameError] = useState("");
  const pushToast = useUiStore((state) => state.pushToast);
  const canManage = useAuthStore((state) => state.hasPermission("roles.manage"));
  const selection = useSelectedIds();

  const roleStats = useMemo(() => {
    const totalPermissions = roles.reduce(
      (sum, role) => sum + role.permissions.length,
      0,
    );
    const mostPermissions = roles.reduce<Role | null>(
      (max, role) =>
        !max || role.permissions.length > max.permissions.length ? role : max,
      null,
    );
    return {
      total: roles.length,
      permissions: totalPermissions,
      users: roles.reduce((sum, role) => sum + role.userCount, 0),
      mostPermissions,
    };
  }, [roles]);

  /** Matrix toggle: flip one permission on one role and save it
      straight to the mock store, so the next login picks it up. */
  const toggleMatrix = (role: Role, permission: RolePermission) => {
    const next = role.permissions.includes(permission)
      ? role.permissions.filter((p) => p !== permission)
      : [...role.permissions, permission];
    setRoles(
      rolesMock.update(role.id, {
        name: role.name,
        description: role.description,
        permissions: next,
      }),
    );
  };

  const togglePermission = (
    permission: RolePermission,
    selected: RolePermission[],
    setSelected: (next: RolePermission[]) => void,
  ) => {
    setSelected(
      selected.includes(permission)
        ? selected.filter((p) => p !== permission)
        : [...selected, permission],
    );
  };

  const resetCreateForm = () => {
    setCreateName("");
    setCreateDescription("");
    setCreatePermissions([]);
    setCreateNameError("");
  };

  const handleCreate = () => {
    if (!createName.trim()) {
      setCreateNameError("Role name is required.");
      return;
    }
    const name = createName.trim();
    setRoles(
      rolesMock.create({
        name,
        description: createDescription.trim(),
        permissions: createPermissions,
      }),
    );
    resetCreateForm();
    setCreateOpen(false);
    pushToast({
      title: "Role created",
      message: `${name} created with ${createPermissions.length} permission${createPermissions.length === 1 ? "" : "s"}.`,
      variant: "success",
    });
  };

  const handleSaveEdit = () => {
    if (!editing || !editName.trim()) return;
    const name = editName.trim();
    setRoles(
      rolesMock.update(editing.id, {
        name,
        description: editDescription.trim(),
        permissions: editPermissions,
      }),
    );
    pushToast({
      title: "Role updated",
      message: `${name} saved.`,
      variant: "success",
    });
    setEditing(null);
  };

  const table = useReactTable({
    data: roles,
    columns: useMemo(
      () => [
        columns.display({
          id: "select",
          header: () => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={
                roles.length > 0 && roles.every((r) => selection.has(r.id))
              }
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    roles.some((r) => selection.has(r.id)) &&
                    !roles.every((r) => selection.has(r.id));
              }}
              onChange={(event) =>
                selection.toggleAll(
                  roles.map((r) => r.id),
                  event.target.checked,
                )
              }
              aria-label="Select all roles"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={selection.has(row.original.id)}
              onChange={() => selection.toggle(row.original.id)}
              aria-label={`Select ${row.original.name}`}
            />
          ),
        }),
        columns.accessor("name", {
          header: "Role",
          meta: { width: 150 },
          cell: ({ getValue }) => <strong>{getValue()}</strong>,
        }),
        columns.accessor("description", {
          header: "Description",
          cell: ({ getValue }) => (
            <span className="text-muted">{getValue()}</span>
          ),
        }),
        columns.accessor("userCount", { header: "Users" }),
        columns.accessor("permissions", {
          header: "Permissions",
          cell: ({ getValue }) => {
            const permissions = getValue();
            return (
              <span className="d-flex flex-wrap gap-1">
                {permissions.slice(0, 3).map((permission: string) => (
                  <Badge key={permission} tone="secondary">
                    {permissionLabel(permission)}
                  </Badge>
                ))}
                {permissions.length > 3 && (
                  <Badge>+{permissions.length - 3} more</Badge>
                )}
              </span>
            );
          },
        }),
        columns.display({
          id: "actions",
          header: "",
          cell: ({ row }) => (
            <div className="d-flex gap-1 justify-content-end">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                aria-label={`View ${row.original.name}`}
                onClick={() => setViewing(row.original)}
              >
                <Eye size={15} />
              </button>
              {canManage && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  aria-label={`Edit ${row.original.name}`}
                  onClick={() => {
                    setEditing(row.original);
                    setEditName(row.original.name);
                    setEditDescription(row.original.description);
                    setEditPermissions([...row.original.permissions]);
                  }}
                >
                  <Pencil size={15} />
                </button>
              )}
            </div>
          ),
        }),
      ],
      [roles, selection],
    ),
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        subtitle="Who can do what — group permissions into roles and assign them to your team."
        actions={
          canManage ? (
            <Button
              onClick={() => {
                resetCreateForm();
                setCreateOpen(true);
              }}
            >
              <Plus size={16} className="me-1" /> New role
            </Button>
          ) : undefined
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Roles"
            value={String(roleStats.total)}
            change="Defined roles"
            icon={Shield}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Permissions"
            value={String(roleStats.permissions)}
            change="Total grants across roles"
            icon={ShieldCheck}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Users"
            value={String(roleStats.users)}
            change="Users holding a role"
            icon={Users}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Most permissions"
            value={
              roleStats.mostPermissions
                ? `${roleStats.mostPermissions.name} (${roleStats.mostPermissions.permissions.length})`
                : "—"
            }
            change="Permissions on the largest role"
            icon={Activity}
          />
        </div>
      </div>
      <Card>
        <BulkBar count={selection.count} onClear={selection.clear}>
          <ExportMenu
            rows={() =>
              roles
                .filter((r) => selection.has(r.id))
                .map((role) => ({
                  Role: role.name,
                  Description: role.description,
                  Users: role.userCount,
                  Permissions: role.permissions.join(", "),
                }))
            }
            filename="roles-selected"
          />
        </BulkBar>
        <DataTable
          table={table}
          emptyTitle="No roles yet"
          emptyIcon={ShieldCheck}
          emptyMessage="Create a role to control who can do what."
        />
        <p className="text-muted small mb-0 mt-3">
          {roles.length} roles ·{" "}
          {roles.reduce((total, role) => total + role.permissions.length, 0)}{" "}
          permission grants · Roles are never bulk-deleted — use bulk export
          instead.
        </p>
      </Card>

      <Card
        title="Permission matrix"
        subtitle="Tick a box to grant or remove a permission — it saves immediately, and the next login with that role sees the change."
        className="mt-3"
      >
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Permission</th>
                {roles.map((role) => (
                  <th key={role.id} scope="col" className="text-center">
                    {role.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(["View", "Manage"] as const).map((group) => (
                <Fragment key={group}>
                  <tr>
                    <td colSpan={roles.length + 1} className="fw-semibold small text-muted bg-light">
                      {group}
                    </td>
                  </tr>
                  {PERMISSION_CATALOG.filter((p) => p.group === group).map(
                    (permission) => (
                      <tr key={permission.id}>
                        <td>
                          <code>{permission.id}</code>
                          <span className="text-muted"> — {permission.label}</span>
                        </td>
                        {roles.map((role) => (
                          <td key={role.id} className="text-center">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={role.permissions.includes(permission.id)}
                              disabled={!canManage}
                              onChange={() => toggleMatrix(role, permission.id)}
                              aria-label={`${permission.id} for ${role.name}`}
                            />
                          </td>
                        ))}
                      </tr>
                    ),
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-muted small mb-0 mt-3">
          Try it: tick a permission on the <strong>Viewer</strong> role, log
          out, then log in as <code>viewer@example.com</code> /{" "}
          <code>viewer123</code> — the sidebar and the action buttons change
          to match the edited role. Editing a role never affects the current
          session; it applies at the next login.
        </p>
      </Card>

      <Modal
        open={viewing !== null}
        title={viewing ? `${viewing.name} — permissions` : "Role permissions"}
        onClose={() => setViewing(null)}
        size="lg"
      >
        {viewing && (
          <div>
            <p className="text-muted">{viewing.description}</p>
            <p className="small mb-2">
              <strong>{viewing.userCount} users</strong> hold this role ·{" "}
              <strong>{viewing.permissions.length} permissions</strong>
            </p>
            <div className="d-flex flex-wrap gap-1">
              {viewing.permissions.map((permission) => (
                <Badge key={permission}>{permission}</Badge>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={createOpen}
        title="Create role"
        onClose={() => {
          setCreateOpen(false);
          resetCreateForm();
        }}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setCreateOpen(false);
                resetCreateForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create role</Button>
          </>
        }
      >
        <Field label="Role name" error={createNameError} required>
          <input
            className="form-control"
            value={createName}
            onChange={(event) => setCreateName(event.target.value)}
            placeholder="e.g. Support agent"
            autoFocus
          />
        </Field>
        <div className="mb-3">
          <label className="form-label" htmlFor="role-create-description">
            Description
          </label>
          <textarea
            id="role-create-description"
            className="form-control"
            rows={3}
            value={createDescription}
            onChange={(event) => setCreateDescription(event.target.value)}
            placeholder="What is this role for?"
          />
        </div>
        <Field
          label="Permissions"
          hint="Tick everything this role is allowed to do."
        >
          <PermissionChecklist
            selected={createPermissions}
            onToggle={(permission) =>
              togglePermission(
                permission,
                createPermissions,
                setCreatePermissions,
              )
            }
          />
        </Field>
      </Modal>

      <Modal
        open={editing !== null}
        title={editing ? `Edit role — ${editing.name}` : "Edit role"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button disabled={!editName.trim()} onClick={handleSaveEdit}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="mb-3">
          <label className="form-label" htmlFor="role-name">
            Role name
          </label>
          <input
            id="role-name"
            className="form-control"
            value={editName}
            onChange={(event) => setEditName(event.target.value)}
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="role-description">
            Description
          </label>
          <textarea
            id="role-description"
            className="form-control"
            rows={3}
            value={editDescription}
            onChange={(event) => setEditDescription(event.target.value)}
          />
        </div>
        <Field
          label="Permissions"
          hint="Tick everything this role is allowed to do."
        >
          <PermissionChecklist
            selected={editPermissions}
            onToggle={(permission) =>
              togglePermission(permission, editPermissions, setEditPermissions)
            }
          />
        </Field>
      </Modal>
    </>
  );
}
