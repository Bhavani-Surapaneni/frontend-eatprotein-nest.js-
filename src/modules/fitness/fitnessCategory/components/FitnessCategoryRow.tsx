// src/modules/fitness/components/FitnessCategoryRow.tsx
import React, { useState } from "react";
import {
  FitnessCategory,
  setSelectedCategory,
  updateCategory,
} from "../fitnessCategorySlice";
import { showConfirmationModal } from "../../../../store/slices/uiSlice";
import { useAppDispatch } from "../../../../store/hooks";
import EditFitnessCategoryModal from "./EditFitnessCategoryModal";
import DeleteFitnessCategoryModal from "./DeleteFitnessCategoryModal";
import ImageUpload from "../../../../components/common/ImageUpload";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

const FitnessCategoryRow = ({ cat }: { cat: FitnessCategory }) => {
  const dispatch = useAppDispatch();

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const openEditModal = () => {
    dispatch(setSelectedCategory(cat));
    setOpenEdit(true);
  };

  const openDeleteModal = () => {
    dispatch(setSelectedCategory(cat));
    setOpenDelete(true);
  };

  // ✅ CONFIRMATION-BASED STATUS TOGGLE
  const handleToggleStatus = () => {
    const newStatus = cat.status === "Active" ? "Inactive" : "Active";
    const actionText = newStatus === "Active" ? "activate" : "deactivate";

    dispatch(
      showConfirmationModal({
        title: "Confirm Status Change",
        message: `Are you sure you want to ${actionText} the fitness category "${cat.name}"?`,
        confirmButtonText: `Yes, ${actionText}`,
        onConfirm: () => {
          dispatch(
            updateCategory({
              ...cat,
              status: newStatus,
            })
          );
        },
      })
    );
  };

  const handleImageChange = (imageUrl: string) => {
    dispatch(
      updateCategory({
        ...cat,
        image: imageUrl,
      })
    );
  };

  return (
    <>
      <tr className="border-t hover:bg-gray-50 transition-colors">
        <td className="p-4">
          <ImageUpload
            initialImage={cat.image}
            onImageChange={handleImageChange}
            size="sm"
          />
        </td>

        <td className="p-4 font-medium">{cat.name}</td>

        <td className="p-4 truncate max-w-xs">{cat.description}</td>

        {/* ✅ TOGGLE WITH CONFIRMATION */}
        <td className="p-4">
          <button
            onClick={handleToggleStatus}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            style={{
              backgroundColor: cat.status === "Active" ? "#10b981" : "#ef4444",
            }}
          >
            <span
              className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              style={{
                transform:
                  cat.status === "Active"
                    ? "translateX(1.25rem)"
                    : "translateX(0.25rem)",
              }}
            />
          </button>
        </td>

        <td className="p-4">{cat.programs}</td>
        <td className="p-4">{cat.createdDate}</td>

        <td className="p-4">
          <div className="flex gap-2">
            <button
              onClick={openEditModal}
              className="p-2 rounded-lg bg-[#258440] text-white"
            >
              <FiEdit2 />
            </button>
            <button
              onClick={openDeleteModal}
              className="p-2 rounded-lg bg-[#D7201A] text-white"
            >
              <FiTrash2 />
            </button>
          </div>
        </td>
      </tr>

      <EditFitnessCategoryModal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
      />
      <DeleteFitnessCategoryModal
        open={openDelete}
        onClose={() => setOpenDelete(false)}
      />
    </>
  );
};

export default FitnessCategoryRow;
