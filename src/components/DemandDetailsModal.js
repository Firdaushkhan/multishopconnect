import React from 'react';
import { X, DollarSign, Calendar, Clock, Package, User, MessageSquare } from 'lucide-react';
import { formatIndianDateTime } from "../utils/dateTime";
export default function DemandDetailsModal({ demand, onClose }) {
  if (!demand) return null;

  const isExpired = Date.now() > demand.deadlineTimestamp;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="border-b p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{demand.title}</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className={`px-3 py-1 rounded-full text-sm ${isExpired ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                  {isExpired ? 'Expired' : 'Active'}
                </span>
               <span className="text-sm text-gray-700 font-medium ml-2">
  Created: {formatIndianDateTime(
    demand.createdAtTimestamp || demand.createdAt
  )}
</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700">{demand.description}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Expected Price</p>
                    <p className="font-medium">{demand.price}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Deadline</p>
                   <p className="font-medium">
                      {formatIndianDateTime(demand.deadline)}
                    </p>
                  </div>
                </div>
                {/* 🚚 DELIVERY REQUEST BEFORE */}
                  {demand.deliveryRequestBefore && (
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-orange-400" />
                 <div>
                   <p className="text-sm text-gray-500">Delivery Request Before</p>
                   <p className="font-medium">
                    {formatIndianDateTime(demand.deliveryRequestBefore)}
                  </p>
                 </div>
               </div>
                    )}
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className={`font-medium ${isExpired ? 'text-red-600' : 'text-green-600'}`}>
                      {isExpired ? 'Deadline Passed' : 'Accepting Offers'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            


            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Offer Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Total Offers</p>
                    <p className="text-2xl font-bold">{demand.offers?.length || 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Posted By</p>
                    <p className="font-medium">{demand.userName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Contact</p>
                    <p className="font-medium">{demand.userEmail}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {isExpired&& demand.offers && demand.offers.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Offers Received</h3>
              <div className="space-y-4">
                {demand.offers.slice(0, 3).map((offer, index) => (
                  <div key={index} className="border-l-4 border-green-500 pl-4 py-3 bg-green-50 rounded-r-lg">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-medium">{offer.shopName}</p>
                      <span className="text-sm text-gray-500">{offer.submittedAt}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Rate:</span> {offer.rate}
                      </div>
                      <div>
                        <span className="text-gray-500">Quantity:</span> {offer.quantity}
                      </div>
                      <div>
                        <span className="text-gray-500">Delivery:</span> {offer.deliveryDate}
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span> 
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded ml-1">
                          {offer.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {demand.offers.length > 3 && (
                  <p className="text-sm text-gray-500 text-center">
                    ...and {demand.offers.length - 3} more offers
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="border-t pt-6">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500">Demand ID</p>
                <p className="font-medium">{demand.id}</p>
              </div>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
