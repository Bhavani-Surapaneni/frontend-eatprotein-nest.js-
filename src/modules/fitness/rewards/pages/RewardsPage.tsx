// // src/modules/fitness/rewards/RewardsPage.tsx
// import React, { useEffect, useState } from "react";
// import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
// import {
//   fetchRewardsData,
//   redeemReward,
//   claimWeeklyReward,
//   Reward,
//   MemberRewardProgress,
// } from "../rewardsSlice";
// import { showConfirmationModal } from "../../../../store/slices/uiSlice";
// import {
//   FiGift,
//   FiSearch,
//   FiRefreshCw,
//   FiTrendingUp,
//   FiAward,
//   FiShoppingBag,
//   FiCheckCircle,
//   FiXCircle,
//   FiCalendar,
//   FiUser,
//   FiPercent,
//   FiDollarSign,
//   FiClock,
//   FiFilter,
//   FiPlus,
//   FiEdit2,
//   FiTrash2,
// } from "react-icons/fi";
// import RedeemRewardModal from "../components/RedeemRewardModal";
// import AddRewardModal from "../components/AddRewardModal";
// import EditRewardModal from "../components/EditRewardModal";
// import DeleteRewardModal from "../components/DeleteRewardModal";
// import Pagination from "../../../../components/common/Pagination";

// export default function RewardsPage() {
//   const dispatch = useAppDispatch();
//   const { rewards, memberProgress, status } = useAppSelector(
//     (state) => state.rewards
//   );
//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState<string>("all");
//   const [selectedMember, setSelectedMember] =
//     useState<MemberRewardProgress | null>(null);
//   const [showRedeemModal, setShowRedeemModal] = useState(false);
//   const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
//   const [activeTab, setActiveTab] = useState<"members" | "rewards">("members");
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [showDeleteModal, setShowDeleteModal] = useState(false);

//   // Pagination state
//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 8; // Number of items per page

//   useEffect(() => {
//     if (status === "idle") dispatch(fetchRewardsData());
//   }, [status, dispatch]);

//   // Filter rewards based on search and category
//   const filteredRewards = rewards.filter((reward) => {
//     const matchesSearch =
//       reward.name.toLowerCase().includes(search.toLowerCase()) ||
//       reward.description.toLowerCase().includes(search.toLowerCase());

//     const matchesCategory =
//       categoryFilter === "all" || reward.category === categoryFilter;

//     return matchesSearch && matchesCategory && reward.available;
//   });

//   // Filter members based on search
//   const filteredMembers = memberProgress.filter((member) => {
//     const matchesSearch =
//       member.memberName.toLowerCase().includes(search.toLowerCase()) ||
//       member.memberId.toString().includes(search);

//     return matchesSearch;
//   });

//   // Calculate pagination values
//   const totalItems =
//     activeTab === "members" ? filteredMembers.length : filteredRewards.length;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);

//   // Get current page items
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentItems =
//     activeTab === "members"
//       ? filteredMembers.slice(indexOfFirstItem, indexOfLastItem)
//       : filteredRewards.slice(indexOfFirstItem, indexOfLastItem);

//   // Reset to first page when search or filters change
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [search, categoryFilter, activeTab]);

//   const handleRefresh = () => {
//     dispatch(fetchRewardsData());
//   };

//   const handleRedeemReward = (member: MemberRewardProgress, reward: Reward) => {
//     setSelectedMember(member);
//     setSelectedReward(reward);
//     setShowRedeemModal(true);
//   };

//   const handleClaimWeeklyReward = (member: MemberRewardProgress) => {
//     if (member.weeklyProgress >= 100 && member.availableRewards > 0) {
//       dispatch(
//         showConfirmationModal({
//           title: "Claim Weekly Reward",
//           message: `Are you sure you want to claim the weekly reward for ${member.memberName}?`,
//           confirmButtonText: "Claim Reward",
//           onConfirm: () => {
//             dispatch(claimWeeklyReward(member.memberId));
//           },
//         })
//       );
//     }
//   };

//   const handlePageChange = (page: number) => {
//     setCurrentPage(page);
//   };

//   const handleAddReward = () => {
//     setShowAddModal(true);
//   };

//   const handleEditReward = (reward: Reward) => {
//     setSelectedReward(reward);
//     setShowEditModal(true);
//   };

//   const handleDeleteReward = (reward: Reward) => {
//     setSelectedReward(reward);
//     setShowDeleteModal(true);
//   };

//   const getProgressColor = (progress: number) => {
//     if (progress >= 100) return "bg-emerald-500";
//     if (progress >= 75) return "bg-blue-500";
//     if (progress >= 50) return "bg-yellow-500";
//     return "bg-gray-300";
//   };

//   const getRewardCategoryColor = (category: string) => {
//     switch (category) {
//       case "Food":
//         return "bg-green-100 text-green-800";
//       case "Merchandise":
//         return "bg-purple-100 text-purple-800";
//       case "Service":
//         return "bg-blue-100 text-blue-800";
//       case "Fitness Equipment":
//         return "bg-indigo-100 text-indigo-800";
//       case "Nutrition":
//         return "bg-emerald-100 text-emerald-800";
//       case "Apparel":
//         return "bg-pink-100 text-pink-800";
//       case "Wellness":
//         return "bg-yellow-100 text-yellow-800";
//       case "Services":
//         return "bg-blue-100 text-blue-800";
//       case "Digital":
//         return "bg-purple-100 text-purple-800";
//       case "Travel":
//         return "bg-teal-100 text-teal-800";
//       case "Entertainment":
//         return "bg-red-100 text-red-800";
//       default:
//         return "bg-gray-100 text-gray-800";
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
//       <div className="max-w-7xl mx-auto">
//         {/* Header with gradient background */}
//         <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-xl p-6 md:p-8 mb-8 text-white">
//           <div className="flex flex-col md:flex-row md:items-center md:justify-between">
//             <div className="mb-4 md:mb-0">
//               <h1 className="text-3xl md:text-4xl font-bold mb-2">
//                 Rewards Management
//               </h1>
//               <p className="text-emerald-100 text-lg">
//                 Track member achievements and manage rewards
//               </p>
//             </div>
//             <div className="flex gap-3">
//               {activeTab === "rewards" && (
//                 <button
//                   onClick={handleAddReward}
//                   className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
//                   title="Add New Reward"
//                 >
//                   <FiPlus className="text-lg" />
//                   <span className="hidden sm:inline">Add Reward</span>
//                 </button>
//               )}
//               <button
//                 onClick={handleRefresh}
//                 className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
//                 title="Refresh"
//               >
//                 <FiRefreshCw className="text-lg" />
//                 <span className="hidden sm:inline">Refresh</span>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Stats Cards */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Total Members
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {memberProgress.length}
//                 </p>
//               </div>
//               <div className="bg-emerald-100 p-3 rounded-full">
//                 <FiUser className="text-emerald-600 text-xl" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Goals Achieved
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {memberProgress.reduce((sum, m) => sum + m.goalsAchieved, 0)}
//                 </p>
//               </div>
//               <div className="bg-emerald-100 p-3 rounded-full">
//                 <FiAward className="text-emerald-600 text-xl" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Available Rewards
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {memberProgress.reduce(
//                     (sum, m) => sum + m.availableRewards,
//                     0
//                   )}
//                 </p>
//               </div>
//               <div className="bg-emerald-100 p-3 rounded-full">
//                 <FiGift className="text-emerald-600 text-xl" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Redeemed Rewards
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {memberProgress.reduce(
//                     (sum, m) => sum + m.redeemedRewards,
//                     0
//                   )}
//                 </p>
//               </div>
//               <div className="bg-emerald-100 p-3 rounded-full">
//                 <FiShoppingBag className="text-emerald-600 text-xl" />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Tab Navigation */}
//         <div className="bg-white rounded-xl shadow-lg p-1 mb-8 inline-flex">
//           <button
//             onClick={() => setActiveTab("members")}
//             className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
//               activeTab === "members"
//                 ? "bg-emerald-600 text-white"
//                 : "text-gray-600 hover:text-gray-800"
//             }`}
//           >
//             Members Progress
//           </button>
//           <button
//             onClick={() => setActiveTab("rewards")}
//             className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
//               activeTab === "rewards"
//                 ? "bg-emerald-600 text-white"
//                 : "text-gray-600 hover:text-gray-800"
//             }`}
//           >
//             Rewards Catalog
//           </button>
//         </div>

//         {/* Search and Filters */}
//         <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
//           <div className="flex flex-col lg:flex-row gap-4">
//             <div className="flex-1">
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <FiSearch className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   type="text"
//                   placeholder={
//                     activeTab === "members"
//                       ? "Search by member name or ID..."
//                       : "Search rewards..."
//                   }
//                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                 />
//               </div>
//             </div>
//             {activeTab === "rewards" && (
//               <div className="flex gap-3">
//                 <div className="relative">
//                   <select
//                     className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                     value={categoryFilter}
//                     onChange={(e) => setCategoryFilter(e.target.value)}
//                   >
//                     <option value="all">All Categories</option>
//                     <option value="Food">Food</option>
//                     <option value="Merchandise">Merchandise</option>
//                     <option value="Service">Service</option>
//                     <option value="Fitness Equipment">Fitness Equipment</option>
//                     <option value="Nutrition">Nutrition</option>
//                     <option value="Apparel">Apparel</option>
//                     <option value="Wellness">Wellness</option>
//                     <option value="Services">Services</option>
//                     <option value="Digital">Digital</option>
//                     <option value="Travel">Travel</option>
//                     <option value="Entertainment">Entertainment</option>
//                   </select>
//                   <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                     <FiFilter className="h-4 w-4" />
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Content based on active tab */}
//         {status === "loading" ? (
//           <div className="flex justify-center items-center py-20 bg-white rounded-xl shadow-lg">
//             <div className="flex flex-col items-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
//               <p className="mt-4 text-gray-600">Loading rewards data...</p>
//             </div>
//           </div>
//         ) : (
//           <div className="bg-white rounded-xl shadow-lg overflow-hidden">
//             <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 {activeTab === "members"
//                   ? "Members Progress"
//                   : "Rewards Catalog"}{" "}
//                 ({totalItems})
//               </h2>
//             </div>

//             {activeTab === "members" ? (
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Member
//                       </th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Weekly Progress
//                       </th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Goals Achieved
//                       </th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Available Rewards
//                       </th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Last Goal Achieved
//                       </th>
//                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white divide-y divide-gray-200">
//                     {currentItems.length === 0 ? (
//                       <tr>
//                         <td colSpan={6} className="px-6 py-16 text-center">
//                           <div className="flex flex-col items-center">
//                             <div className="bg-gray-100 p-4 rounded-full mb-4">
//                               <FiUser className="h-12 w-12 text-gray-400" />
//                             </div>
//                             <h3 className="mt-2 text-lg font-medium text-gray-900">
//                               No members found
//                             </h3>
//                             <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
//                               Try adjusting your search to find what you're
//                               looking for
//                             </p>
//                           </div>
//                         </td>
//                       </tr>
//                     ) : (
//                       currentItems.map((member) => (
//                         <tr
//                           key={member.memberId}
//                           className="hover:bg-gray-50 transition-colors duration-150"
//                         >
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="flex items-center">
//                               <div className="flex-shrink-0 h-10 w-10">
//                                 <img
//                                   className="h-10 w-10 rounded-full object-cover"
//                                   src={member.memberImage}
//                                   alt={member.memberName}
//                                 />
//                               </div>
//                               <div className="ml-4">
//                                 <div className="text-sm font-medium text-gray-900">
//                                   {member.memberName}
//                                 </div>
//                                 <div className="text-sm text-gray-500">
//                                   ID: {member.memberId}
//                                 </div>
//                               </div>
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="w-full">
//                               <div className="flex justify-between text-sm text-gray-900 mb-1">
//                                 <span>
//                                   {member.currentWeekCalories} /{" "}
//                                   {member.weeklyTarget} kcal
//                                 </span>
//                                 <span className="font-medium">
//                                   {member.weeklyProgress}%
//                                 </span>
//                               </div>
//                               <div className="w-full bg-gray-200 rounded-full h-2">
//                                 <div
//                                   className={`h-2 rounded-full ${getProgressColor(
//                                     member.weeklyProgress
//                                   )}`}
//                                   style={{ width: `${member.weeklyProgress}%` }}
//                                 ></div>
//                               </div>
//                               <div className="text-xs text-gray-500 mt-1">
//                                 {member.weeklyProgress >= 100
//                                   ? "Goal achieved! Reward unlocked."
//                                   : `${
//                                       member.weeklyTarget -
//                                       member.currentWeekCalories
//                                     } kcal more to unlock rewards`}
//                               </div>
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="text-sm text-gray-900 font-medium">
//                               {member.goalsAchieved}
//                             </div>
//                             <div className="text-xs text-gray-500">
//                               total goals achieved
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="text-sm text-gray-900 font-medium">
//                               {member.availableRewards}
//                             </div>
//                             <div className="text-xs text-gray-500">
//                               available rewards
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="text-sm text-gray-900">
//                               {member.lastGoalAchieved}
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                             <button
//                               onClick={() => handleClaimWeeklyReward(member)}
//                               disabled={
//                                 member.weeklyProgress < 100 ||
//                                 member.availableRewards <= 0
//                               }
//                               className="px-3 py-1 bg-emerald-600 text-white text-sm rounded hover:bg-emerald-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed mr-2"
//                               title="Claim Weekly Reward"
//                             >
//                               Claim Reward
//                             </button>
//                             <button
//                               onClick={() => {
//                                 setSelectedMember(member);
//                                 setActiveTab("rewards");
//                               }}
//                               className="px-3 py-1 bg-emerald-600 text-white text-sm rounded hover:bg-emerald-700 transition-colors"
//                               title="View Rewards"
//                             >
//                               View Rewards
//                             </button>
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
//                 {currentItems.length === 0 ? (
//                   <div className="col-span-full flex flex-col items-center py-16">
//                     <div className="bg-gray-100 p-4 rounded-full mb-4">
//                       <FiGift className="h-12 w-12 text-gray-400" />
//                     </div>
//                     <h3 className="mt-2 text-lg font-medium text-gray-900">
//                       No rewards found
//                     </h3>
//                     <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
//                       Try adjusting your search to find what you're looking for
//                     </p>
//                   </div>
//                 ) : (
//                   currentItems.map((reward) => (
//                     <div
//                       key={reward.id}
//                       className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200"
//                     >
//                       <div className="h-40 overflow-hidden relative">
//                         <img
//                           src={reward.image}
//                           alt={reward.name}
//                           className="w-full h-full object-cover"
//                         />
//                         {reward.featured && (
//                           <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
//                             <FiAward className="mr-1" /> Featured
//                           </div>
//                         )}
//                       </div>
//                       <div className="p-4">
//                         <div className="flex justify-between items-start mb-2">
//                           <h3 className="text-lg font-medium text-gray-900">
//                             {reward.name}
//                           </h3>
//                           <span
//                             className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getRewardCategoryColor(
//                               reward.category
//                             )}`}
//                           >
//                             {reward.category}
//                           </span>
//                         </div>
//                         <p className="text-sm text-gray-600 mb-3">
//                           {reward.description}
//                         </p>
//                         <div className="flex justify-between items-center mb-3">
//                           <div className="flex items-center">
//                             <FiTrendingUp className="text-emerald-500 mr-1" />
//                             <span className="text-sm font-medium text-gray-900">
//                               {reward.pointsRequired} kcal
//                             </span>
//                           </div>
//                           <div className="flex items-center">
//                             <FiDollarSign className="text-emerald-500 mr-1" />
//                             <span className="text-sm font-medium text-gray-900">
//                               ₹{reward.value}
//                             </span>
//                           </div>
//                         </div>
//                         <div className="flex items-center text-xs text-gray-500 mb-3">
//                           <FiClock className="mr-1" />
//                           <span>Valid until: {reward.validUntil}</span>
//                         </div>
//                         <div className="flex gap-2">
//                           <button
//                             onClick={() =>
//                               selectedMember &&
//                               handleRedeemReward(selectedMember, reward)
//                             }
//                             disabled={
//                               !selectedMember ||
//                               selectedMember.availableRewards <= 0
//                             }
//                             className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
//                           >
//                             Redeem
//                           </button>
//                           <button
//                             onClick={() => handleEditReward(reward)}
//                             className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
//                             title="Edit Reward"
//                           >
//                             <FiEdit2 />
//                           </button>
//                           <button
//                             onClick={() => handleDeleteReward(reward)}
//                             className="p-2 bg-gray-100 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
//                             title="Delete Reward"
//                           >
//                             <FiTrash2 />
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             )}
//           </div>
//         )}

//         {/* Pagination */}
//         {totalPages > 1 && (
//           <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
//             <Pagination
//               currentPage={currentPage}
//               totalPages={totalPages}
//               onPageChange={handlePageChange}
//               totalItems={totalItems}
//               perPage={itemsPerPage}
//             />
//           </div>
//         )}
//       </div>

//       {/* Redeem Reward Modal */}
//       {showRedeemModal && selectedMember && selectedReward && (
//         <RedeemRewardModal
//           member={selectedMember}
//           reward={selectedReward}
//           onClose={() => {
//             setShowRedeemModal(false);
//             setSelectedMember(null);
//             setSelectedReward(null);
//           }}
//         />
//       )}

//       {/* Add Reward Modal */}
//       {showAddModal && (
//         <AddRewardModal onClose={() => setShowAddModal(false)} />
//       )}

//       {/* Edit Reward Modal */}
//       {showEditModal && selectedReward && (
//         <EditRewardModal
//           reward={selectedReward}
//           onClose={() => {
//             setShowEditModal(false);
//             setSelectedReward(null);
//           }}
//         />
//       )}

//       {/* Delete Reward Modal */}
//       {showDeleteModal && selectedReward && (
//         <DeleteRewardModal
//           reward={selectedReward}
//           onClose={() => {
//             setShowDeleteModal(false);
//             setSelectedReward(null);
//           }}
//         />
//       )}
//     </div>
//   );
// }

// // src/modules/rewards/RewardsPage.tsx
// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
// import { fetchRewards, Reward, toggleRewardStatus } from "../rewardsSlice";
// import { showConfirmationModal } from "../../../../store/slices/uiSlice";
// import {
//   FiPlus,
//   FiSearch,
//   FiRefreshCw,
//   FiEdit2,
//   FiTrash2,
//   FiFilter,
//   FiCalendar,
//   FiGift,
//   FiTag,
//   FiCheckCircle,
//   FiXCircle,
//   FiEye,
//   FiTrendingUp,
//   FiUsers,
//   FiClock,
//   FiDollarSign,
//   FiCreditCard,
// } from "react-icons/fi";
// import AddRewardModal from "../components/AddRewardModal";
// import EditRewardModal from "../components/EditRewardModal";
// import DeleteRewardModal from "../components/DeleteRewardModal";
// // import ViewRewardModal from "./components/ViewRewardModal";
// import Pagination from "../../../../components/common/Pagination";

// export default function RewardsPage() {
//   const navigate = useNavigate();
//   const dispatch = useAppDispatch();
//   const { rewards, status } = useAppSelector((state) => state.rewards);
//   const [search, setSearch] = useState("");
//   const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [showDeleteModal, setShowDeleteModal] = useState(false);
//   const [showViewModal, setShowViewModal] = useState(false);
//   const [typeFilter, setTypeFilter] = useState<string>("all");
//   const [statusFilter, setStatusFilter] = useState<string>("all");
//   const [categoryFilter, setCategoryFilter] = useState<string>("all");

//   // Pagination state
//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 10; // Number of items per page

//   useEffect(() => {
//     if (status === "idle") dispatch(fetchRewards());
//   }, [status, dispatch]);

//   // Get unique values for filters
//   const types = [...new Set(rewards.map((r) => r.type))];
//   const categories = [...new Set(rewards.map((r) => r.category || ""))].filter(
//     Boolean
//   );

//   // Filter rewards based on search and filters
//   const filteredRewards = rewards.filter((reward) => {
//     const matchesSearch =
//       reward.name.toLowerCase().includes(search.toLowerCase()) ||
//       reward.id.toString().includes(search);

//     const matchesType = typeFilter === "all" || reward.type === typeFilter;
//     const matchesStatus =
//       statusFilter === "all" || reward.status === statusFilter;
//     const matchesCategory =
//       categoryFilter === "all" || reward.category === categoryFilter;

//     return matchesSearch && matchesType && matchesStatus && matchesCategory;
//   });

//   // Calculate pagination values
//   const totalItems = filteredRewards.length;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);

//   // Get current page items
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentRewards = filteredRewards.slice(
//     indexOfFirstItem,
//     indexOfLastItem
//   );

//   // Reset to first page when search or filters change
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [search, typeFilter, statusFilter, categoryFilter]);

//   const handleRefresh = () => {
//     dispatch(fetchRewards());
//   };

//   const handleEdit = (reward: Reward) => {
//     setSelectedReward(reward);
//     setShowEditModal(true);
//   };

//   const handleDelete = (reward: Reward) => {
//     setSelectedReward(reward);
//     setShowDeleteModal(true);
//   };

//   const handleView = (reward: Reward) => {
//     setSelectedReward(reward);
//     setShowViewModal(true);
//   };

//   const handlePageChange = (page: number) => {
//     setCurrentPage(page);
//   };

//   const handleToggleStatus = (reward: Reward) => {
//     const newStatus = reward.status === "Active" ? "disable" : "enable";

//     dispatch(
//       showConfirmationModal({
//         title: "Confirm Status Change",
//         message: `Are you sure you want to ${newStatus} reward "${reward.name}"?`,
//         confirmButtonText: `Yes, ${newStatus}`,
//         onConfirm: () => {
//           dispatch(toggleRewardStatus(reward.id));
//         },
//       })
//     );
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "Active":
//         return "bg-emerald-100 text-emerald-800";
//       case "Inactive":
//         return "bg-red-100 text-red-800";
//       default:
//         return "bg-gray-100 text-gray-800";
//     }
//   };

//   const getTypeColor = (type: string) => {
//     const colors: { [key: string]: string } = {
//       Food: "bg-orange-100 text-orange-800",
//       Pass: "bg-blue-100 text-blue-800",
//       Coupon: "bg-purple-100 text-purple-800",
//       Cash: "bg-green-100 text-green-800",
//     };
//     return colors[type] || "bg-gray-100 text-gray-800";
//   };

//   const isRewardExpired = (validTo: string) => {
//     const today = new Date().toISOString().slice(0, 10);
//     return validTo < today;
//   };

//   const isRewardExpiringSoon = (validTo: string) => {
//     const today = new Date();
//     const expiryDate = new Date(validTo);
//     const diffTime = expiryDate.getTime() - today.getTime();
//     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//     return diffDays <= 30 && diffDays > 0;
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
//       <div className="max-w-7xl mx-auto">
//         {/* Header with gradient background */}
//         <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-2xl shadow-xl p-6 md:p-8 mb-8 text-white">
//           <div className="flex flex-col md:flex-row md:items-center md:justify-between">
//             <div className="mb-4 md:mb-0">
//               <h1 className="text-3xl md:text-4xl font-bold mb-2">
//                 Rewards Management
//               </h1>
//               <p className="text-purple-100 text-lg">
//                 Create and manage rewards for your fitness program
//               </p>
//             </div>
//             <div className="flex gap-3">
//               <button
//                 onClick={handleRefresh}
//                 className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
//                 title="Refresh"
//               >
//                 <FiRefreshCw className="text-lg" />
//                 <span className="hidden sm:inline">Refresh</span>
//               </button>
//               <button
//                 onClick={() => setShowAddModal(true)}
//                 className="px-4 py-2 bg-white text-purple-700 font-medium rounded-lg hover:bg-purple-50 transition-all duration-200 shadow-md flex items-center gap-2"
//               >
//                 <FiPlus className="text-lg" />
//                 <span>Add Reward</span>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Stats Cards */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Total Rewards
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {rewards.length}
//                 </p>
//               </div>
//               <div className="bg-purple-100 p-3 rounded-full">
//                 <FiGift className="text-purple-600 text-xl" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Active Rewards
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {rewards.filter((r) => r.status === "Active").length}
//                 </p>
//               </div>
//               <div className="bg-purple-100 p-3 rounded-full">
//                 <FiCheckCircle className="text-purple-600 text-xl" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   Expiring Soon
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {
//                     rewards.filter((r) => isRewardExpiringSoon(r.validTo))
//                       .length
//                   }
//                 </p>
//               </div>
//               <div className="bg-indigo-100 p-3 rounded-full">
//                 <FiClock className="text-indigo-600 text-xl" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm font-medium">
//                   FitPass Only
//                 </p>
//                 <p className="text-3xl font-bold text-gray-800 mt-1">
//                   {rewards.filter((r) => r.fitPassOnly).length}
//                 </p>
//               </div>
//               <div className="bg-indigo-100 p-3 rounded-full">
//                 <FiCreditCard className="text-indigo-600 text-xl" />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Search and Filters */}
//         <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
//           <div className="flex flex-col lg:flex-row gap-4">
//             <div className="flex-1">
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <FiSearch className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   type="text"
//                   placeholder="Search by Reward Name or ID..."
//                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                 />
//               </div>
//             </div>
//             <div className="flex flex-wrap gap-3">
//               <div className="relative">
//                 <select
//                   className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
//                   value={typeFilter}
//                   onChange={(e) => setTypeFilter(e.target.value)}
//                 >
//                   <option value="all">All Types</option>
//                   {types.map((type) => (
//                     <option key={type} value={type}>
//                       {type}
//                     </option>
//                   ))}
//                 </select>
//                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                   <FiTag className="h-4 w-4" />
//                 </div>
//               </div>
//               <div className="relative">
//                 <select
//                   className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
//                   value={categoryFilter}
//                   onChange={(e) => setCategoryFilter(e.target.value)}
//                 >
//                   <option value="all">All Categories</option>
//                   {categories.map((category) => (
//                     <option key={category} value={category}>
//                       {category}
//                     </option>
//                   ))}
//                 </select>
//                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                   <FiFilter className="h-4 w-4" />
//                 </div>
//               </div>
//               <div className="relative">
//                 <select
//                   className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
//                   value={statusFilter}
//                   onChange={(e) => setStatusFilter(e.target.value)}
//                 >
//                   <option value="all">All Statuses</option>
//                   <option value="Active">Active</option>
//                   <option value="Inactive">Inactive</option>
//                 </select>
//                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                   <FiFilter className="h-4 w-4" />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         {status === "loading" ? (
//           <div className="flex justify-center items-center py-20 bg-white rounded-xl shadow-lg">
//             <div className="flex flex-col items-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
//               <p className="mt-4 text-gray-600">Loading rewards...</p>
//             </div>
//           </div>
//         ) : (
//           <div className="bg-white rounded-xl shadow-lg overflow-hidden">
//             <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Rewards ({filteredRewards.length})
//               </h2>
//               <div className="flex gap-2">
//                 <button className="px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 transition-colors duration-200 flex items-center gap-1">
//                   <FiTrendingUp className="text-sm" />
//                   Export
//                 </button>
//               </div>
//             </div>
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       ID
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Reward Name
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Type
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Points
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Value
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Status
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Created
//                     </th>
//                     <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Actions
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {currentRewards.length === 0 ? (
//                     <tr>
//                       <td colSpan={8} className="px-6 py-16 text-center">
//                         <div className="flex flex-col items-center">
//                           <div className="bg-gray-100 p-4 rounded-full mb-4">
//                             <FiGift className="h-12 w-12 text-gray-400" />
//                           </div>
//                           <h3 className="mt-2 text-lg font-medium text-gray-900">
//                             {filteredRewards.length === 0
//                               ? "No rewards found"
//                               : "No rewards on this page"}
//                           </h3>
//                           <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
//                             {search
//                               ? "Try adjusting your search to find what you're looking for"
//                               : filteredRewards.length === 0
//                               ? "Get started by adding a new reward"
//                               : "Try a different page"}
//                           </p>
//                           {!search && filteredRewards.length === 0 && (
//                             <button
//                               onClick={() => setShowAddModal(true)}
//                               className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 flex items-center gap-2 mx-auto"
//                             >
//                               <FiPlus className="text-lg" />
//                               <span>Add Reward</span>
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ) : (
//                     currentRewards.map((reward) => (
//                       <tr
//                         key={reward.id}
//                         className="hover:bg-gray-50 transition-colors duration-150"
//                       >
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                           {reward.id}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="flex items-center">
//                             <div className="flex-shrink-0 h-10 w-10">
//                               <img
//                                 className="h-10 w-10 rounded-full object-cover"
//                                 src={reward.image}
//                                 alt={reward.name}
//                               />
//                             </div>
//                             <div className="ml-4">
//                               <div className="text-sm font-medium text-gray-900">
//                                 {reward.name}
//                               </div>
//                               <div className="text-sm text-gray-500">
//                                 Max per user: {reward.maxPerUser}
//                               </div>
//                             </div>
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="flex flex-col gap-1">
//                             <span
//                               className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(
//                                 reward.type
//                               )}`}
//                             >
//                               {reward.type}
//                             </span>
//                             {reward.category && (
//                               <span className="text-xs text-gray-500">
//                                 {reward.category}
//                               </span>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="text-sm text-gray-900">
//                             {reward.pointsRequired} pts
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="text-sm text-gray-900">
//                             {reward.rewardValue}
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <span
//                             className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
//                               reward.status
//                             )}`}
//                           >
//                             {reward.status}
//                           </span>
//                           {isRewardExpired(reward.validTo) && (
//                             <div className="text-xs text-red-500 mt-1">
//                               Expired
//                             </div>
//                           )}
//                           {isRewardExpiringSoon(reward.validTo) && (
//                             <div className="text-xs text-orange-500 mt-1">
//                               Expiring Soon
//                             </div>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           {new Date(reward.createdAt).toLocaleDateString()}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                           <button
//                             onClick={() => handleView(reward)}
//                             className="text-purple-600 hover:text-purple-900 mr-2 transition-colors duration-150 p-1 rounded-full hover:bg-purple-50"
//                             title="View Details"
//                           >
//                             <FiEye className="text-lg" />
//                           </button>
//                           <button
//                             onClick={() => handleEdit(reward)}
//                             className="text-purple-600 hover:text-purple-900 mr-2 transition-colors duration-150 p-1 rounded-full hover:bg-purple-50"
//                             title="Edit"
//                           >
//                             <FiEdit2 className="text-lg" />
//                           </button>
//                           <button
//                             onClick={() => handleToggleStatus(reward)}
//                             className="text-indigo-600 hover:text-indigo-900 mr-2 transition-colors duration-150 p-1 rounded-full hover:bg-indigo-50"
//                             title={
//                               reward.status === "Active" ? "Disable" : "Enable"
//                             }
//                           >
//                             {reward.status === "Active" ? (
//                               <FiXCircle className="text-lg" />
//                             ) : (
//                               <FiCheckCircle className="text-lg" />
//                             )}
//                           </button>
//                           <button
//                             onClick={() => handleDelete(reward)}
//                             className="text-red-600 hover:text-red-900 transition-colors duration-150 p-1 rounded-full hover:bg-red-50"
//                             title="Delete"
//                           >
//                             <FiTrash2 className="text-lg" />
//                           </button>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
//                 <Pagination
//                   currentPage={currentPage}
//                   totalPages={totalPages}
//                   onPageChange={handlePageChange}
//                   totalItems={totalItems}
//                   perPage={itemsPerPage}
//                 />
//               </div>
//             )}
//           </div>
//         )}

//         {/* Modals */}
//         {showAddModal && (
//           <AddRewardModal onClose={() => setShowAddModal(false)} />
//         )}
//         {showEditModal && selectedReward && (
//           <EditRewardModal
//             reward={selectedReward}
//             onClose={() => {
//               setSelectedReward(null);
//               setShowEditModal(false);
//             }}
//           />
//         )}
//         {showDeleteModal && selectedReward && (
//           <DeleteRewardModal
//             reward={selectedReward}
//             onClose={() => {
//               setSelectedReward(null);
//               setShowDeleteModal(false);
//             }}
//           />
//         )}
//         {showViewModal && selectedReward && (
//           <ViewRewardModal
//             reward={selectedReward}
//             onClose={() => {
//               setSelectedReward(null);
//               setShowViewModal(false);
//             }}
//           />
//         )}
//       </div>
//     </div>
//   );
// }

// src/modules/rewards/RewardsPage.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { fetchRewards, Reward, toggleRewardStatus } from "../rewardsSlice";
import { showConfirmationModal } from "../../../../store/slices/uiSlice";
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiTrash2,
  FiFilter,
  FiCalendar,
  FiGift,
  FiTag,
  FiCheckCircle,
  FiXCircle,
  FiTrendingUp,
  FiUsers,
  FiClock,
  FiDollarSign,
  FiCreditCard,
} from "react-icons/fi";
import AddRewardModal from "../components/AddRewardModal";
import EditRewardModal from "../components/EditRewardModal";
import DeleteRewardModal from "../components/DeleteRewardModal";
import Pagination from "../../../../components/common/Pagination";

export default function RewardsPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { rewards, status } = useAppSelector((state) => state.rewards);
  const [search, setSearch] = useState("");
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // Number of items per page

  useEffect(() => {
    if (status === "idle") dispatch(fetchRewards());
  }, [status, dispatch]);

  // Get unique values for filters
  const types = [...new Set(rewards.map((r) => r.type))];
  const categories = [...new Set(rewards.map((r) => r.category || ""))].filter(
    Boolean
  );

  // Filter rewards based on search and filters
  const filteredRewards = rewards.filter((reward) => {
    const matchesSearch =
      reward.name.toLowerCase().includes(search.toLowerCase()) ||
      reward.id.toString().includes(search);

    const matchesType = typeFilter === "all" || reward.type === typeFilter;
    const matchesStatus =
      statusFilter === "all" || reward.status === statusFilter;
    const matchesCategory =
      categoryFilter === "all" || reward.category === categoryFilter;

    return matchesSearch && matchesType && matchesStatus && matchesCategory;
  });

  // Calculate pagination values
  const totalItems = filteredRewards.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Get current page items
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRewards = filteredRewards.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  // Reset to first page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, statusFilter, categoryFilter]);

  const handleRefresh = () => {
    dispatch(fetchRewards());
  };

  const handleEdit = (reward: Reward) => {
    setSelectedReward(reward);
    setShowEditModal(true);
  };

  const handleDelete = (reward: Reward) => {
    setSelectedReward(reward);
    setShowDeleteModal(true);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleToggleStatus = (reward: Reward) => {
    const newStatus = reward.status === "Active" ? "disable" : "enable";

    dispatch(
      showConfirmationModal({
        title: "Confirm Status Change",
        message: `Are you sure you want to ${newStatus} reward "${reward.name}"?`,
        confirmButtonText: `Yes, ${newStatus}`,
        onConfirm: () => {
          dispatch(toggleRewardStatus(reward.id));
        },
      })
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-emerald-100 text-emerald-800";
      case "Inactive":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      Food: "bg-orange-100 text-orange-800",
      Pass: "bg-blue-100 text-blue-800",
      Coupon: "bg-purple-100 text-purple-800",
      Cash: "bg-green-100 text-green-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const isRewardExpired = (validTo: string) => {
    const today = new Date().toISOString().slice(0, 10);
    return validTo < today;
  };

  const isRewardExpiringSoon = (validTo: string) => {
    const today = new Date();
    const expiryDate = new Date(validTo);
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with gradient background */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-xl p-6 md:p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Rewards Management
              </h1>
              <p className="text-teal-100 text-lg">
                Create and manage rewards for your fitness program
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
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-white text-teal-700 font-medium rounded-lg hover:bg-teal-50 transition-all duration-200 shadow-md flex items-center gap-2"
              >
                <FiPlus className="text-lg" />
                <span>Add Reward</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Rewards
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {rewards.length}
                </p>
              </div>
              <div className="bg-teal-100 p-3 rounded-full">
                <FiGift className="text-teal-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Active Rewards
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {rewards.filter((r) => r.status === "Active").length}
                </p>
              </div>
              <div className="bg-teal-100 p-3 rounded-full">
                <FiCheckCircle className="text-teal-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Expiring Soon
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {
                    rewards.filter((r) => isRewardExpiringSoon(r.validTo))
                      .length
                  }
                </p>
              </div>
              <div className="bg-teal-100 p-3 rounded-full">
                <FiClock className="text-teal-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500 transform transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  FitPass Only
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {rewards.filter((r) => r.fitPassOnly).length}
                </p>
              </div>
              <div className="bg-teal-100 p-3 rounded-full">
                <FiCreditCard className="text-teal-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search by Reward Name or ID..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <select
                  className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">All Types</option>
                  {types.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <FiTag className="h-4 w-4" />
                </div>
              </div>
              <div className="relative">
                <select
                  className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <FiFilter className="h-4 w-4" />
                </div>
              </div>
              <div className="relative">
                <select
                  className="appearance-none bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <FiFilter className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        {status === "loading" ? (
          <div className="flex justify-center items-center py-20 bg-white rounded-xl shadow-lg">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
              <p className="mt-4 text-gray-600">Loading rewards...</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">
                Rewards ({filteredRewards.length})
              </h2>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-teal-600 text-white text-sm rounded hover:bg-teal-700 transition-colors duration-200 flex items-center gap-1">
                  <FiTrendingUp className="text-sm" />
                  Export
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reward Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Points
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentRewards.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center">
                          <div className="bg-gray-100 p-4 rounded-full mb-4">
                            <FiGift className="h-12 w-12 text-gray-400" />
                          </div>
                          <h3 className="mt-2 text-lg font-medium text-gray-900">
                            {filteredRewards.length === 0
                              ? "No rewards found"
                              : "No rewards on this page"}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                            {search
                              ? "Try adjusting your search to find what you're looking for"
                              : filteredRewards.length === 0
                              ? "Get started by adding a new reward"
                              : "Try a different page"}
                          </p>
                          {!search && filteredRewards.length === 0 && (
                            <button
                              onClick={() => setShowAddModal(true)}
                              className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors duration-200 flex items-center gap-2 mx-auto"
                            >
                              <FiPlus className="text-lg" />
                              <span>Add Reward</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentRewards.map((reward) => (
                      <tr
                        key={reward.id}
                        className="hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {reward.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <img
                                className="h-10 w-10 rounded-full object-cover"
                                src={reward.image}
                                alt={reward.name}
                              />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {reward.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                Max per user: {reward.maxPerUser}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(
                                reward.type
                              )}`}
                            >
                              {reward.type}
                            </span>
                            {reward.category && (
                              <span className="text-xs text-gray-500">
                                {reward.category}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {reward.pointsRequired} pts
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {reward.rewardValue}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                              reward.status
                            )}`}
                          >
                            {reward.status}
                          </span>
                          {isRewardExpired(reward.validTo) && (
                            <div className="text-xs text-red-500 mt-1">
                              Expired
                            </div>
                          )}
                          {isRewardExpiringSoon(reward.validTo) && (
                            <div className="text-xs text-orange-500 mt-1">
                              Expiring Soon
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(reward.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(reward)}
                            className="text-teal-600 hover:text-teal-900 mr-2 transition-colors duration-150 p-1 rounded-full hover:bg-teal-50"
                            title="Edit"
                          >
                            <FiEdit2 className="text-lg" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(reward)}
                            className="text-teal-600 hover:text-teal-900 mr-2 transition-colors duration-150 p-1 rounded-full hover:bg-teal-50"
                            title={
                              reward.status === "Active" ? "Disable" : "Enable"
                            }
                          >
                            {reward.status === "Active" ? (
                              <FiXCircle className="text-lg" />
                            ) : (
                              <FiCheckCircle className="text-lg" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(reward)}
                            className="text-red-600 hover:text-red-900 transition-colors duration-150 p-1 rounded-full hover:bg-red-50"
                            title="Delete"
                          >
                            <FiTrash2 className="text-lg" />
                          </button>
                        </td>
                      </tr>
                    ))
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
        )}

        {/* Modals */}
        {showAddModal && (
          <AddRewardModal onClose={() => setShowAddModal(false)} />
        )}
        {showEditModal && selectedReward && (
          <EditRewardModal
            reward={selectedReward}
            onClose={() => {
              setSelectedReward(null);
              setShowEditModal(false);
            }}
          />
        )}
        {showDeleteModal && selectedReward && (
          <DeleteRewardModal
            reward={selectedReward}
            onClose={() => {
              setSelectedReward(null);
              setShowDeleteModal(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
