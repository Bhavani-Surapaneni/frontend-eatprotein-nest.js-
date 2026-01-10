// src/modules/fitness/components/FitnessSubcategoryRow.tsx
import React, { useState } from "react";
import {
  FitnessSubcategory,
  setSelectedSubcategory,
  updateSubcategory,
} from "../fitnessSubcategorySlice";
import { showConfirmationModal } from "../../../../store/slices/uiSlice";
import { useAppDispatch } from "../../../../store/hooks";
import EditFitnessSubcategoryModal from "./EditFitnessSubcategoryModal";
import DeleteFitnessSubcategoryModal from "./DeleteFitnessSubcategoryModal";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

const FitnessSubcategoryRow = ({ subcat }: { subcat: FitnessSubcategory }) => {
  const dispatch = useAppDispatch();

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const openEditModal = () => {
    dispatch(setSelectedSubcategory(subcat));
    setOpenEdit(true);
  };

  const openDeleteModal = () => {
    dispatch(setSelectedSubcategory(subcat));
    setOpenDelete(true);
  };

  // ✅ CONFIRMATION-BASED STATUS TOGGLE
  const handleToggleStatus = () => {
    const newStatus = subcat.status === "Active" ? "Inactive" : "Active";
    const actionText = newStatus === "Active" ? "activate" : "deactivate";

    dispatch(
      showConfirmationModal({
        title: "Confirm Status Change",
        message: `Are you sure you want to ${actionText} the fitness subcategory "${subcat.name}"?`,
        confirmButtonText: `Yes, ${actionText}`,
        onConfirm: () => {
          dispatch(
            updateSubcategory({
              ...subcat,
              status: newStatus,
            })
          );
        },
      })
    );
  };

  return (
    <>
      <tr className="border-t hover:bg-gray-50 transition-colors">
        <td className="p-4 font-medium">{subcat.name}</td>
        <td className="p-4">
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium">
            {subcat.mainCategory}
          </span>
        </td>
        <td className="p-4 truncate max-w-xs">{subcat.description}</td>

        {/* ✅ TOGGLE WITH CONFIRMATION */}
        <td className="p-4">
          <button
            onClick={handleToggleStatus}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            style={{
              backgroundColor:
                subcat.status === "Active" ? "#10b981" : "#ef4444",
            }}
          >
            <span
              className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              style={{
                transform:
                  subcat.status === "Active"
                    ? "translateX(1.25rem)"
                    : "translateX(0.25rem)",
              }}
            />
          </button>
        </td>

        <td className="p-4">{subcat.programs}</td>
        <td className="p-4">{subcat.bookings}</td>
        <td className="p-4">{subcat.createdDate}</td>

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

      <EditFitnessSubcategoryModal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
      />
      <DeleteFitnessSubcategoryModal
        open={openDelete}
        onClose={() => setOpenDelete(false)}
      />
    </>
  );
};

export default FitnessSubcategoryRow;
