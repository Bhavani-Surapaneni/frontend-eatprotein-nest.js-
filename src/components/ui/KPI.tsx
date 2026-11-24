import React, { useEffect, useState } from "react";
import {
  FaShoppingCart,
  FaUserFriends,
  FaBoxOpen,
  FaStoreAlt,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaClock,
  FaUserTie,
} from "react-icons/fa";
import { loadDashboard } from "../../api/loaders";

type Dashboard = Awaited<ReturnType<typeof loadDashboard>>;

const inr = (v: number) => "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 0 });
const count = (v: number) => v.toLocaleString("en-IN");

const colorMap: Record<string, { bg: string; iconBg: string; iconText: string; border: string }> = {
  blue: { bg: "bg-blue-50", iconBg: "bg-blue-100", iconText: "text-blue-600", border: "border-blue-100" },
  green: { bg: "bg-green-50", iconBg: "bg-green-100", iconText: "text-green-600", border: "border-green-100" },
  purple: { bg: "bg-purple-50", iconBg: "bg-purple-100", iconText: "text-purple-600", border: "border-purple-100" },
  orange: { bg: "bg-orange-50", iconBg: "bg-orange-100", iconText: "text-orange-600", border: "border-orange-100" },
  indigo: { bg: "bg-indigo-50", iconBg: "bg-indigo-100", iconText: "text-indigo-600", border: "border-indigo-100" },
  teal: { bg: "bg-teal-50", iconBg: "bg-teal-100", iconText: "text-teal-600", border: "border-teal-100" },
  emerald: { bg: "bg-emerald-50", iconBg: "bg-emerald-100", iconText: "text-emerald-600", border: "border-emerald-100" },
  amber: { bg: "bg-amber-50", iconBg: "bg-amber-100", iconText: "text-amber-600", border: "border-amber-100" },
};

/** Headline figures from Dashboard/getInfo (all time). */
function KPI() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard()
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the dashboard"));
  }, []);

  if (error) {
    return <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>;
  }

  const v = (f: (d: Dashboard) => string) => (data ? f(data) : "…");
  const kpis = [
    { id: "orders", title: "Total Orders", value: v((d) => count(d.totalOrders)), note: "All stores", icon: <FaShoppingCart />, color: "blue" },
    { id: "customers", title: "Customers", value: v((d) => count(d.totalCustomers)), note: "Registered app users", icon: <FaUserFriends />, color: "green" },
    { id: "products", title: "Products", value: v((d) => count(d.totalProducts)), note: "Master catalogue", icon: <FaBoxOpen />, color: "purple" },
    { id: "stores", title: "Total Stores", value: v((d) => count(d.totalStores)), note: "Store Management", icon: <FaStoreAlt />, color: "indigo" },
    { id: "locations", title: "Locations", value: v((d) => count(d.totalLocations)), note: "Areas with stores", icon: <FaMapMarkerAlt />, color: "teal" },
    { id: "staff", title: "Team & Partners", value: v((d) => count(d.totalEmployees)), note: "Staff, franchise and delivery", icon: <FaUserTie />, color: "orange" },
    { id: "revenue", title: "Total Order Value", value: v((d) => inr(d.totalPayments)), note: `App share ${v((d) => inr(d.totalAppAmount))}`, icon: <FaRupeeSign />, color: "emerald" },
    { id: "pending", title: "Pending FO Payouts", value: v((d) => inr(d.foPaymentPending)), note: `Delivery charges ${v((d) => inr(d.dbTotal))}`, icon: <FaClock />, color: "amber" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {kpis.map((kpi) => {
        const colors = colorMap[kpi.color] ?? colorMap.blue;
        return (
          <div
            key={kpi.id}
            className={`${colors.bg} rounded-xl shadow-sm ${colors.border} border p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`${colors.iconBg} p-3 rounded-lg group-hover:scale-110 transition-transform duration-300`}>
                <div className={`text-2xl ${colors.iconText}`}>{kpi.icon}</div>
              </div>
            </div>
            <div className="text-gray-700 text-sm font-medium mb-1">{kpi.title}</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{kpi.value}</div>
            <div className="text-xs text-gray-500">{kpi.note}</div>
          </div>
        );
      })}
    </div>
  );
}

export default KPI;
