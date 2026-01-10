// src/modules/fitness/components/FitnessSubcategoryTable.tsx
import React from "react";
import { useAppSelector } from "../../../../store/hooks";
import FitnessSubcategoryRow from "./FitnessSubcategoryRow";

const FitnessSubcategoryTable = () => {
  // Safe state access with fallback
  const subcategories = useAppSelector(
    (s) => s.fitnessSubcategories?.subcategories || []
  );
  const search = useAppSelector((s) => s.fitnessSubcategories?.search || "");

  const filteredSubcategories = subcategories.filter((subcat) =>
    subcat.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left p-4 font-medium text-gray-700">
              Subcategory Name
            </th>
            <th className="text-left p-4 font-medium text-gray-700">
              Main Category
            </th>
            <th className="text-left p-4 font-medium text-gray-700">
              Description
            </th>
            <th className="text-left p-4 font-medium text-gray-700">Status</th>
            <th className="text-left p-4 font-medium text-gray-700">
              Programs
            </th>
            <th className="text-left p-4 font-medium text-gray-700">
              Bookings
            </th>
            <th className="text-left p-4 font-medium text-gray-700">Created</th>
            <th className="text-left p-4 font-medium text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredSubcategories.map((subcat) => (
            <FitnessSubcategoryRow key={subcat.id} subcat={subcat} />
          ))}
        </tbody>
      </table>
      {filteredSubcategories.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No fitness subcategories found
        </div>
      )}
    </div>
  );
};

export default FitnessSubcategoryTable;
