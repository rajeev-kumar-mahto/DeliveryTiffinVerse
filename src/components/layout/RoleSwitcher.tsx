import { Check } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth";
import { logAudit } from "@/lib/audit";
import { permissionsForRoles, rolesMock } from "@/mocks/rolesApi";

/**
 * Switch the current mock session to a different role without logging
 * out: the same user keeps id/name/email/token and the full role list
 * from the backend; only the active role and the effective permissions
 * change. Permissions resolve from the stored role definitions (so edits
 * on the Roles page are honoured) and the sidebar + RequirePermission
 * routes re-render from the auth store immediately. This is the same
 * mechanism /select-role uses (see useAuthStore.selectRole), except the
 * switcher is a demo preview and may pick any role, while selectRole
 * only accepts a role the backend granted. Returns false when there is
 * no session or the role is already active.
 */
export function switchRole(roleName: string): boolean {
  const { user, setUser } = useAuthStore.getState();
  if (!user) return false;
  const matched = rolesMock
    .list()
    .find((role) => role.name.toLowerCase() === roleName.toLowerCase());
  if (!matched) return false;
  if (user.activeRole?.toLowerCase() === matched.name.toLowerCase()) return false;
  const permissions = permissionsForRoles([matched.name]);
  logAudit("Update", `Role switched to ${matched.name}`, user.name);
  setUser({ ...user, activeRole: matched.name, permissions });
  return true;
}

/**
 * Role list for the avatar dropdown menu. Renders <li> rows so it drops
 * straight into the menu <ul>. Items are buttons (keyboard accessible);
 * after a switch the parent closes the menu and returns focus to the
 * avatar button via onAfterSwitch.
 */
export function RoleSwitcherMenu({
  onAfterSwitch,
}: {
  onAfterSwitch?: () => void;
}) {
  const user = useAuthStore((state) => state.user);
  const roles = rolesMock.list();
  const current = user?.activeRole ?? user?.roles[0];
  return (
    <>
      <li>
        <hr className="dropdown-divider" />
      </li>
      <li>
        <div className="px-3 pt-1 pb-1 text-muted small fw-semibold text-uppercase">
          Switch role
        </div>
      </li>
      {roles.map((role) => {
        const active = role.name === current;
        return (
          <li key={role.id}>
            <button
              type="button"
              className="dropdown-item d-flex align-items-center gap-2"
              aria-current={active || undefined}
              disabled={active}
              onClick={() => {
                if (switchRole(role.name)) onAfterSwitch?.();
              }}
            >
              <span
                className="d-inline-flex flex-shrink-0"
                style={{ width: 16 }}
                aria-hidden="true"
              >
                {active && <Check size={16} />}
              </span>
              <span className="flex-grow-1 text-start">{role.name}</span>
              {active && (
                <span className="badge text-bg-primary">Current</span>
              )}
            </button>
          </li>
        );
      })}
    </>
  );
}
