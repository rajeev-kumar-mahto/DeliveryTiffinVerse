import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import clsx from "clsx";
import { errorMessage } from "@/lib/api/client";
import { useUiStore } from "@/lib/store/ui";
import {
  toInput,
  userSchema,
  type UserFormValues,
} from "@/features/users/types";
import { useCreateUser } from "@/features/users/hooks";
import { Field, ConfirmModal, Modal } from "@/components/ui/Modal";
import { Stepper, WizardShell } from "@/components/ui/Stepper";
import { Button } from "@/components/ui/primitives";

const steps = [
  { id: "account", label: "Account" },
  { id: "role", label: "Role & status" },
  { id: "review", label: "Review" },
];

const stepFields: (keyof UserFormValues)[][] = [
  ["name", "email"],
  ["roles", "status"],
  [],
];

const emptyValues: UserFormValues = {
  name: "",
  email: "",
  roles: "viewer",
  status: "invited",
};

const roleOptions = ["admin", "manager", "editor", "viewer"];

export function UserWizardModal({
  open,
  onClose,
  onQuickAdd,
}: {
  open: boolean;
  onClose: () => void;
  onQuickAdd?: () => void;
}) {
  const pushToast = useUiStore((state) => state.pushToast);
  const setFormDirty = useUiStore((state) => state.setFormDirty);
  const createUser = useCreateUser();
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const {
    register,
    handleSubmit,
    trigger,
    reset,
    watch,
    formState: { errors, isValid, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    mode: "onChange",
    defaultValues: emptyValues,
  });
  const values = watch();
  useEffect(() => {
    /* The wizard stays mounted while closed (parent always renders it), so
       unmount cleanup never fires — clear the flag explicitly when closed,
       or it stays stuck true and every later sign-out asks first. */
    if (!open) {
      setFormDirty(false);
      return;
    }
    setFormDirty(isDirty);
    return () => setFormDirty(false);
  }, [open, isDirty, setFormDirty]);
  useEffect(() => {
    if (open) {
      reset(emptyValues);
      setStep(0);
      setServerError(null);
    }
  }, [open, reset]);
  if (!open) return null;
  /* Closing a dirty wizard must not silently drop the edits — the user only
     reaches sign-out by closing this modal first, so ask before discarding. */
  const requestClose = () => {
    if (isDirty) setConfirmDiscard(true);
    else onClose();
  };
  const lastStep = step === steps.length - 1;
  const next = async () => {
    const valid = await trigger(stepFields[step] ?? []);
    if (valid) setStep((current) => Math.min(current + 1, steps.length - 1));
  };
  return (
    <>
      <Modal open title="Add user" onClose={requestClose} size="lg">
        <Stepper
          steps={steps}
          current={step}
          onStep={(index) => {
            if (index < step) setStep(index);
          }}
        />
        {serverError && (
          <div className="alert alert-danger" role="alert">
            {serverError}
          </div>
        )}
        <WizardShell
          title={steps[step]?.label ?? ""}
          subtitle={
            lastStep
              ? "Check the details before creating the user."
              : "Fill in this step to continue."
          }
          footer={
            <>
              <span className="d-flex gap-2 align-items-center">
                <Button
                  variant="secondary"
                  onClick={() => setStep((current) => Math.max(current - 1, 0))}
                  disabled={step === 0}
                >
                  Back
                </Button>
                {onQuickAdd && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0"
                    onClick={onQuickAdd}
                  >
                    Quick add instead
                  </button>
                )}
              </span>
              {lastStep ? (
                <Button
                  key="wizard-create"
                  type="submit"
                  form="user-wizard-form"
                  loading={createUser.isPending}
                  disabled={!isValid}
                >
                  Create user
                </Button>
              ) : (
                <Button key="wizard-next" onClick={() => void next()}>
                  Next
                </Button>
              )}
            </>
          }
        >
          <form
            id="user-wizard-form"
            onSubmit={handleSubmit((formValues) => {
              setServerError(null);
              createUser.mutate(toInput(formValues), {
                onSuccess: () => {
                  pushToast({ title: "User added", variant: "success" });
                  onClose();
                },
                onError: (error) => setServerError(errorMessage(error)),
              });
            })}
            noValidate
          >
            {step === 0 && (
              <>
                <Field label="Name" error={errors.name?.message} required>
                  <input
                    className={clsx(
                      "form-control",
                      errors.name && "is-invalid",
                    )}
                    {...register("name")}
                    autoFocus
                  />
                </Field>
                <Field label="Email" error={errors.email?.message} required>
                  <input
                    type="email"
                    className={clsx(
                      "form-control",
                      errors.email && "is-invalid",
                    )}
                    {...register("email")}
                  />
                </Field>
              </>
            )}
            {step === 1 && (
              <>
                <Field label="Role" error={errors.roles?.message} required>
                  <select
                    className={clsx(
                      "form-select",
                      errors.roles && "is-invalid",
                    )}
                    {...register("roles")}
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Status" error={errors.status?.message} required>
                  <select
                    className={clsx(
                      "form-select",
                      errors.status && "is-invalid",
                    )}
                    {...register("status")}
                  >
                    <option value="active">Active</option>
                    <option value="invited">Invited</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </Field>
              </>
            )}
            {step === 2 && (
              <dl className="row mb-0">
                <dt className="col-sm-3">Name</dt>
                <dd className="col-sm-9">{values.name}</dd>
                <dt className="col-sm-3">Email</dt>
                <dd className="col-sm-9">{values.email}</dd>
                <dt className="col-sm-3">Role</dt>
                <dd className="col-sm-9">{values.roles}</dd>
                <dt className="col-sm-3">Status</dt>
                <dd className="col-sm-9">
                  <span className="badge text-bg-primary">{values.status}</span>
                </dd>
              </dl>
            )}
          </form>
        </WizardShell>
      </Modal>
      <ConfirmModal
        open={confirmDiscard}
        elevated
        title="Discard unsaved changes?"
        message="You have unsaved changes in this new user. Discard them?"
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
