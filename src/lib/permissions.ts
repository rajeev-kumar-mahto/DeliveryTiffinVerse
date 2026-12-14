/**
 * Permission catalog — the single list of every permission in the starter.
 * Pages, the sidebar, the Roles matrix and the mock login all read from
 * here, so a new permission is added in exactly one place.
 *
 * Naming: `<area>.view` for read access, `<area>.create|edit|delete` for
 * record actions, `<area>.manage` for module-level write access and
 * `<area>.send` for sending. The six original names
 * (dashboard.view, users.view, users.edit, products.view, products.edit,
 * settings.view) are unchanged.
 */
export interface PermissionDef {
  id: string;
  label: string;
  group: 'View' | 'Manage';
}

export const PERMISSION_CATALOG: PermissionDef[] = [
  { id: 'dashboard.view', label: 'View dashboard', group: 'View' },
  { id: 'users.view', label: 'View users', group: 'View' },
  { id: 'products.view', label: 'View products', group: 'View' },
  { id: 'email.view', label: 'View email', group: 'View' },
  { id: 'messages.view', label: 'View messages', group: 'View' },
  { id: 'files.view', label: 'View files', group: 'View' },
  { id: 'broadcast.view', label: 'View broadcasts', group: 'View' },
  { id: 'reports.view', label: 'View reports', group: 'View' },
  { id: 'roles.view', label: 'View roles', group: 'View' },
  { id: 'audit-log.view', label: 'View audit log', group: 'View' },
  { id: 'sessions.view', label: 'View sessions', group: 'View' },
  { id: 'notifications.view', label: 'View notifications', group: 'View' },
  { id: 'api-keys.view', label: 'View API keys', group: 'View' },
  { id: 'webhooks.view', label: 'View webhooks', group: 'View' },
  { id: 'components.view', label: 'View components', group: 'View' },
  { id: 'tasks.view', label: 'View tasks', group: 'View' },
  { id: 'exports.view', label: 'View export centre', group: 'View' },
  { id: 'form-builder.view', label: 'View form builder', group: 'View' },
  { id: 'setup.view', label: 'View setup checklist', group: 'View' },
  { id: 'settings.view', label: 'View settings', group: 'View' },
  { id: 'help.view', label: 'View help', group: 'View' },
  { id: 'profile.view', label: 'View profile', group: 'View' },
  { id: 'users.create', label: 'Create users', group: 'Manage' },
  { id: 'users.edit', label: 'Edit users', group: 'Manage' },
  { id: 'users.delete', label: 'Delete users', group: 'Manage' },
  { id: 'products.create', label: 'Create products', group: 'Manage' },
  { id: 'products.edit', label: 'Edit products', group: 'Manage' },
  { id: 'products.delete', label: 'Delete products', group: 'Manage' },
  { id: 'email.manage', label: 'Manage email (compose / send)', group: 'Manage' },
  { id: 'files.manage', label: 'Manage files (upload / delete)', group: 'Manage' },
  { id: 'broadcast.send', label: 'Send broadcasts', group: 'Manage' },
  { id: 'roles.manage', label: 'Manage roles', group: 'Manage' },
  { id: 'tasks.manage', label: 'Manage tasks', group: 'Manage' },
  { id: 'settings.manage', label: 'Change settings', group: 'Manage' },
  { id: 'api-keys.manage', label: 'Manage API keys', group: 'Manage' },
  { id: 'webhooks.manage', label: 'Manage webhooks', group: 'Manage' },
];

export const ALL_PERMISSIONS: string[] = PERMISSION_CATALOG.map((p) => p.id);

export const VIEW_PERMISSIONS: string[] = PERMISSION_CATALOG.filter(
  (p) => p.group === 'View',
).map((p) => p.id);

/** Every view permission except settings and setup — the view-only baseline. */
export const VIEW_ONLY_PERMISSIONS: string[] = VIEW_PERMISSIONS.filter(
  (p) => p !== 'settings.view' && p !== 'setup.view',
);

export function permissionLabel(id: string): string {
  return PERMISSION_CATALOG.find((p) => p.id === id)?.label ?? id;
}
