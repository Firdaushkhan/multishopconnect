import React, { useState } from 'react';
import { X, Calendar, Clock, DollarSign, Plus } from 'lucide-react';
import { createDemand } from '../services/demandService';

import socket from "../socket";


export default function DemandForm({ currentUser, onClose, onSuccess}) {
  const [demandName, setDemandName] = useState('');
  const [price, setPrice] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [lastTime, setLastTime] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [forms, setForms] = useState([
  {
    demandName: '',
    price: '',
    lastDate: '',
    lastTime: '',
    description: ''
  }
]);

 const isImpersonationMode = false; // ✅ FIX


 const handleSubmit = (e) => {
  e.preventDefault();

   if (isImpersonationMode) return;

 

 if (currentUser.role !== "user" || isImpersonationMode) {
    return;
  }

  for (let i = 0; i < forms.length; i++) {
    const form = forms[i];

    if (!form.demandName || !form.lastDate || !form.lastTime) {
      alert(`Please fill all required fields in Demand #${i + 1}`);
      return;
    }
  }

  // ✅ Sab forms valid hain → submit all
  forms.forEach(form => {
  const deadlineDateTime = `${form.lastDate}T${form.lastTime}`;

  const newDemand = {
    userId: currentUser.id,
    userName: currentUser.name,
    userEmail: currentUser.email,
    title: form.demandName,
    price: form.price || 'Negotiable',
    deadline: new Date(deadlineDateTime).toLocaleString(),
    description: form.description || 'No description'
  };

  createDemand(newDemand);


  console.log("🔥 EMITTING NEW DEMAND", socket.connected);


  const emitNewDemand = (payload) => {
  if (socket.connected) {
    socket.emit("new_demand_created", payload);
  } else {
    socket.once("connect", () => {
      socket.emit("new_demand_created", payload);
    });
  }
};

  socket.emit("new_demand_created", {
  demandId: Date.now(),
  title: form.demandName,
  userId: currentUser.id,
  message: "New demand posted",
});


});


  alert(`${forms.length} demand(s) created successfully!`);

  if (onSuccess) onSuccess();
  if (onClose) onClose();
};





  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];


  const addNewForm = () => {
  setForms(prev => [
    ...prev,
    {
      demandName: '',
      price: '',
      lastDate: '',
      lastTime: '',
      description: ''
    }
  ]);
};



  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="border-b p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Create New Demand</h2>
            <div className="flex items-center gap-2">
  <button
    onClick={addNewForm}
    className="p-2 hover:bg-gray-100 rounded-lg"
    title="Add another demand"
  >
    <Plus className="w-5 h-5" />
  </button>

  <button
    onClick={onClose}
    className="p-2 hover:bg-gray-100 rounded-lg"
  >
    <X className="w-6 h-6" />
  </button>
</div>

          </div>
        </div>

       <form 
           onSubmit={handleSubmit}
       className="p-6 space-y-8 overflow-y-auto max-h-[70vh]">
  {forms.map((form, index) => (
    <div key={index} className="space-y-4 border-b pb-6">
      
      <h3 className="font-semibold text-gray-700">
        Demand #{index + 1}
      </h3>

      <input
        type="text"
        placeholder="Demand Name"
        className="w-full px-4 py-3 border rounded-lg"
        value={form.demandName}
        onChange={e => {
          const updated = [...forms];
          updated[index].demandName = e.target.value;
          setForms(updated);
        }}
      />

      <input
        type="text"
        placeholder="Expected Price"
        className="w-full px-4 py-3 border rounded-lg"
        value={form.price}
        onChange={e => {
          const updated = [...forms];
          updated[index].price = e.target.value;
          setForms(updated);
        }}
      />

      <div className="grid grid-cols-2 gap-4">
        <input
          type="date"
          className="w-full px-4 py-3 border rounded-lg"
          value={form.lastDate}
          onChange={e => {
            const updated = [...forms];
            updated[index].lastDate = e.target.value;
            setForms(updated);
          }}
        />

        <input
          type="time"
          className="w-full px-4 py-3 border rounded-lg"
          value={form.lastTime}
          onChange={e => {
            const updated = [...forms];
            updated[index].lastTime = e.target.value;
            setForms(updated);
          }}
        />
      </div>

      <textarea
        className="w-full px-4 py-3 border rounded-lg h-24"
        placeholder="Description"
        value={form.description}
        onChange={e => {
          const updated = [...forms];
          updated[index].description = e.target.value;
          setForms(updated);
        }}
      />
    </div>
  ))}
      <div className="flex gap-6 pt-6 pb-6 px-3">
  <button
    type="button"
    onClick={onClose}
    className="flex-1 py-3 bg-gray-300 hover:bg-gray-400 rounded-lg"
  >
    Cancel
  </button>

  <button
    type="submit"
    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
  >
    Submit Demand
  </button>
</div>
</form>
      </div>
    </div>
  );
}
