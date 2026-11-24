import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiTool } from "react-icons/fi";

/**
 * Sidebar sections the template lists but that have no screen and no API yet
 * (diet plans, labs, recipe orders, reports...). Clearer than "page not found".
 */
export default function NotBuiltPage() {
  const { pathname } = useLocation();
  const name = pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/-/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md text-center bg-white rounded-xl shadow-sm p-10">
        <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
          <FiTool size={26} />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">{name} isn't built yet</h1>
        <p className="text-gray-600 mb-6">This section is planned, but neither the screen nor the API behind it exists yet.</p>
        <Link to="/dashboard" className="inline-block px-4 py-2 bg-[#258440] text-white rounded-lg hover:bg-[#1E803A]">
          Back to the dashboard
        </Link>
      </div>
    </div>
  );
}
