import React from "react";
import { toast } from "react-toastify";
import { useAppDispatch } from "../../../../store/hooks";
import EntityFormModal from "../../../../components/common/EntityFormModal";
import { saveSubCategory, SubCategory } from "../subCategoriesSlice";
import { useSubCategoryFields } from "./AddSubCategoryModal";

const EditSubCategoryModal = ({ open, onClose, data }: { open: boolean; onClose: () => void; data: SubCategory | null }) => {
  const dispatch = useAppDispatch();
  const fields = useSubCategoryFields(open);
  if (!data) return null;
  return (
    <EntityFormModal
      open={open}
      title="Edit Sub Category"
      submitLabel="Save Changes"
      fields={fields}
      initial={{ name: data.name, categoryId: data.categoryId, image: data.image, status: data.status }}
      onClose={onClose}
      onSubmit={async (v) => {
        await dispatch(
          saveSubCategory({ id: data.id, name: v.name.trim(), categoryId: v.categoryId, status: v.status, imageFile: v.imageFile }),
        ).unwrap();
        toast.success("Sub category updated");
      }}
    />
  );
};

export default EditSubCategoryModal;
