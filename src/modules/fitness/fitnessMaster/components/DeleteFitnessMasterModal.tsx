// src/modules/fitness/components/DeleteFitnessMasterModal.tsx
import React from "react";
import { useAppDispatch } from "../../../../store/hooks";
import { deleteFitnessMaster } from "../fitnessMasterSlice";
import { FitnessMaster } from "../fitnessMasterSlice";
import { FiX, FiTrash2 } from "react-icons/fi";

interface DeleteFitnessMasterModalProps {
  fitnessMaster: FitnessMaster;
  onClose: () => void;
}

export default function DeleteFitnessMasterModal({
  fitnessMaster,
  onClose,
}: DeleteFitnessMasterModalProps) {
  const dispatch = useAppDispatch();

  const handleDelete = () => {
    dispatch(deleteFitnessMaster(fitnessMaster.id));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Delete Fitness Program
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <FiTrash2 className="h-6 w-6 text-red-600" />
          </div>

          <div className="flex justify-center mb-4">
            {fitnessMaster.image && (
              <div className="h-20 w-20 rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={fitnessMaster.image}
                  alt={fitnessMaster.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you sure you want to delete this fitness program?
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              This action cannot be undone. This will permanently delete the
              fitness program{" "}
              <span className="font-semibold">{fitnessMaster.name}</span> and
              all its pricing configurations.
            </p>

            <div className="bg-gray-50 p-3 rounded-lg mb-4">
              <div className="text-xs text-gray-600">
                <div className="flex justify-between mb-1">
                  <span>Category:</span>
                  <span className="font-medium">{fitnessMaster.category}</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span>Sub Category:</span>
                  <span className="font-medium">
                    {fitnessMaster.subCategory}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Pricing Options:</span>
                  <span className="font-medium">
                    {fitnessMaster.pricings.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
