// src/modules/fitness/pages/FitnessSubcategoriesPage.tsx
import React, { useState } from "react";
import { useAppSelector, useAppDispatch } from "../../../../store/hooks";
import { setSearch } from "../fitnessSubcategorySlice";
import FitnessSubcategoryTable from "../components/FitnessSubcategoryTable";
import AddFitnessSubcategoryModal from "../components/AddFitnessSubcategoryModal";
import {
  FiPlus,
  FiFilter,
  FiDownload,
  FiRefreshCw,
  FiActivity,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiBookOpen,
} from "react-icons/fi";

const FitnessSubcategoriesPage = () => {
  const dispatch = useAppDispatch();

  // Safe state access with fallback
  const search = useAppSelector((s) => s.fitnessSubcategories?.search || "");
  const subcategories = useAppSelector(
    (s) => s.fitnessSubcategories?.subcategories || []
  );

  const [openAdd, setOpenAdd] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const handleRefresh = () => {
    console.log("Refreshing fitness subcategories...");
  };

  const handleExport = () => {
    console.log("Exporting fitness subcategories...");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-xl p-6 md:p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Fitness Subcategories Management
              </h1>
              <p className="text-emerald-100 text-lg">
                Manage your fitness program subcategories efficiently
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
                title="Refresh"
              >
                <FiRefreshCw className="text-lg" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
                title="Export"
              >
                <FiDownload className="text-lg" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 ${
                  showFilters ? "bg-white/30" : "bg-white/20"
                } backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2`}
                title="Filters"
              >
                <FiFilter className="text-lg" />
                <span className="hidden sm:inline">Filters</span>
              </button>
              <button
                onClick={() => setOpenAdd(true)}
                className="px-4 py-2 bg-white text-emerald-700 font-medium rounded-lg hover:bg-emerald-50 transition-all duration-200 shadow-md flex items-center gap-2"
              >
                <FiPlus className="text-lg" />
                <span>Add Subcategory</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Subcategories
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {subcategories.length}
                </p>
              </div>
              <div className="bg-emerald-100 p-3 rounded-full">
                <FiActivity className="text-emerald-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Active</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {subcategories.filter((c) => c.status === "Active").length}
                </p>
              </div>
              <div className="bg-emerald-100 p-3 rounded-full">
                <FiCheckCircle className="text-emerald-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Programs
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {subcategories.reduce((sum, cat) => sum + cat.programs, 0)}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <FiCalendar className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Bookings
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {subcategories.reduce((sum, cat) => sum + cat.bookings, 0)}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <FiBookOpen className="text-purple-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 transform transition-all duration-300 ease-in-out animate-fadeIn">
            <div className="flex items-center mb-4">
              <FiFilter className="text-gray-500 mr-2" />
              <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200">
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Main Category
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200">
                  <option value="">All Categories</option>
                  <option value="mind-body">Mind & Body</option>
                  <option value="physical-fitness">Physical Fitness</option>
                  <option value="nutrition">Nutrition</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Programs Range
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200">
                  <option value="">All</option>
                  <option value="0-10">0-10</option>
                  <option value="11-30">11-30</option>
                  <option value="31-50">31-50</option>
                  <option value="50+">50+</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end mt-4 gap-2">
              <button className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                Reset
              </button>
              <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200">
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Search and Table Container */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search fitness subcategories..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                  value={search}
                  onChange={(e) => dispatch(setSearch(e.target.value))}
                />
              </div>
            </div>
          </div>
          <FitnessSubcategoryTable />
        </div>
      </div>

      <AddFitnessSubcategoryModal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
      />
    </div>
  );
};

export default FitnessSubcategoriesPage;
