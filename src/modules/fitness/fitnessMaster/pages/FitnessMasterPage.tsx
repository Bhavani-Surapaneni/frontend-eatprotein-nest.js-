// src/modules/fitness/pages/FitnessMasterPage.tsx
import React, { useState, useEffect } from "react";
import { useAppSelector, useAppDispatch } from "../../../../store/hooks";
import {
  fetchFitnessMasters,
  addFitnessMaster,
  editFitnessMaster,
  deleteFitnessMaster,
  addPricing,
  updatePricing,
  deletePricing,
  togglePricingStatus,
  toggleFitnessMasterStatus,
} from "../fitnessMasterSlice";
import FitnessMasterTable from "../components/FitnessMasterTable";
import AddFitnessMasterModal from "../components/AddFitnessMasterModal";
import EditFitnessMasterModal from "../components/EditFitnessMasterModal";
import DeleteFitnessMasterModal from "../components/DeleteFitnessMasterModal";
import {
  FiPlus,
  FiFilter,
  FiDownload,
  FiRefreshCw,
  FiActivity,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiCreditCard,
} from "react-icons/fi";

const FitnessMasterPage = () => {
  const dispatch = useAppDispatch();

  // Safe state access with fallback
  const fitnessMasters = useAppSelector(
    (s) => s.fitnessMasters?.fitnessMasters || []
  );
  const status = useAppSelector((s) => s.fitnessMasters?.status || "idle");
  const error = useAppSelector((s) => s.fitnessMasters?.error || null);

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedFitnessMaster, setSelectedFitnessMaster] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchFitnessMasters());
    }
  }, [status, dispatch]);

  const handleRefresh = () => {
    dispatch(fetchFitnessMasters());
  };

  const handleExport = () => {
    console.log("Exporting fitness masters...");
  };

  const handleEdit = (fitnessMaster) => {
    setSelectedFitnessMaster(fitnessMaster);
    setOpenEdit(true);
  };

  const handleDelete = (fitnessMaster) => {
    setSelectedFitnessMaster(fitnessMaster);
    setOpenDelete(true);
  };

  const handleToggleStatus = (fitnessMaster) => {
    dispatch(toggleFitnessMasterStatus(fitnessMaster.id));
  };

  const handleUpdatePrice = (fitnessMaster, price) => {
    // Find the first pricing and update it
    if (fitnessMaster.pricings.length > 0) {
      const updatedPricing = {
        ...fitnessMaster.pricings[0],
        salePrice: price,
      };
      dispatch(
        updatePricing({
          fitnessMasterId: fitnessMaster.id,
          pricingId: fitnessMaster.pricings[0].id,
          pricing: updatedPricing,
        })
      );
    }
  };

  const handleUpdateImage = (fitnessMaster, imageUrl) => {
    const updatedFitnessMaster = {
      ...fitnessMaster,
      image: imageUrl,
    };
    dispatch(editFitnessMaster(updatedFitnessMaster));
  };

  const handleAddPricing = (fitnessMasterId, pricing) => {
    dispatch(
      addPricing({
        fitnessMasterId,
        pricing,
      })
    );
  };

  const handleUpdatePricing = (fitnessMasterId, pricingId, pricing) => {
    dispatch(
      updatePricing({
        fitnessMasterId,
        pricingId,
        pricing,
      })
    );
  };

  const handleDeletePricing = (fitnessMasterId, pricingId) => {
    dispatch(
      deletePricing({
        fitnessMasterId,
        pricingId,
      })
    );
  };

  const handleTogglePricingStatus = (fitnessMasterId, pricingId) => {
    dispatch(
      togglePricingStatus({
        fitnessMasterId,
        pricingId,
      })
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-xl p-6 md:p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Fitness Master Configuration
              </h1>
              <p className="text-emerald-100 text-lg">
                Manage your fitness programs and credit-based pricing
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
                <span>Add Program</span>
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
                  Total Programs
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {fitnessMasters.length}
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
                  {fitnessMasters.filter((f) => f.status === "active").length}
                </p>
              </div>
              <div className="bg-emerald-100 p-3 rounded-full">
                <FiCheckCircle className="text-emerald-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Inactive</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {fitnessMasters.filter((f) => f.status === "inactive").length}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <FiXCircle className="text-red-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Credits
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {fitnessMasters.reduce((sum, f) => sum + f.credits, 0)}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <FiCreditCard className="text-purple-600 text-xl" />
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
                  Category
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200">
                  <option value="">All Categories</option>
                  <option value="Workouts">Workouts</option>
                  <option value="Yoga & Mindfulness">Yoga & Mindfulness</option>
                  <option value="Diet & Nutrition">Diet & Nutrition</option>
                  <option value="Fitness Programs">Fitness Programs</option>
                  <option value="Gym & Equipment">Gym & Equipment</option>
                  <option value="Personal Training">Personal Training</option>
                  <option value="Sports & Activities">
                    Sports & Activities
                  </option>
                  <option value="Health & Recovery">Health & Recovery</option>
                  <option value="Memberships & Plans">
                    Memberships & Plans
                  </option>
                  <option value="Tracking & Assessments">
                    Tracking & Assessments
                  </option>
                </select>
              </div>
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
                  Credit Value
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200">
                  <option value="">All</option>
                  <option value="1">1 Credit</option>
                  <option value="2">2 Credits</option>
                  <option value="3">3 Credits</option>
                  <option value="4">4 Credits</option>
                  <option value="5">5+ Credits</option>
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

        {/* Table Container */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <FitnessMasterTable
            data={fitnessMasters}
            isLoading={status === "loading"}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleStatus={handleToggleStatus}
            onUpdatePrice={handleUpdatePrice}
            onUpdateImage={handleUpdateImage}
            onAddPricing={handleAddPricing}
            onUpdatePricing={handleUpdatePricing}
            onDeletePricing={handleDeletePricing}
            onTogglePricingStatus={handleTogglePricingStatus}
          />
        </div>
      </div>

      {/* Modals */}
      {openAdd && <AddFitnessMasterModal onClose={() => setOpenAdd(false)} />}

      {openEdit && selectedFitnessMaster && (
        <EditFitnessMasterModal
          fitnessMaster={selectedFitnessMaster}
          onClose={() => {
            setOpenEdit(false);
            setSelectedFitnessMaster(null);
          }}
        />
      )}

      {openDelete && selectedFitnessMaster && (
        <DeleteFitnessMasterModal
          fitnessMaster={selectedFitnessMaster}
          onClose={() => {
            setOpenDelete(false);
            setSelectedFitnessMaster(null);
          }}
        />
      )}
    </div>
  );
};

export default FitnessMasterPage;
