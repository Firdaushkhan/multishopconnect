import React from "react";
import { X } from "lucide-react";
import { formatIndianDateTime } from "../utils/dateTime";

export default function DemandListModal({
  demands = [],
  onClose,
  onSelectDemand,
}) {
  if (!demands || demands.length === 0) return null;

  // Date heading (all demands same date ke honge)
  const dateLabel = new Date(
    demands[0].createdAt || demands[0].deadline
  ).toDateString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg relative">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            Demands • {dateLabel}
          </h2>

          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* LIST */}
        <div className="max-h-[60vh] overflow-y-auto divide-y">
          {demands.map((demand, index) => (
            <div
              key={demand.id}
              onClick={() => onSelectDemand(demand)}
              className="px-6 py-4 cursor-pointer hover:bg-gray-50"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-900">
                     {index + 1}.{demand.title}
                  </p>
                 <p className="text-sm text-gray-500">
  Deadline: {formatIndianDateTime(demand.deadline)}
</p>

{demand.deliveryRequestBefore && (
  <p className="text-sm text-orange-500 mt-1">
    Delivery before: {formatIndianDateTime(demand.deliveryRequestBefore)}
  </p>
)}
                </div>

                <span className="text-sm text-blue-600">
                  {demand.offers?.length || 0} offers
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end px-6 py-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
