// src/modules/fitness/components/FitnessMasterTable.tsx
import React, { useState, useMemo } from "react";
import { FitnessMaster, FitnessPricing } from "../fitnessMasterSlice";
import { showConfirmationModal } from "../../../../store/slices/uiSlice";
import { useAppDispatch } from "../../../../store/hooks";
import {
  FiEdit2,
  FiTrash2,
  FiPackage,
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiToggleLeft,
  FiToggleRight,
  FiCreditCard,
  FiImage,
} from "react-icons/fi";
import Pagination from "../../../../components/common/Pagination";
// import AddPriceModal from "./AddFitnessPriceModal";

interface FitnessMasterTableProps {
  data: FitnessMaster[];
  isLoading: boolean;
  onEdit: (fitnessMaster: FitnessMaster) => void;
  onDelete: (fitnessMaster: FitnessMaster) => void;
  onToggleStatus: (fitnessMaster: FitnessMaster) => void;
  onUpdatePrice: (fitnessMaster: FitnessMaster, price: number) => void;
  onUpdateImage?: (fitnessMaster: FitnessMaster, imageUrl: string) => void;
  onAddPricing: (
    fitnessMasterId: string,
    pricing: Omit<FitnessPricing, "id">
  ) => void;
  onUpdatePricing: (
    fitnessMasterId: string,
    pricingId: string,
    pricing: FitnessPricing
  ) => void;
  onDeletePricing: (fitnessMasterId: string, pricingId: string) => void;
  onTogglePricingStatus: (fitnessMasterId: string, pricingId: string) => void;
}

export default function FitnessMasterTable({
  data,
  isLoading,
  onEdit,
  onDelete,
  onUpdatePrice,
  onUpdateImage,
  onToggleStatus,
  onAddPricing,
  onUpdatePricing,
  onDeletePricing,
  onTogglePricingStatus,
}: FitnessMasterTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [expandedFitnessMaster, setExpandedFitnessMaster] = useState<
    string | null
  >(null);
  const [showAddPriceModal, setShowAddPriceModal] = useState(false);
  const [showEditPriceModal, setShowEditPriceModal] = useState(false);
  const [selectedFitnessMaster, setSelectedFitnessMaster] =
    useState<FitnessMaster | null>(null);
  const [selectedPricing, setSelectedPricing] = useState<FitnessPricing | null>(
    null
  );
  const [expandedPricing, setExpandedPricing] = useState<{
    [key: string]: boolean;
  }>({});
  const dispatch = useAppDispatch();

  // Memoized pagination calculations
  const paginationData = useMemo(() => {
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);

    return {
      totalItems,
      totalPages,
      indexOfFirstItem,
      indexOfLastItem,
      currentItems,
    };
  }, [data, currentPage, itemsPerPage]);

  // Helper functions
  const togglePricingExpansion = (fitnessMasterId: string) => {
    setExpandedPricing((prev) => ({
      ...prev,
      [fitnessMasterId]: !prev[fitnessMasterId],
    }));
  };

  const toggleFitnessMasterExpansion = (fitnessMasterId: string) => {
    setExpandedFitnessMaster((prev) =>
      prev === fitnessMasterId ? null : fitnessMasterId
    );
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleToggleStatusWithConfirm = (fitnessMaster: FitnessMaster) => {
    const newStatus = fitnessMaster.status === "active" ? "inactive" : "active";
    const actionText = newStatus === "active" ? "activate" : "deactivate";

    dispatch(
      showConfirmationModal({
        title: "Confirm Status Change",
        message: `Are you sure you want to ${actionText} this fitness program?`,
        confirmButtonText: `Yes, ${actionText}`,
        onConfirm: () => onToggleStatus(fitnessMaster),
      })
    );
  };

  // Modal handlers
  const openAddPriceModal = (fitnessMaster: FitnessMaster) => {
    setSelectedFitnessMaster(fitnessMaster);
    setShowAddPriceModal(true);
  };

  const openEditPriceModal = (
    fitnessMaster: FitnessMaster,
    pricing: FitnessPricing
  ) => {
    setSelectedFitnessMaster(fitnessMaster);
    setSelectedPricing(pricing);
    setShowEditPriceModal(true);
  };

  const closeAddPriceModal = () => {
    setShowAddPriceModal(false);
    setSelectedFitnessMaster(null);
  };

  const closeEditPriceModal = () => {
    setShowEditPriceModal(false);
    setSelectedFitnessMaster(null);
    setSelectedPricing(null);
  };

  const handleAddPricing = (newPricing: Omit<FitnessPricing, "id">) => {
    if (selectedFitnessMaster) {
      onAddPricing(selectedFitnessMaster.id, newPricing);
      closeAddPriceModal();
    }
  };

  const handleEditPricing = (updatedPricing: FitnessPricing) => {
    if (selectedFitnessMaster && selectedPricing) {
      onUpdatePricing(
        selectedFitnessMaster.id,
        selectedPricing.id,
        updatedPricing
      );
      closeEditPriceModal();
    }
  };

  const handleDeletePricing = (fitnessMasterId: string, pricingId: string) => {
    dispatch(
      showConfirmationModal({
        title: "Confirm Delete",
        message: "Are you sure you want to delete this pricing?",
        confirmButtonText: "Delete",
        onConfirm: () => onDeletePricing(fitnessMasterId, pricingId),
      })
    );
  };

  const handleTogglePricingStatus = (
    fitnessMasterId: string,
    pricingId: string
  ) => {
    onTogglePricingStatus(fitnessMasterId, pricingId);
  };

  // Credit calculation functions
  const calculateCreditInfo = (fitnessMaster: FitnessMaster) => {
    const creditValue = fitnessMaster.creditValue || 50;
    const credits = fitnessMaster.credits || 1;
    const totalValue = creditValue * credits;

    return {
      creditValue,
      credits,
      totalValue,
      valuePerCredit: creditValue,
    };
  };

  const calculatePricingInCredits = (
    salePrice: number,
    creditValue: number
  ) => {
    return Math.ceil(salePrice / creditValue);
  };

  const getCreditIcon = (creditValue: number) => {
    if (creditValue >= 200) return <FiTrendingUp className="text-purple-500" />;
    if (creditValue <= 50) return <FiTrendingDown className="text-green-500" />;
    return <FiMinus className="text-yellow-500" />;
  };

  // Pricing card component for better code organization
  const PricingCard = ({
    pricing,
    creditValue,
    fitnessMasterId,
  }: {
    pricing: FitnessPricing;
    creditValue: number;
    fitnessMasterId: string;
  }) => {
    const creditsNeeded = calculatePricingInCredits(
      pricing.salePrice,
      creditValue
    );

    return (
      <div
        className={`p-2 rounded border ${
          pricing.status
            ? "bg-white border-gray-200"
            : "bg-gray-50 border-gray-100"
        }`}
      >
        <div className="flex justify-between items-center">
          <div className="text-sm font-medium text-gray-800">
            {pricing.subCategory}
          </div>
          <div className="flex items-center">
            <span className="text-sm text-gray-600">₹{pricing.salePrice}</span>
            {pricing.offerPercentage > 0 && (
              <span className="ml-1 px-1 py-0.5 text-xs text-emerald-600 font-medium bg-emerald-50 rounded">
                {pricing.offerPercentage}%
              </span>
            )}
          </div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-0.5">
          <span>TP:₹{pricing.trainerPrice}</span>
          <span>AP:{pricing.appPercentage}%</span>
          <span>ASP:₹{pricing.appAmount}</span>
          <span className="flex items-center">
            <FiCreditCard className="mr-1" />
            {creditsNeeded} cr
          </span>
        </div>
      </div>
    );
  };

  // Expanded pricing card component
  const ExpandedPricingCard = ({
    pricing,
    creditValue,
    fitnessMasterId,
  }: {
    pricing: FitnessPricing;
    creditValue: number;
    fitnessMasterId: string;
  }) => {
    const creditsNeeded = calculatePricingInCredits(
      pricing.salePrice,
      creditValue
    );

    return (
      <div
        className={`p-4 rounded-lg border ${
          pricing.status
            ? "bg-white border-gray-200"
            : "bg-gray-50 border-gray-100"
        }`}
      >
        <div className="flex justify-between items-start mb-3">
          <div>
            <span className="font-medium text-gray-800">
              {pricing.subCategory}
            </span>
            <div className="flex items-center mt-1">
              <span className="text-sm text-gray-500">
                ₹{pricing.trainerPrice} → ₹{pricing.salePrice}
              </span>
              {pricing.offerPercentage > 0 && (
                <span className="ml-2 text-sm text-emerald-600 font-medium">
                  {pricing.offerPercentage}% off
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() =>
                handleTogglePricingStatus(fitnessMasterId, pricing.id)
              }
              className="flex items-center justify-center"
            >
              {pricing.status ? (
                <FiToggleRight className="h-5 w-5 text-emerald-500" />
              ) : (
                <FiToggleLeft className="h-5 w-5 text-gray-400" />
              )}
            </button>
            {/* <button
              // onClick={() =>
              //   openEditPriceModal(
              //     data.find((fm) => fm.id === fitnessMasterId)!,
              //     pricing
              //   )
              // }
              onClick={() => onEdit(fitnessMaster)}
              className="p-1 text-green-600 hover:text-green-800 transition-colors duration-150"
            >
              <FiEdit2 className="h-4 w-4" />
            </button> */}
            <button
              onClick={() => handleDeletePricing(fitnessMasterId, pricing.id)}
              className="p-1 text-red-600 hover:text-red-800 transition-colors duration-150"
            >
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">APP %:</span>
            <span className="font-medium">
              {pricing.appPercentage}% (Margin)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Profit Amount:</span>
            <span className="font-medium">₹{pricing.appAmount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Credits Needed:</span>
            <span className="font-medium flex items-center">
              <FiCreditCard className="mr-1" />
              {creditsNeeded}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Value per Credit:</span>
            <span className="font-medium">
              ₹{(pricing.salePrice / creditsNeeded).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20 bg-white rounded-xl shadow-lg">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          <p className="mt-4 text-gray-600">Loading fitness programs...</p>
        </div>
      </div>
    );
  }

  const {
    totalItems,
    totalPages,
    indexOfFirstItem,
    indexOfLastItem,
    currentItems,
  } = paginationData;

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">
              Fitness Master Programs ({data.length})
            </h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>
                Showing {indexOfFirstItem + 1}-
                {Math.min(indexOfLastItem, totalItems)} of {totalItems}
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Id
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sub Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credits
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pricing
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="bg-gray-100 p-4 rounded-full mb-4">
                        <FiPackage className="h-12 w-12 text-gray-400" />
                      </div>
                      <h3 className="mt-2 text-lg font-medium text-gray-900">
                        No fitness programs found
                      </h3>
                      <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                        Get started by adding a new fitness program
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentItems.map((fitnessMaster) => {
                  const creditInfo = calculateCreditInfo(fitnessMaster);
                  return (
                    <React.Fragment key={fitnessMaster.id}>
                      <tr className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {fitnessMaster.id.split("-")[1]}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {fitnessMaster.image ? (
                              <img
                                src={fitnessMaster.image}
                                alt="Program"
                                className="h-12 w-12 rounded-lg object-cover shadow-sm"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                <FiImage className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-800">
                            {fitnessMaster.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                            {fitnessMaster.subCategory}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getCreditIcon(creditInfo.creditValue)}
                            <span className="ml-2 text-sm font-medium text-gray-900">
                              ₹{creditInfo.creditValue}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <FiCreditCard className="text-purple-600 mr-2" />
                            <span className="text-sm font-medium text-gray-900">
                              {creditInfo.credits}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">
                              ₹{creditInfo.totalValue}
                            </div>
                            <div className="text-xs text-gray-500">
                              (₹{creditInfo.valuePerCredit}/credit)
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex flex-col space-y-2">
                            <div className="space-y-2">
                              {fitnessMaster.pricings.length > 0 ? (
                                <>
                                  {fitnessMaster.pricings
                                    .slice(
                                      0,
                                      expandedPricing[fitnessMaster.id]
                                        ? fitnessMaster.pricings.length
                                        : 1
                                    )
                                    .map((pricing) => (
                                      <PricingCard
                                        key={pricing.id}
                                        pricing={pricing}
                                        creditValue={creditInfo.creditValue}
                                        fitnessMasterId={fitnessMaster.id}
                                      />
                                    ))}
                                  {fitnessMaster.pricings.length > 1 && (
                                    <button
                                      onClick={() =>
                                        togglePricingExpansion(fitnessMaster.id)
                                      }
                                      className="flex items-center justify-center w-full py-1 text-xs text-emerald-600 hover:text-emerald-800 font-medium bg-emerald-50 hover:bg-emerald-100 rounded transition-colors"
                                    >
                                      {expandedPricing[fitnessMaster.id] ? (
                                        <>
                                          <FiChevronUp className="mr-1" />
                                          Show Less (
                                          {fitnessMaster.pricings.length -
                                            1}{" "}
                                          more)
                                        </>
                                      ) : (
                                        <>
                                          <FiChevronDown className="mr-1" />+
                                          {fitnessMaster.pricings.length - 1}{" "}
                                          more
                                        </>
                                      )}
                                    </button>
                                  )}
                                </>
                              ) : (
                                <div className="p-2 rounded border border-gray-200 bg-gray-50 text-center">
                                  <p className="text-xs text-gray-500">
                                    No pricing options
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center">
                              <button
                                onClick={() =>
                                  toggleFitnessMasterExpansion(fitnessMaster.id)
                                }
                                className="flex items-center gap-2 mr-3 transition text-sm font-medium"
                              >
                                {expandedFitnessMaster === fitnessMaster.id ? (
                                  <FiChevronUp className="h-5 w-5 text-emerald-600" />
                                ) : (
                                  <FiChevronDown className="h-5 w-5 text-rose-600" />
                                )}
                              </button>
                              <button
                                // onClick={() => openAddPriceModal(fitnessMaster)}
                                onClick={() => onEdit(fitnessMaster)}
                                className="text-green-600 hover:text-green-900 mr-3"
                              >
                                <FiPlus className="h-5 w-5" />
                              </button>
                              <span className="text-xs text-gray-500">
                                {fitnessMaster.pricings.length} pricing options
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <button
                              onClick={() =>
                                handleToggleStatusWithConfirm(fitnessMaster)
                              }
                              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                              style={{
                                backgroundColor:
                                  fitnessMaster.status === "active"
                                    ? "#10b981"
                                    : "#ef4444",
                              }}
                            >
                              <span
                                className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                                style={{
                                  transform:
                                    fitnessMaster.status === "active"
                                      ? "translateX(1.25rem)"
                                      : "translateX(0.25rem)",
                                }}
                              />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => onEdit(fitnessMaster)}
                              className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors duration-150"
                              title="Edit"
                            >
                              <FiEdit2 className="text-lg" />
                            </button>
                            <button
                              onClick={() => onDelete(fitnessMaster)}
                              className="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors duration-150"
                              title="Delete"
                            >
                              <FiTrash2 className="text-lg" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedFitnessMaster === fitnessMaster.id && (
                        <tr>
                          <td colSpan={10} className="px-6 py-4 bg-gray-50">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {fitnessMaster.pricings.map((pricing) => (
                                <ExpandedPricingCard
                                  key={pricing.id}
                                  pricing={pricing}
                                  creditValue={creditInfo.creditValue}
                                  fitnessMasterId={fitnessMaster.id}
                                />
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              totalItems={totalItems}
              perPage={itemsPerPage}
            />
          </div>
        )}
      </div>

      {/* Add Price Modal */}
      {/* {showAddPriceModal && selectedFitnessMaster && (
        <AddPriceModal
          fitnessMaster={selectedFitnessMaster}
          onClose={closeAddPriceModal}
          onAddPricing={handleAddPricing}
        />
      )} */}

      {/* Edit Price Modal */}
      {/* {showEditPriceModal && selectedFitnessMaster && selectedPricing && (
        <EditPriceModal
          fitnessMaster={selectedFitnessMaster}
          pricing={selectedPricing}
          onClose={closeEditPriceModal}
          onAddPricing={handleEditPricing}
        />
      )} */}
    </>
  );
}
