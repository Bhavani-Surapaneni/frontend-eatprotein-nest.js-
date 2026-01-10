// // src/modules/fitness/components/AddFitnessMasterModal.tsx
// import React, { useState, useEffect } from "react";
// import { useAppDispatch } from "../../../../store/hooks";
// import { addFitnessMaster } from "../fitnessMasterSlice";
// import { FitnessMaster, FitnessPricing } from "../fitnessMasterSlice";
// import { FiX, FiImage, FiPlus, FiTrash2, FiCreditCard } from "react-icons/fi";

// const categories = [
//   "Workouts",
//   "Yoga & Mindfulness",
//   "Diet & Nutrition",
//   "Fitness Programs",
//   "Gym & Equipment",
//   "Personal Training",
//   "Sports & Activities",
//   "Health & Recovery",
//   "Memberships & Plans",
//   "Tracking & Assessments",
// ];

// const subCategories = {
//   Workouts: [
//     "Strength Training",
//     "Cardio Training",
//     "Functional Training",
//     "HIIT (High Intensity Interval Training)",
//     "CrossFit",
//     "Bodyweight Workouts",
//     "Circuit Training",
//     "Core & Abs",
//     "Full Body Workout",
//   ],
//   "Yoga & Mindfulness": [
//     "Hatha Yoga",
//     "Vinyasa Yoga",
//     "Power Yoga",
//     "Ashtanga Yoga",
//     "Yin Yoga",
//     "Prenatal Yoga",
//     "Postnatal Yoga",
//     "Meditation",
//     "Pranayama (Breathing Exercises)",
//   ],
//   "Diet & Nutrition": [
//     "Weight Loss Diet",
//     "Weight Gain Diet",
//     "Keto Diet",
//     "Vegan Diet",
//     "High Protein Diet",
//     "Balanced Diet Plans",
//     "Meal Plans",
//     "Supplements Guidance",
//   ],
//   "Fitness Programs": [
//     "Fat Loss Program",
//     "Muscle Building Program",
//     "Home Workout Program",
//     "Beginner Fitness Program",
//     "Advanced Training Program",
//     "Transformation Program",
//     "Corporate Wellness Program",
//   ],
//   "Gym & Equipment": [
//     "Dumbbells",
//     "Barbells",
//     "Resistance Bands",
//     "Kettlebells",
//     "Treadmills",
//     "Exercise Bikes",
//     "Rowing Machines",
//     "Home Gym Equipment",
//   ],
//   "Personal Training": [
//     "Personal Trainer (In-Gym)",
//     "Online Personal Training",
//     "One-on-One Coaching",
//     "Group Training",
//     "Customized Workout Plans",
//   ],
//   "Sports & Activities": [
//     "Zumba",
//     "Aerobics",
//     "Dance Fitness",
//     "Boxing",
//     "MMA Training",
//     "Swimming",
//     "Cycling",
//     "Running",
//   ],
//   "Health & Recovery": [
//     "Physiotherapy",
//     "Stretching & Mobility",
//     "Injury Recovery",
//     "Foam Rolling",
//     "Massage Therapy",
//     "Rest & Recovery Programs",
//   ],
//   "Memberships & Plans": [
//     "Monthly Membership",
//     "Quarterly Membership",
//     "Annual Membership",
//     "Trial Pass",
//     "Day Pass",
//     "Corporate Plans",
//   ],
//   "Tracking & Assessments": [
//     "BMI Assessment",
//     "Body Fat Analysis",
//     "Fitness Assessment",
//     "Progress Tracking",
//     "Diet Tracking",
//     "Workout Logs",
//   ],
// };

// interface AddFitnessMasterModalProps {
//   onClose: () => void;
// }

// export default function AddFitnessMasterModal({
//   onClose,
// }: AddFitnessMasterModalProps) {
//   const dispatch = useAppDispatch();
//   const [formData, setFormData] = useState({
//     category: "Workouts",
//     subCategory: "Strength Training",
//     status: "active" as "active" | "inactive",
//     creditValue: 100, // Default credit value (admin's choice)
//     credits: 1, // Default credits (admin's choice)
//   });

//   const [pricings, setPricings] = useState<FitnessPricing[]>([
//     {
//       id: `${Date.now()}`,
//       category: "Workouts",
//       subCategory: "Strength Training",
//       trainerPrice: 0,
//       salePrice: 0,
//       offerPercentage: 0,
//       appPercentage: 0,
//       appAmount: 0,
//       cgst: 0,
//       sgst: 0,
//       credits: 1, // Default credits for pricing
//       status: true,
//     },
//   ]);

//   // Update all pricings when admin changes credits
//   useEffect(() => {
//     setPricings((prev) =>
//       prev.map((pricing) => ({
//         ...pricing,
//         credits: formData.credits,
//       }))
//     );
//   }, [formData.credits]);

//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
//   ) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleCreditValueChange = (value: number) => {
//     setFormData((prev) => ({
//       ...prev,
//       creditValue: value,
//     }));
//   };

//   const handleCreditsChange = (value: number) => {
//     setFormData((prev) => ({
//       ...prev,
//       credits: value,
//     }));
//   };

//   const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const category = e.target.value;
//     const subCategory = subCategories[category][0];

//     setFormData((prev) => ({
//       ...prev,
//       category,
//       subCategory,
//     }));

//     // Update pricings with new category and subcategory
//     setPricings((prev) =>
//       prev.map((p) => ({
//         ...p,
//         category,
//         subCategory,
//       }))
//     );
//   };

//   const handleSubCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const subCategory = e.target.value;

//     setFormData((prev) => ({
//       ...prev,
//       subCategory,
//     }));

//     // Update pricings with new subcategory
//     setPricings((prev) =>
//       prev.map((p) => ({
//         ...p,
//         subCategory,
//       }))
//     );
//   };

//   // Helper function to safely format numbers
//   const formatNumber = (
//     value: number | undefined | null,
//     decimals = 2
//   ): string => {
//     if (value === undefined || value === null || isNaN(value)) {
//       return "0.00";
//     }
//     return value.toFixed(decimals);
//   };

//   const handlePricingChange = (
//     id: string,
//     field: keyof FitnessPricing,
//     value: any
//   ) => {
//     setPricings((prev) =>
//       prev.map((p) => {
//         if (p.id === id) {
//           const updated = { ...p, [field]: value };

//           // Auto-calculate values when trainerPrice or salePrice changes
//           if (
//             field === "trainerPrice" ||
//             field === "salePrice" ||
//             field === "offerPercentage"
//           ) {
//             const trainerPrice =
//               field === "trainerPrice" ? value : p.trainerPrice;
//             const salePrice = field === "salePrice" ? value : p.salePrice;
//             const offer =
//               field === "offerPercentage" ? value : p.offerPercentage;

//             const offerAmount = (offer / 100) * salePrice;
//             const appSalePrice = salePrice - trainerPrice - offerAmount;
//             const appPercentage =
//               salePrice > 0 ? Math.round((appSalePrice / salePrice) * 100) : 0;
//             const appAmount = Math.floor((appPercentage / 100) * salePrice);

//             return {
//               ...updated,
//               appPercentage,
//               appAmount,
//               // Credits remain as admin's choice (already set via useEffect)
//               credits: formData.credits,
//             };
//           }

//           return updated;
//         }
//         return p;
//       })
//     );
//   };

//   const addPricingRow = () => {
//     setPricings((prev) => [
//       ...prev,
//       {
//         id: `${Date.now()}`,
//         category: formData.category,
//         subCategory: formData.subCategory,
//         trainerPrice: 0,
//         salePrice: 0,
//         offerPercentage: 0,
//         appPercentage: 0,
//         appAmount: 0,
//         cgst: 0,
//         sgst: 0,
//         credits: formData.credits, // Use current admin's credits
//         status: true,
//       },
//     ]);
//   };

//   const removePricingRow = (id: string) => {
//     if (pricings.length === 1) return;
//     setPricings((prev) => prev.filter((p) => p.id !== id));
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     // Generate random image
//     const seed = Math.random().toString(36).substring(7);
//     const image = `https://picsum.photos/seed/${seed}/300/300.jpg`;

//     // Create a new FitnessMaster object with all required fields
//     const newFitnessMaster: Omit<
//       FitnessMaster,
//       "id" | "createdAt" | "updatedAt"
//     > = {
//       ...formData,
//       image,
//       pricings,
//     };

//     dispatch(addFitnessMaster(newFitnessMaster));
//     onClose();
//   };

//   // Calculate total value for display
//   const totalValue = formData.creditValue * formData.credits;
//   const valuePerCredit =
//     formData.credits > 0 ? totalValue / formData.credits : 0;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl mx-4 my-4 max-h-[98vh] flex flex-col">
//         {/* Header */}
//         <div className="bg-gradient-to-r from-emerald-600 to-teal-700 flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0 rounded-t-xl">
//           <h3 className="text-lg font-semibold text-white">
//             Add New Fitness Program
//           </h3>
//           <button
//             onClick={onClose}
//             className="text-white hover:text-gray-200 transition-colors"
//           >
//             <FiX className="h-5 w-5" />
//           </button>
//         </div>

//         {/* Form with scrolling */}
//         <form
//           onSubmit={handleSubmit}
//           className="flex flex-col flex-1 overflow-hidden"
//         >
//           <div className="flex-1 overflow-y-auto p-4">
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//               {/* Left Column - Basic Info */}
//               <div className="space-y-3">
//                 <div className="grid grid-cols-2 gap-3">
//                   <div>
//                     <label
//                       htmlFor="category"
//                       className="block text-xs font-medium text-gray-700 mb-1"
//                     >
//                       Category
//                     </label>
//                     <select
//                       id="category"
//                       name="category"
//                       value={formData.category}
//                       onChange={handleCategoryChange}
//                       className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                     >
//                       {categories.map((category) => (
//                         <option key={category} value={category}>
//                           {category}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                   <div>
//                     <label
//                       htmlFor="subCategory"
//                       className="block text-xs font-medium text-gray-700 mb-1"
//                     >
//                       Sub Category
//                     </label>
//                     <select
//                       id="subCategory"
//                       name="subCategory"
//                       value={formData.subCategory}
//                       onChange={handleSubCategoryChange}
//                       className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                     >
//                       {subCategories[formData.category].map((subCategory) => (
//                         <option key={subCategory} value={subCategory}>
//                           {subCategory}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="status"
//                     className="block text-xs font-medium text-gray-700 mb-1"
//                   >
//                     Status
//                   </label>
//                   <select
//                     id="status"
//                     name="status"
//                     value={formData.status}
//                     onChange={handleChange}
//                     className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                   >
//                     <option value="active">Active</option>
//                     <option value="inactive">Inactive</option>
//                   </select>
//                 </div>

//                 {/* Credit Value and Credits fields */}
//                 <div className="grid grid-cols-2 gap-3">
//                   <div>
//                     <label
//                       htmlFor="creditValue"
//                       className="block text-xs font-medium text-gray-700 mb-1"
//                     >
//                       Credit Value (₹)
//                     </label>
//                     <select
//                       id="creditValue"
//                       name="creditValue"
//                       value={formData.creditValue}
//                       onChange={(e) =>
//                         handleCreditValueChange(Number(e.target.value))
//                       }
//                       className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                     >
//                       <option value={50}>₹50 per credit</option>
//                       <option value={100}>₹100 per credit</option>
//                       <option value={200}>₹200 per credit</option>
//                     </select>
//                   </div>
//                   <div>
//                     <label
//                       htmlFor="credits"
//                       className="block text-xs font-medium text-gray-700 mb-1"
//                     >
//                       Credits (Admin's Choice)
//                     </label>
//                     <select
//                       id="credits"
//                       name="credits"
//                       value={formData.credits}
//                       onChange={(e) =>
//                         handleCreditsChange(Number(e.target.value))
//                       }
//                       className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
//                     >
//                       <option value={1}>1 Credit</option>
//                       <option value={2}>2 Credits</option>
//                       <option value={3}>3 Credits</option>
//                       <option value={4}>4 Credits</option>
//                       <option value={5}>5 Credits</option>
//                       <option value={10}>10 Credits</option>
//                       <option value={20}>20 Credits</option>
//                     </select>
//                   </div>
//                 </div>

//                 <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-lg border border-purple-100">
//                   <div className="flex flex-col">
//                     <div className="flex items-center mb-1">
//                       <FiCreditCard className="text-purple-600 mr-2" />
//                       <span className="text-xs font-medium text-purple-800">
//                         Credit Summary
//                       </span>
//                     </div>
//                     <div className="text-xs text-gray-700">
//                       <div className="flex justify-between mb-0.5">
//                         <span>Credit Value:</span>
//                         <span className="font-medium">
//                           ₹{formData.creditValue}
//                         </span>
//                       </div>
//                       <div className="flex justify-between mb-0.5">
//                         <span>Credits:</span>
//                         <span className="font-medium">{formData.credits}</span>
//                       </div>
//                       <div className="flex justify-between">
//                         <span>Total Value:</span>
//                         <span className="font-medium">₹{totalValue}</span>
//                       </div>
//                       <div className="flex justify-between mt-0.5">
//                         <span>Value per Credit:</span>
//                         <span className="font-medium">
//                           ₹{valuePerCredit.toFixed(2)}
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Right Column - Image Display */}
//               <div className="space-y-3">
//                 <div>
//                   <label className="block text-xs font-medium text-gray-700 mb-1">
//                     Program Image
//                   </label>
//                   <div className="flex justify-center px-3 pt-3 pb-3 border border-gray-300 border-dashed rounded">
//                     <div className="space-y-1 text-center">
//                       <img
//                         src={`https://picsum.photos/seed/fitness/300/300.jpg`}
//                         alt="Program preview"
//                         className="h-20 w-20 object-cover rounded shadow-md"
//                       />
//                       <div className="text-xs text-gray-600">
//                         Default image will be used
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Pricing Table */}
//             <div className="mt-4">
//               <div className="flex justify-between items-center mb-2">
//                 <h4 className="text-sm font-semibold text-gray-700">
//                   Pricing Options
//                 </h4>
//                 <button
//                   type="button"
//                   onClick={addPricingRow}
//                   className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-1 text-xs rounded hover:bg-emerald-700 transition-colors"
//                 >
//                   <FiPlus className="h-3 w-3" /> Add Pricing
//                 </button>
//               </div>
//               <div className="overflow-x-auto border border-gray-200 rounded">
//                 <table className="w-full text-xs">
//                   <thead className="bg-gray-100 text-gray-700">
//                     <tr>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Category
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Sub Category
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Trainer Price (₹)
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Sale Price (₹)
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Offer %
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         CGST (%)
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         SGST (%)
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         APP %
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         APP Amount (₹)
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Credits
//                       </th>
//                       <th className="px-1 py-1 border border-gray-200">
//                         Remove
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {pricings.map((p) => (
//                       <tr key={p.id} className="text-center hover:bg-gray-50">
//                         <td className="px-1 py-1 border border-gray-200">
//                           <select
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded bg-white"
//                             value={p.category}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "category",
//                                 e.target.value
//                               )
//                             }
//                           >
//                             {categories.map((category) => (
//                               <option key={category} value={category}>
//                                 {category}
//                               </option>
//                             ))}
//                           </select>
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200">
//                           <select
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded bg-white"
//                             value={p.subCategory}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "subCategory",
//                                 e.target.value
//                               )
//                             }
//                           >
//                             {subCategories[p.category].map((subCategory) => (
//                               <option key={subCategory} value={subCategory}>
//                                 {subCategory}
//                               </option>
//                             ))}
//                           </select>
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200">
//                           <input
//                             type="number"
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
//                             value={p.trainerPrice}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "trainerPrice",
//                                 Number(e.target.value)
//                               )
//                             }
//                             min="0"
//                           />
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200">
//                           <input
//                             type="number"
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
//                             value={p.salePrice}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "salePrice",
//                                 Number(e.target.value)
//                               )
//                             }
//                             min="0"
//                           />
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200">
//                           <input
//                             type="number"
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
//                             value={p.offerPercentage}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "offerPercentage",
//                                 Number(e.target.value)
//                               )
//                             }
//                             min="0"
//                             max="100"
//                           />
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200 text-xs">
//                           <input
//                             type="number"
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
//                             value={p.cgst}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "cgst",
//                                 Number(e.target.value)
//                               )
//                             }
//                             min="0"
//                             max="100"
//                           />
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200 text-xs">
//                           <input
//                             type="number"
//                             className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
//                             value={p.sgst}
//                             onChange={(e) =>
//                               handlePricingChange(
//                                 p.id,
//                                 "sgst",
//                                 Number(e.target.value)
//                               )
//                             }
//                             min="0"
//                             max="100"
//                           />
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200 text-xs">
//                           {p.appPercentage || 0}%
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200 bg-gray-50 text-xs">
//                           {formatNumber(p.appAmount)}
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200 text-xs">
//                           <div className="flex items-center justify-center">
//                             <FiCreditCard className="mr-1 text-purple-600" />
//                             <span className="font-medium">{p.credits}</span>
//                           </div>
//                         </td>
//                         <td className="px-1 py-1 border border-gray-200">
//                           <button
//                             type="button"
//                             onClick={() => removePricingRow(p.id)}
//                             className="text-red-500 hover:text-red-700 p-0.5"
//                             disabled={pricings.length === 1}
//                             title={
//                               pricings.length === 1
//                                 ? "At least one pricing required"
//                                 : "Remove pricing"
//                             }
//                           >
//                             <FiTrash2 className="h-3 w-3" />
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>

//           {/* Submit Buttons */}
//           <div className="flex justify-end space-x-2 p-4 border-t border-gray-200 flex-shrink-0 bg-gray-50">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors duration-200"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="px-4 py-2 text-sm bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded hover:from-emerald-700 hover:to-teal-800 transition-all duration-200 shadow-md"
//             >
//               Add Program
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// src/modules/fitness/components/AddFitnessMasterModal.tsx
import React, { useState, useEffect } from "react";
import { useAppDispatch } from "../../../../store/hooks";
import { addFitnessMaster } from "../fitnessMasterSlice";
import { FitnessMaster, FitnessPricing } from "../fitnessMasterSlice";
import { FiX, FiImage, FiPlus, FiTrash2, FiCreditCard } from "react-icons/fi";

const categories = [
  "Workouts",
  "Yoga & Mindfulness",
  "Diet & Nutrition",
  "Fitness Programs",
  "Gym & Equipment",
  "Personal Training",
  "Sports & Activities",
  "Health & Recovery",
  "Memberships & Plans",
  "Tracking & Assessments",
];

const subCategories = {
  Workouts: [
    "Strength Training",
    "Cardio Training",
    "Functional Training",
    "HIIT (High Intensity Interval Training)",
    "CrossFit",
    "Bodyweight Workouts",
    "Circuit Training",
    "Core & Abs",
    "Full Body Workout",
  ],
  "Yoga & Mindfulness": [
    "Hatha Yoga",
    "Vinyasa Yoga",
    "Power Yoga",
    "Ashtanga Yoga",
    "Yin Yoga",
    "Prenatal Yoga",
    "Postnatal Yoga",
    "Meditation",
    "Pranayama (Breathing Exercises)",
  ],
  "Diet & Nutrition": [
    "Weight Loss Diet",
    "Weight Gain Diet",
    "Keto Diet",
    "Vegan Diet",
    "High Protein Diet",
    "Balanced Diet Plans",
    "Meal Plans",
    "Supplements Guidance",
  ],
  "Fitness Programs": [
    "Fat Loss Program",
    "Muscle Building Program",
    "Home Workout Program",
    "Beginner Fitness Program",
    "Advanced Training Program",
    "Transformation Program",
    "Corporate Wellness Program",
  ],
  "Gym & Equipment": [
    "Dumbbells",
    "Barbells",
    "Resistance Bands",
    "Kettlebells",
    "Treadmills",
    "Exercise Bikes",
    "Rowing Machines",
    "Home Gym Equipment",
  ],
  "Personal Training": [
    "Personal Trainer (In-Gym)",
    "Online Personal Training",
    "One-on-One Coaching",
    "Group Training",
    "Customized Workout Plans",
  ],
  "Sports & Activities": [
    "Zumba",
    "Aerobics",
    "Dance Fitness",
    "Boxing",
    "MMA Training",
    "Swimming",
    "Cycling",
    "Running",
  ],
  "Health & Recovery": [
    "Physiotherapy",
    "Stretching & Mobility",
    "Injury Recovery",
    "Foam Rolling",
    "Massage Therapy",
    "Rest & Recovery Programs",
  ],
  "Memberships & Plans": [
    "Monthly Membership",
    "Quarterly Membership",
    "Annual Membership",
    "Trial Pass",
    "Day Pass",
    "Corporate Plans",
  ],
  "Tracking & Assessments": [
    "BMI Assessment",
    "Body Fat Analysis",
    "Fitness Assessment",
    "Progress Tracking",
    "Diet Tracking",
    "Workout Logs",
  ],
};

interface AddFitnessMasterModalProps {
  onClose: () => void;
}

export default function AddFitnessMasterModal({
  onClose,
}: AddFitnessMasterModalProps) {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    category: "Workouts",
    subCategory: "Strength Training",
    status: "active" as "active" | "inactive",
    creditValue: 100, // Default credit value (required)
    credits: 1, // Default credits (required)
  });

  const [pricings, setPricings] = useState<FitnessPricing[]>([
    {
      id: `${Date.now()}`,
      category: "Workouts",
      subCategory: "Strength Training",
      trainerPrice: 0,
      salePrice: 0,
      offerPercentage: 0,
      appPercentage: 0,
      appAmount: 0,
      cgst: 0,
      sgst: 0,
      credits: 1, // Default credits for pricing
      status: true,
    },
  ]);

  // Update all pricings when admin changes credit value
  useEffect(() => {
    setPricings((prev) =>
      prev.map((pricing) => ({
        ...pricing,
        credits: Math.ceil(pricing.salePrice / formData.creditValue),
      }))
    );
  }, [formData.creditValue]);

  // Update all pricings when admin changes credits
  useEffect(() => {
    setPricings((prev) =>
      prev.map((pricing) => ({
        ...pricing,
        credits: formData.credits,
      }))
    );
  }, [formData.credits]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreditValueChange = (value: number) => {
    setFormData((prev) => ({
      ...prev,
      creditValue: value,
    }));
  };

  const handleCreditsChange = (value: number) => {
    setFormData((prev) => ({
      ...prev,
      credits: value,
    }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const category = e.target.value;
    const subCategory = subCategories[category][0];

    setFormData((prev) => ({
      ...prev,
      category,
      subCategory,
    }));

    // Update pricings with new category and subcategory
    setPricings((prev) =>
      prev.map((p) => ({
        ...p,
        category,
        subCategory,
      }))
    );
  };

  const handleSubCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const subCategory = e.target.value;

    setFormData((prev) => ({
      ...prev,
      subCategory,
    }));

    // Update pricings with new subcategory
    setPricings((prev) =>
      prev.map((p) => ({
        ...p,
        subCategory,
      }))
    );
  };

  // Helper function to safely format numbers
  const formatNumber = (
    value: number | undefined | null,
    decimals = 2
  ): string => {
    if (value === undefined || value === null || isNaN(value)) {
      return "0.00";
    }
    return value.toFixed(decimals);
  };

  const handlePricingChange = (
    id: string,
    field: keyof FitnessPricing,
    value: any
  ) => {
    setPricings((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, [field]: value };

          // Auto-calculate values when trainerPrice or salePrice changes
          if (
            field === "trainerPrice" ||
            field === "salePrice" ||
            field === "offerPercentage"
          ) {
            const trainerPrice =
              field === "trainerPrice" ? value : p.trainerPrice;
            const salePrice = field === "salePrice" ? value : p.salePrice;
            const offer =
              field === "offerPercentage" ? value : p.offerPercentage;

            const offerAmount = (offer / 100) * salePrice;
            const appSalePrice = salePrice - trainerPrice - offerAmount;
            const appPercentage =
              salePrice > 0 ? Math.round((appSalePrice / salePrice) * 100) : 0;
            const appAmount = Math.floor((appPercentage / 100) * salePrice);

            // Calculate credits based on credit value from formData
            const credits = Math.ceil(salePrice / formData.creditValue);

            return {
              ...updated,
              appPercentage,
              appAmount,
              credits,
            };
          }

          return updated;
        }
        return p;
      })
    );
  };

  const addPricingRow = () => {
    setPricings((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        category: formData.category,
        subCategory: formData.subCategory,
        trainerPrice: 0,
        salePrice: 0,
        offerPercentage: 0,
        appPercentage: 0,
        appAmount: 0,
        cgst: 0,
        sgst: 0,
        credits: 1, // Default credits
        status: true,
      },
    ]);
  };

  const removePricingRow = (id: string) => {
    if (pricings.length === 1) return;
    setPricings((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Generate random image if not provided
    const seed = Math.random().toString(36).substring(7);
    const image = `https://picsum.photos/seed/${seed}/300/300.jpg`;

    // Create a new FitnessMaster object with all required fields
    const newFitnessMaster: Omit<
      FitnessMaster,
      "id" | "createdAt" | "updatedAt"
    > = {
      ...formData,
      image,
      pricings,
    };

    dispatch(addFitnessMaster(newFitnessMaster));
    onClose();
  };

  // Calculate total value for display
  const totalValue = formData.creditValue * formData.credits;
  const valuePerCredit =
    formData.credits > 0 ? totalValue / formData.credits : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl mx-4 my-4 max-h-[98vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0 rounded-t-xl">
          <h3 className="text-lg font-semibold text-white">
            Add New Fitness Program
          </h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Form with scrolling */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left Column - Basic Info */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="category"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleCategoryChange}
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                      required
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="subCategory"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Sub Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="subCategory"
                      name="subCategory"
                      value={formData.subCategory}
                      onChange={handleSubCategoryChange}
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                      required
                    >
                      {subCategories[formData.category].map((subCategory) => (
                        <option key={subCategory} value={subCategory}>
                          {subCategory}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="status"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                    required
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                {/* Credit Value and Credits fields - Changed to input type */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="creditValue"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Credit Value (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="creditValue"
                      name="creditValue"
                      value={formData.creditValue}
                      onChange={(e) =>
                        handleCreditValueChange(Number(e.target.value))
                      }
                      min="1"
                      step="1"
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="credits"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Credits <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="credits"
                      name="credits"
                      value={formData.credits}
                      onChange={(e) =>
                        handleCreditsChange(Number(e.target.value))
                      }
                      min="1"
                      step="1"
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-lg border border-purple-100">
                  <div className="flex flex-col">
                    <div className="flex items-center mb-1">
                      <FiCreditCard className="text-purple-600 mr-2" />
                      <span className="text-xs font-medium text-purple-800">
                        Credit Summary
                      </span>
                    </div>
                    <div className="text-xs text-gray-700">
                      <div className="flex justify-between mb-0.5">
                        <span>Credit Value:</span>
                        <span className="font-medium">
                          ₹{formData.creditValue}
                        </span>
                      </div>
                      <div className="flex justify-between mb-0.5">
                        <span>Credits:</span>
                        <span className="font-medium">{formData.credits}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Value:</span>
                        <span className="font-medium">₹{totalValue}</span>
                      </div>
                      <div className="flex justify-between mt-0.5">
                        <span>Value per Credit:</span>
                        <span className="font-medium">
                          ₹{valuePerCredit.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Image Display */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Program Image
                  </label>
                  <div className="flex justify-center px-3 pt-3 pb-3 border border-gray-300 border-dashed rounded">
                    <div className="space-y-1 text-center">
                      <img
                        src={`https://picsum.photos/seed/fitness/300/300.jpg`}
                        alt="Program preview"
                        className="h-20 w-20 object-cover rounded shadow-md"
                      />
                      <div className="text-xs text-gray-600">
                        Default image will be used
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Table */}
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-sm font-semibold text-gray-700">
                  Pricing Options
                </h4>
                <button
                  type="button"
                  onClick={addPricingRow}
                  className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-1 text-xs rounded hover:bg-emerald-700 transition-colors"
                >
                  <FiPlus className="h-3 w-3" /> Add Pricing
                </button>
              </div>
              <div className="overflow-x-auto border border-gray-200 rounded">
                <table className="w-full text-xs">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="px-1 py-1 border border-gray-200">
                        Category
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        Sub Category
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        Trainer Price (₹)
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        Sale Price (₹)
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        Offer %
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        CGST (%)
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        SGST (%)
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        APP %
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        APP Amount (₹)
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        Credits (Auto)
                      </th>
                      <th className="px-1 py-1 border border-gray-200">
                        Remove
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricings.map((p) => (
                      <tr key={p.id} className="text-center hover:bg-gray-50">
                        <td className="px-1 py-1 border border-gray-200">
                          <select
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded bg-white"
                            value={p.category}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "category",
                                e.target.value
                              )
                            }
                          >
                            {categories.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-1 py-1 border border-gray-200">
                          <select
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded bg-white"
                            value={p.subCategory}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "subCategory",
                                e.target.value
                              )
                            }
                          >
                            {subCategories[p.category].map((subCategory) => (
                              <option key={subCategory} value={subCategory}>
                                {subCategory}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-1 py-1 border border-gray-200">
                          <input
                            type="number"
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
                            value={p.trainerPrice}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "trainerPrice",
                                Number(e.target.value)
                              )
                            }
                            min="0"
                          />
                        </td>
                        <td className="px-1 py-1 border border-gray-200">
                          <input
                            type="number"
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
                            value={p.salePrice}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "salePrice",
                                Number(e.target.value)
                              )
                            }
                            min="0"
                          />
                        </td>
                        <td className="px-1 py-1 border border-gray-200">
                          <input
                            type="number"
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
                            value={p.offerPercentage}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "offerPercentage",
                                Number(e.target.value)
                              )
                            }
                            min="0"
                            max="100"
                          />
                        </td>
                        <td className="px-1 py-1 border border-gray-200 text-xs">
                          <input
                            type="number"
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
                            value={p.cgst}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "cgst",
                                Number(e.target.value)
                              )
                            }
                            min="0"
                            max="100"
                          />
                        </td>
                        <td className="px-1 py-1 border border-gray-200 text-xs">
                          <input
                            type="number"
                            className="w-full px-1 py-0.5 text-xs border border-gray-300 rounded"
                            value={p.sgst}
                            onChange={(e) =>
                              handlePricingChange(
                                p.id,
                                "sgst",
                                Number(e.target.value)
                              )
                            }
                            min="0"
                            max="100"
                          />
                        </td>
                        <td className="px-1 py-1 border border-gray-200 text-xs">
                          {p.appPercentage || 0}%
                        </td>
                        <td className="px-1 py-1 border border-gray-200 bg-gray-50 text-xs">
                          {formatNumber(p.appAmount)}
                        </td>
                        <td className="px-1 py-1 border border-gray-200 bg-gray-50 text-xs">
                          <div className="flex items-center justify-center">
                            <FiCreditCard className="mr-1 text-purple-600" />
                            <span className="font-medium">
                              {Math.ceil(p.salePrice / formData.creditValue)}
                            </span>
                          </div>
                        </td>
                        <td className="px-1 py-1 border border-gray-200">
                          <button
                            type="button"
                            onClick={() => removePricingRow(p.id)}
                            className="text-red-500 hover:text-red-700 p-0.5"
                            disabled={pricings.length === 1}
                            title={
                              pricings.length === 1
                                ? "At least one pricing required"
                                : "Remove pricing"
                            }
                          >
                            <FiTrash2 className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-2 p-4 border-t border-gray-200 flex-shrink-0 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded hover:from-emerald-700 hover:to-teal-800 transition-all duration-200 shadow-md"
            >
              Add Program
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
