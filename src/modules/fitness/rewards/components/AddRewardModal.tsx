// // src/modules/rewards/components/AddRewardModal.tsx
// import React, { useState } from "react";
// import { useAppDispatch } from "../../../../store/hooks";
// import { addReward, Reward } from "../rewardsSlice";
// import {
//   FiX,
//   FiDollarSign,
//   FiCalendar,
//   FiPackage,
//   FiUser,
//   FiInfo,
// } from "react-icons/fi";

// interface AddRewardModalProps {
//   onClose: () => void;
// }

// const AddRewardModal: React.FC<AddRewardModalProps> = ({ onClose }) => {
//   const dispatch = useAppDispatch();
//   const [formData, setFormData] = useState<Partial<Reward>>({
//     name: "",
//     description: "",
//     category: "Food",
//     pointsRequired: 100,
//     value: 0,
//     available: true,
//     limitPerMember: 1,
//     validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
//       .toISOString()
//       .slice(0, 10),
//     partner: "",
//     partnerType: "Nutrition Company",
//     stockCount: 10,
//     featured: false,
//     popular: false,
//     redemptionInstructions: "",
//     termsAndConditions: "",
//   });

//   const [categoryOptions] = useState([
//     "Food",
//     "Merchandise",
//     "Service",
//     "Fitness Equipment",
//     "Nutrition",
//     "Apparel",
//     "Wellness",
//     "Services",
//     "Digital",
//     "Travel",
//     "Entertainment",
//   ]);

//   const [partnerOptions] = useState([
//     "NutriMax",
//     "FitGear Pro",
//     "Healthy Eats",
//     "Personal Training Co.",
//     "ActiveWear",
//     "Zen Spa",
//     "Fitness App Plus",
//     "Travel Fit",
//     "StreamFit",
//   ]);

//   const [partnerTypeOptions] = useState([
//     "Nutrition Company",
//     "Fitness Brand",
//     "Retailer",
//     "Service Provider",
//     "Digital Platform",
//     "Travel Agency",
//     "Entertainment",
//   ]);

//   const handleChange = (
//     e: React.ChangeEvent<
//       HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
//     >
//   ) => {
//     const { name, value, type } = e.target;
//     const checked = (e.target as HTMLInputElement).checked;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     const newReward: Reward = {
//       id: Date.now().toString(),
//       name: formData.name || "",
//       image: `https://picsum.photos/seed/reward${Date.now()}/100/100.jpg`,
//       description: formData.description || "",
//       category: formData.category || "Food",
//       pointsRequired: formData.pointsRequired || 100,
//       value: formData.value || 0,
//       available: formData.available ?? true,
//       limitPerMember: formData.limitPerMember || 1,
//       validUntil: formData.validUntil || new Date().toISOString().slice(0, 10),
//       partner: formData.partner || "",
//       partnerType: formData.partnerType || "Nutrition Company",
//       stockCount: formData.stockCount || 0,
//       featured: formData.featured ?? false,
//       popular: formData.popular ?? false,
//       redemptionInstructions: formData.redemptionInstructions || "",
//       termsAndConditions: formData.termsAndConditions || "",
//       created: new Date().toISOString().slice(0, 19).replace("T", " "),
//     };

//     dispatch(addReward(newReward));
//     onClose();
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
//         <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-teal-700 text-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
//           <h2 className="text-xl font-semibold">Add New Reward</h2>
//           <button onClick={onClose} className="text-white hover:text-gray-100">
//             <FiX className="h-6 w-6" />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Reward Name
//               </label>
//               <input
//                 type="text"
//                 name="name"
//                 value={formData.name}
//                 onChange={handleChange}
//                 required
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Category
//               </label>
//               <select
//                 name="category"
//                 value={formData.category}
//                 onChange={handleChange}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               >
//                 {categoryOptions.map((cat) => (
//                   <option key={cat} value={cat}>
//                     {cat}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Points Required
//               </label>
//               <input
//                 type="number"
//                 name="pointsRequired"
//                 value={formData.pointsRequired}
//                 onChange={handleChange}
//                 required
//                 min="1"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Value (₹)
//               </label>
//               <input
//                 type="number"
//                 name="value"
//                 value={formData.value}
//                 onChange={handleChange}
//                 min="0"
//                 step="0.01"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Partner
//               </label>
//               <input
//                 type="text"
//                 name="partner"
//                 value={formData.partner}
//                 onChange={handleChange}
//                 list="partners"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//               <datalist id="partners">
//                 {partnerOptions.map((partner) => (
//                   <option key={partner} value={partner} />
//                 ))}
//               </datalist>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Partner Type
//               </label>
//               <select
//                 name="partnerType"
//                 value={formData.partnerType}
//                 onChange={handleChange}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               >
//                 {partnerTypeOptions.map((type) => (
//                   <option key={type} value={type}>
//                     {type}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Valid Until
//               </label>
//               <input
//                 type="date"
//                 name="validUntil"
//                 value={formData.validUntil}
//                 onChange={handleChange}
//                 required
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Stock Count
//               </label>
//               <input
//                 type="number"
//                 name="stockCount"
//                 value={formData.stockCount}
//                 onChange={handleChange}
//                 required
//                 min="0"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Limit Per Member
//               </label>
//               <input
//                 type="number"
//                 name="limitPerMember"
//                 value={formData.limitPerMember}
//                 onChange={handleChange}
//                 required
//                 min="1"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//               />
//             </div>

//             <div className="flex items-center space-x-4">
//               <label className="flex items-center">
//                 <input
//                   type="checkbox"
//                   name="available"
//                   checked={formData.available}
//                   onChange={handleChange}
//                   className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
//                 />
//                 <span className="ml-2 text-sm text-gray-700">Available</span>
//               </label>
//               <label className="flex items-center">
//                 <input
//                   type="checkbox"
//                   name="featured"
//                   checked={formData.featured}
//                   onChange={handleChange}
//                   className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
//                 />
//                 <span className="ml-2 text-sm text-gray-700">Featured</span>
//               </label>
//               <label className="flex items-center">
//                 <input
//                   type="checkbox"
//                   name="popular"
//                   checked={formData.popular}
//                   onChange={handleChange}
//                   className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
//                 />
//                 <span className="ml-2 text-sm text-gray-700">Popular</span>
//               </label>
//             </div>
//           </div>

//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Description
//             </label>
//             <textarea
//               name="description"
//               value={formData.description}
//               onChange={handleChange}
//               rows={3}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//             />
//           </div>

//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Redemption Instructions
//             </label>
//             <textarea
//               name="redemptionInstructions"
//               value={formData.redemptionInstructions}
//               onChange={handleChange}
//               rows={3}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//             />
//           </div>

//           <div className="mb-6">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Terms & Conditions
//             </label>
//             <textarea
//               name="termsAndConditions"
//               value={formData.termsAndConditions}
//               onChange={handleChange}
//               rows={3}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
//             />
//           </div>

//           <div className="flex justify-end gap-3">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-lg hover:from-emerald-700 hover:to-teal-800"
//             >
//               Add Reward
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AddRewardModal;

// src/modules/rewards/components/AddRewardModal.tsx
import React, { useState } from "react";
import { useAppDispatch } from "../../../../store/hooks";
import { addReward, Reward } from "../rewardsSlice";
import {
  FiX,
  FiGift,
  FiCalendar,
  FiTag,
  FiDollarSign,
  FiCreditCard,
  FiUpload,
  FiToggleLeft,
  FiToggleRight,
} from "react-icons/fi";

interface AddRewardModalProps {
  onClose: () => void;
}

const AddRewardModal: React.FC<AddRewardModalProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState<Partial<Reward>>({
    name: "",
    type: "Food",
    pointsRequired: 100,
    rewardValue: "",
    maxPerUser: 1,
    validFrom: new Date().toISOString().slice(0, 10),
    validTo: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    status: "Active",
    image: "",
    category: "",
    description: "",
    limitedStock: false,
    stockCount: undefined,
    fitPassOnly: false,
  });

  const [typeOptions] = useState(["Food", "Pass", "Coupon", "Cash"]);

  const [categoryOptions] = useState([
    "Food & Beverage",
    "Membership",
    "Nutrition",
    "Wellness",
    "Fitness",
  ]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      status: prev.status === "Active" ? "Inactive" : "Active",
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, you would upload the file to a server
      // For now, we'll just use a placeholder URL
      setFormData((prev) => ({
        ...prev,
        image: `https://picsum.photos/seed/reward${Date.now()}/100/100.jpg`,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newReward: Reward = {
      id: Date.now().toString(),
      name: formData.name || "",
      type: (formData.type as Reward["type"]) || "Food",
      pointsRequired: formData.pointsRequired || 100,
      rewardValue: formData.rewardValue || "",
      maxPerUser: formData.maxPerUser || 1,
      validFrom: formData.validFrom || new Date().toISOString().slice(0, 10),
      validTo:
        formData.validTo ||
        new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10),
      status: (formData.status as Reward["status"]) || "Active",
      image:
        formData.image ||
        `https://picsum.photos/seed/reward${Date.now()}/100/100.jpg`,
      createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      category: formData.category,
      description: formData.description,
      limitedStock: formData.limitedStock,
      stockCount: formData.limitedStock ? formData.stockCount : undefined,
      fitPassOnly: formData.fitPassOnly,
    };

    dispatch(addReward(newReward));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-teal-600 to-teal-700 text-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Add New Reward</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-100 transition-colors"
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reward Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FiTag className="inline mr-1" />
                Reward Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FiCreditCard className="inline mr-1" />
                Points Required
              </label>
              <input
                type="number"
                name="pointsRequired"
                value={formData.pointsRequired}
                onChange={handleChange}
                required
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FiDollarSign className="inline mr-1" />
                Reward Value
              </label>
              <input
                type="text"
                name="rewardValue"
                value={formData.rewardValue}
                onChange={handleChange}
                placeholder="e.g., ₹100, 1 Pass, 1 Coupon"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Per User
              </label>
              <input
                type="number"
                name="maxPerUser"
                value={formData.maxPerUser}
                onChange={handleChange}
                required
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select Category</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FiCalendar className="inline mr-1" />
                Valid From
              </label>
              <input
                type="date"
                name="validFrom"
                value={formData.validFrom}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FiCalendar className="inline mr-1" />
                Valid To
              </label>
              <input
                type="date"
                name="validTo"
                value={formData.validTo}
                onChange={handleChange}
                required
                min={formData.validFrom}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={handleStatusToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                    formData.status === "Active" ? "bg-teal-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.status === "Active"
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  ></span>
                </button>
                <span className="ml-3 text-sm text-gray-700">
                  {formData.status === "Active" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FiUpload className="inline mr-1" />
                Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {formData.image && (
                <div className="mt-2">
                  <img
                    src={formData.image}
                    alt="Reward preview"
                    className="h-16 w-16 object-cover rounded"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="mb-6">
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                name="limitedStock"
                checked={formData.limitedStock}
                onChange={handleChange}
                className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
              />
              <label
                htmlFor="limitedStock"
                className="ml-2 block text-sm text-gray-700"
              >
                Limited Stock
              </label>
            </div>
            {formData.limitedStock && (
              <div className="ml-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stock Count
                </label>
                <input
                  type="number"
                  name="stockCount"
                  value={formData.stockCount || ""}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            )}
          </div>

          <div className="mb-6">
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                name="fitPassOnly"
                checked={formData.fitPassOnly}
                onChange={handleChange}
                className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
              />
              <label
                htmlFor="fitPassOnly"
                className="ml-2 block text-sm text-gray-700"
              >
                FitPass Only
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all duration-200 shadow-md"
            >
              Add Reward
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRewardModal;
