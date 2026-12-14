import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import clsx from "clsx";
import { errorMessage } from "@/lib/api/client";
import { useUiStore } from "@/lib/store/ui";
import {
  toFormValues,
  toInput,
  userSchema,
  type User,
  type UserFormValues,
} from "@/features/users/types";
import { useCreateUser, useUpdateUser } from "@/features/users/hooks";
import { Field, ConfirmModal, Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/primitives";

const emptyValues: UserFormValues = {
  name: "",
  email: "",
  roles: "viewer",
  status: "invited",
};

export function UserFormModal({
  user,
  onClose,
}: {
  user: User | "new" | null;
  onClose: () => void;
}) {
  const pushToast = useUiStore((state) => state.pushToast);
  const setFormDirty = useUiStore((state) => state.setFormDirty);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const editing = user && user !== "new" ? user : null;
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    mode: "onChange",
    defaultValues: emptyValues,
  });
  useEffect(() => {
    /* The modal stays mounted while closed (parent always renders it), so
       unmount cleanup never fires — clear the flag explicitly when closed,
       or it stays stuck true and every later sign-out asks first. */
    if (!user) {
      setFormDirty(false);
      return;
    }
    setFormDirty(isDirty);
    return () => setFormDirty(false);
  }, [user, isDirty, setFormDirty]);
  const [prevEditing, setPrevEditing] = useState(editing);
  if (prevEditing !== editing) {
    setPrevEditing(editing);
    reset(editing ? toFormValues(editing) : emptyValues);
    setServerError(null);
  }
  const pending = createUser.isPending || updateUser.isPending;
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  /* Closing a dirty form must not silently drop the edits — the user only
     reaches sign-out by closing this modal first, so ask before discarding. */
  const requestClose = () => {
    if (isDirty) setConfirmDiscard(true);
    else onClose();
  };
  if (!user) return null;
  return (
    <>
      <Modal
        open
        title={editing ? `Edit ${editing.name}` : "Add user"}
        onClose={requestClose}
        footer={
          <>
            <Button variant="secondary" onClick={requestClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="user-form"
              loading={pending}
              disabled={!isValid}
            >
              {editing ? "Save changes" : "Add user"}
            </Button>
          </>
        }
      >
        {serverError && (
          <div className="alert alert-danger" role="alert">
            {serverError}
          </div>
        )}
        <form
          id="user-form"
          onSubmit={handleSubmit((values) => {
            setServerError(null);
            const input = toInput(values);
            if (editing) {
              updateUser.mutate(
                { id: editing.id, input },
                {
                  onSuccess: () => {
                    pushToast({ title: "User updated", variant: "success" });
                    onClose();
                  },
                  onError: (error) => setServerError(errorMessage(error)),
                },
              );
            } else {
              createUser.mutate(input, {
                onSuccess: () => {
                  pushToast({ title: "User added", variant: "success" });
                  onClose();
                },
                onError: (error) => setServerError(errorMessage(error)),
              });
            }
          })}
          noValidate
        >
          <Field label="Name" error={errors.name?.message} required>
            <input
              className={clsx("form-control", errors.name && "is-invalid")}
              {...register("name")}
            />
          </Field>
          <Field label="Email" error={errors.email?.message} required>
            <input
              type="email"
              className={clsx("form-control", errors.email && "is-invalid")}
              {...register("email")}
            />
          </Field>
          <Field
            label="Roles"
            error={errors.roles?.message}
            hint="Comma-separated, e.g. admin, editor."
            required
          >
            <input
              className={clsx("form-control", errors.roles && "is-invalid")}
              {...register("roles")}
            />
          </Field>
          <Field label="Status" error={errors.status?.message} required>
            <select
              className={clsx("form-select", errors.status && "is-invalid")}
              {...register("status")}
            >
              <option value="active">Active</option>
              <option value="invited">Invited</option>
              <option value="suspended">Suspended</option>
            </select>
          </Field>
        </form>
      </Modal>
      <ConfirmModal
        open={confirmDiscard}
        elevated
        title="Discard unsaved changes?"
        message={`You have unsaved changes in this ${editing ? "user" : "new user"}. Discard them?`}
        confirmLabel="Discard changes"
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          onClose();
        }}
      />
    </>
  );
}
