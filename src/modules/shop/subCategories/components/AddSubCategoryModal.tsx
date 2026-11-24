import React, { useEffect } from "react";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import EntityFormModal, { FieldDef } from "../../../../components/common/EntityFormModal";
import { fetchCategories } from "../../categories/categorySlice";
import { saveSubCategory } from "../subCategoriesSlice";

/** Form fields; the parent-category list comes from the categories slice. */
export function useSubCategoryFields(open: boolean): FieldDef[] {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((s) => s.categories.categories);
  const status = useAppSelector((s) => s.categories.status);
  useEffect(() => {
    if (open && status === "idle") dispatch(fetchCategories());
  }, [open, status, dispatch]);
  return [
    { key: "name", label: "Sub Category Name", type: "text", required: true, placeholder: "Enter sub category name" },
    {
      key: "categoryId",
      label: "Main Category",
      type: "select",
      required: true,
      options: categories.map((c) => ({ value: c.id, label: c.name })),
    },
    { key: "image", label: "Image", type: "image" },
    { key: "status", label: "Status", type: "status" },
  ];
}

const AddSubCategoryModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const dispatch = useAppDispatch();
  const fields = useSubCategoryFields(open);
  return (
    <EntityFormModal
      open={open}
      title="Add Sub Category"
      submitLabel="Add Sub Category"
      fields={fields}
      initial={{ name: "", categoryId: "", image: "", status: "Active" }}
      onClose={onClose}
      onSubmit={async (v) => {
        await dispatch(saveSubCategory({ name: v.name.trim(), categoryId: v.categoryId, status: v.status, imageFile: v.imageFile })).unwrap();
        toast.success("Sub category added");
      }}
    />
  );
};

export default AddSubCategoryModal;
