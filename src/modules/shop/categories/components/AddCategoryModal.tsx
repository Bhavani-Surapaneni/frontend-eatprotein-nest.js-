// src/modules/shop/categories/components/AddCategoryModal.tsx
import React from "react";
import { toast } from "react-toastify";
import { useAppDispatch } from "../../../../store/hooks";
import EntityFormModal, { FieldDef } from "../../../../components/common/EntityFormModal";
import { saveCategory } from "../categorySlice";

export const categoryFields: FieldDef[] = [
  { key: "name", label: "Category Name", type: "text", required: true, placeholder: "Enter category name" },
  { key: "image", label: "Category Image", type: "image" },
  { key: "status", label: "Status", type: "status" },
];

const AddCategoryModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const dispatch = useAppDispatch();
  return (
    <EntityFormModal
      open={open}
      title="Add New Category"
      submitLabel="Add Category"
      fields={categoryFields}
      initial={{ name: "", image: "", status: "Active" }}
      onClose={onClose}
      onSubmit={async (v) => {
        await dispatch(saveCategory({ name: v.name.trim(), status: v.status, imageFile: v.imageFile })).unwrap();
        toast.success("Category added");
      }}
    />
  );
};

export default AddCategoryModal;
