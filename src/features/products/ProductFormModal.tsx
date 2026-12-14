import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import clsx from "clsx";
import { errorMessage } from "@/lib/api/client";
import { useUiStore } from "@/lib/store/ui";
import {
  productSchema,
  toFormValues,
  type Product,
  type ProductFormValues,
} from "@/features/products/types";
import { useCreateProduct, useUpdateProduct } from "@/features/products/hooks";
import { Field, ConfirmModal, Modal } from "@/components/ui/Modal";
import { SearchableSelect, TagsSelect } from "@/components/ui/inputs";
import { Button } from "@/components/ui/primitives";

const emptyValues: ProductFormValues = {
  name: "",
  sku: "",
  price: 0,
  stock: 0,
  category: "",
  status: "draft",
};

export function ProductFormModal({
  product,
  onClose,
}: {
  product: Product | "new" | null;
  onClose: () => void;
}) {
  const pushToast = useUiStore((state) => state.pushToast);
  const setFormDirty = useUiStore((state) => state.setFormDirty);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const editing = product && product !== "new" ? product : null;
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    mode: "onChange",
    defaultValues: emptyValues,
  });
  const categoryValue = watch("category");
  const tagsValue = watch("tags") ?? [];
  useEffect(() => {
    /* The modal stays mounted while closed (parent always renders it), so
       unmount cleanup never fires — clear the flag explicitly when closed,
       or it stays stuck true and every later sign-out asks first. */
    if (!product) {
      setFormDirty(false);
      return;
    }
    setFormDirty(isDirty);
    return () => setFormDirty(false);
  }, [product, isDirty, setFormDirty]);
  const [prevEditing, setPrevEditing] = useState(editing);
  if (prevEditing !== editing) {
    setPrevEditing(editing);
    reset(editing ? toFormValues(editing) : emptyValues);
    setServerError(null);
  }
  const pending = createProduct.isPending || updateProduct.isPending;
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  /* Closing a dirty form must not silently drop the edits — the user only
     reaches sign-out by closing this modal first, so ask before discarding. */
  const requestClose = () => {
    if (isDirty) setConfirmDiscard(true);
    else onClose();
  };
  if (!product) return null;
  return (
    <>
      <Modal
        open
        title={editing ? `Edit ${editing.name}` : "Add product"}
        onClose={requestClose}
        footer={
          <>
            <Button variant="secondary" onClick={requestClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="product-form"
              loading={pending}
              disabled={!isValid}
            >
              {editing ? "Save changes" : "Add product"}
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
          id="product-form"
          onSubmit={handleSubmit((values) => {
            setServerError(null);
            if (editing) {
              updateProduct.mutate(
                { id: editing.id, input: values },
                {
                  onSuccess: () => {
                    pushToast({ title: "Product updated", variant: "success" });
                    onClose();
                  },
                  onError: (error) => setServerError(errorMessage(error)),
                },
              );
            } else {
              createProduct.mutate(values, {
                onSuccess: () => {
                  pushToast({ title: "Product added", variant: "success" });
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
          <div className="row">
            <div className="col-6">
              <Field label="SKU" error={errors.sku?.message} required>
                <input
                  className={clsx("form-control", errors.sku && "is-invalid")}
                  {...register("sku")}
                />
              </Field>
            </div>
            <div className="col-6">
              <SearchableSelect
                label="Category"
                value={categoryValue}
                options={["Hardware", "Accessories", "Software"].map((c) => ({
                  value: c,
                  label: c,
                  group: "Categories",
                }))}
                onChange={(value) =>
                  setValue("category", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                error={errors.category?.message}
              />
            </div>
          </div>
          <div className="row">
            <div className="col-6">
              <Field label="Price (USD)" error={errors.price?.message} required>
                <input
                  type="number"
                  step="0.01"
                  className={clsx("form-control", errors.price && "is-invalid")}
                  {...register("price", { valueAsNumber: true })}
                />
              </Field>
            </div>
            <div className="col-6">
              <Field label="Stock" error={errors.stock?.message} required>
                <input
                  type="number"
                  className={clsx("form-control", errors.stock && "is-invalid")}
                  {...register("stock", { valueAsNumber: true })}
                />
              </Field>
            </div>
          </div>
          <Field label="Status" error={errors.status?.message} required>
            <select
              className={clsx("form-select", errors.status && "is-invalid")}
              {...register("status")}
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>
          </Field>
          <TagsSelect
            label="Tags"
            value={tagsValue}
            onChange={(value) =>
              setValue("tags", value, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            max={8}
            error={errors.tags?.message}
          />
        </form>
      </Modal>
      <ConfirmModal
        open={confirmDiscard}
        elevated
        title="Discard unsaved changes?"
        message={`You have unsaved changes in this ${editing ? "product" : "new product"}. Discard them?`}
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
