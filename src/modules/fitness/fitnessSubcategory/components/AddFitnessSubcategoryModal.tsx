// src/modules/fitness/components/AddFitnessSubcategoryModal.tsx
import React, { useState } from "react";
import { useAppDispatch } from "../../../../store/hooks";
import { addSubcategory } from "../fitnessSubcategorySlice";

const AddFitnessSubcategoryModal = ({ open, onClose }) => {
  if (!open) return null;

  const dispatch = useAppDispatch();
  const [name, setName] = useState("");
  const [mainCategory, setMainCategory] = useState("");
  const [desc, setDesc] = useState("");
  const [programs, setPrograms] = useState("0");
  const [bookings, setBookings] = useState("0");
  const [errors, setErrors] = useState({
    name: "",
    mainCategory: "",
    description: "",
    programs: "",
    bookings: "",
  });

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      name: "",
      mainCategory: "",
      description: "",
      programs: "",
      bookings: "",
    };

    if (!name.trim()) {
      newErrors.name = "Subcategory name is required";
      isValid = false;
    }

    if (!mainCategory.trim()) {
      newErrors.mainCategory = "Main category is required";
      isValid = false;
    }

    if (!desc.trim()) {
      newErrors.description = "Description is required";
      isValid = false;
    }

    const programsNum = parseInt(programs, 10);
    if (isNaN(programsNum) || programsNum < 0) {
      newErrors.programs = "Programs must be a non-negative number";
      isValid = false;
    }

    const bookingsNum = parseInt(bookings, 10);
    if (isNaN(bookingsNum) || bookingsNum < 0) {
      newErrors.bookings = "Bookings must be a non-negative number";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const submit = () => {
    if (!validateForm()) return;

    dispatch(
      addSubcategory({
        id: Date.now().toString(),
        name,
        mainCategory,
        description: desc,
        status: "Active",
        programs: parseInt(programs, 10),
        bookings: parseInt(bookings, 10),
        createdDate: new Date().toISOString().slice(0, 10),
      })
    );

    // Reset form
    setName("");
    setMainCategory("");
    setDesc("");
    setPrograms("0");
    setBookings("0");
    setErrors({
      name: "",
      mainCategory: "",
      description: "",
      programs: "",
      bookings: "",
    });
    onClose();
  };

  const handleClose = () => {
    setName("");
    setMainCategory("");
    setDesc("");
    setPrograms("0");
    setBookings("0");
    setErrors({
      name: "",
      mainCategory: "",
      description: "",
      programs: "",
      bookings: "",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md transform transition-all">
        <div className="bg-[#258440] text-white px-6 py-4 rounded-t-xl">
          <h2 className="text-xl font-semibold">Add New Fitness Subcategory</h2>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subcategory Name
            </label>
            <input
              placeholder="Enter fitness subcategory name"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent transition-all duration-200 ${
                errors.name ? "border-[#D7201A]" : "border-gray-300"
              }`}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-[#D7201A]">{errors.name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Main Category
            </label>
            <select
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent transition-all duration-200 ${
                errors.mainCategory ? "border-[#D7201A]" : "border-gray-300"
              }`}
              value={mainCategory}
              onChange={(e) => setMainCategory(e.target.value)}
            >
              <option value="">Select a main category</option>
              <option value="Mind & Body">Mind & Body</option>
              <option value="Physical Fitness">Physical Fitness</option>
              <option value="Nutrition">Nutrition</option>
              <option value="Sports">Sports</option>
              <option value="Recovery">Recovery</option>
            </select>
            {errors.mainCategory && (
              <p className="mt-1 text-sm text-[#D7201A]">
                {errors.mainCategory}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              placeholder="Enter subcategory description"
              rows={3}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent transition-all duration-200 ${
                errors.description ? "border-[#D7201A]" : "border-gray-300"
              }`}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-[#D7201A]">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Initial Programs Count
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent transition-all duration-200 ${
                  errors.programs ? "border-[#D7201A]" : "border-gray-300"
                }`}
                value={programs}
                onChange={(e) => setPrograms(e.target.value)}
              />
              {errors.programs && (
                <p className="mt-1 text-sm text-[#D7201A]">{errors.programs}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Initial Bookings Count
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent transition-all duration-200 ${
                  errors.bookings ? "border-[#D7201A]" : "border-gray-300"
                }`}
                value={bookings}
                onChange={(e) => setBookings(e.target.value)}
              />
              {errors.bookings && (
                <p className="mt-1 text-sm text-[#D7201A]">{errors.bookings}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button
              onClick={submit}
              className="px-4 py-2 bg-[#258440] text-white rounded-lg hover:bg-[#1E803A] transition-colors duration-200"
            >
              Add Subcategory
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddFitnessSubcategoryModal;
