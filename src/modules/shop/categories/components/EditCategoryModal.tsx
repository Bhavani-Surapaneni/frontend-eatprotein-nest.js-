// src/modules/shop/categories/components/EditCategoryModal.tsx
import React from "react";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import EntityFormModal from "../../../../components/common/EntityFormModal";
import { saveCategory } from "../categorySlice";
import { categoryFields } from "./AddCategoryModal";

const EditCategoryModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const cat = useAppSelector((s) => s.categories.selectedCategory);
  const dispatch = useAppDispatch();
  if (!cat) return null;
  return (
    <EntityFormModal
      open={open}
      title="Edit Category"
      submitLabel="Save Changes"
      fields={categoryFields}
      initial={{ name: cat.name, image: cat.image, status: cat.status }}
      onClose={onClose}
      onSubmit={async (v) => {
        await dispatch(saveCategory({ id: cat.id, name: v.name.trim(), status: v.status, imageFile: v.imageFile })).unwrap();
        toast.success("Category updated");
      }}
    />
  );
};

export default EditCategoryModal;
