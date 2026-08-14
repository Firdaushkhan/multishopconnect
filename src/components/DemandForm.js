import React, { useState } from 'react';
import { X, Calendar, Clock, DollarSign, Plus,  Upload,  Image as ImageIcon } from 'lucide-react';
import { createDemand } from '../services/demandService';

import socket from "../socket";




export default function DemandForm({ currentUser, onClose, onSuccess}) {
  const [demandName, setDemandName] = useState('');
  const [price, setPrice] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [lastTime, setLastTime] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  

  const [loading, setLoading] = useState(false);
  const [forms, setForms] = useState([
  {
    demandName: '',
    quantity: '',
    price: '',
    lastDate: '',
    lastTime: '',
    deliveryDate: '',
    deliveryTime: '',
    description: '',
    imagePreview: '',
    imageBase64: '',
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

    if (!form.demandName || !form.lastDate || !form.lastTime  || !form.quantity) {
      alert(`Please fill all required fields in Demand #${i + 1}`);
      return;
    }
  }

  // ✅ Sab forms valid hain → submit all
  forms.forEach(form => {

  const deadlineTs = new Date(
    `${form.lastDate}T${form.lastTime}`
  ).getTime();


  const deliveryRequestBefore =
  form.deliveryDate && form.deliveryTime
    ? `${form.deliveryDate}T${form.deliveryTime}`
    : "";

  const newDemand = {
    userId: currentUser.id,
    userName: currentUser.name,
    userEmail: currentUser.email,
    title: form.demandName,
    quantity: form.quantity,
    price: form.price || "Negotiable",
    deadline: new Date(deadlineTs).toISOString(),
    deliveryRequestBefore,
    description: form.description || "",
    image: form.imageBase64 || ""
  };

  const optimisticDemand = {
    ...newDemand,
    createdAt: Date.now(),
    deadlineTimestamp: deadlineTs,
    offers: [],
    _optimistic: true
  };

  onSuccess?.(optimisticDemand);

  createDemand(newDemand).catch(console.error);


  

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
      quantity: '',
      price: '',
      lastDate: '',
      lastTime: '',
      deliveryDate: '',
      deliveryTime: '',
      description: '',
      imagePreview: '',
      imageBase64: '',
    }
  ]);
};




const handleImageChange = async (index, e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert("Image too large. Max 5MB allowed.");
    return;
  }

  try {
    const compressedBase64 = await compressImage(file);

    setForms(prev =>
      prev.map((form, i) =>
        i === index
          ? {
              ...form,
              imagePreview: compressedBase64,
              imageBase64: compressedBase64,
            }
          : form
      )
    );
  } catch (err) {
    console.error(err);
    alert("Image processing failed");
  }
};



const compressImage = (file, maxWidth = 800, quality = 0.6) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new window.Image(); // ✅ VERY IMPORTANT

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = maxWidth / img.width;

        canvas.width = maxWidth;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedBase64);
      };

      img.onerror = reject;
      img.src = e.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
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
      
     <div className="flex items-center justify-between">
  <h3 className="font-semibold text-gray-700">
    Demand #{index + 1}
  </h3>

  {index > 0 && (
    <button
      type="button"
      onClick={() => {
        setForms(prev => prev.filter((_, i) => i !== index));
      }}
      className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600"
      title={`Remove Demand #${index + 1}`}
    >
      <X className="w-5 h-5" />
    </button>
  )}
</div>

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
  type="number"
  placeholder="Quantity"
  className="w-full px-4 py-3 border rounded-lg"
  min="1"
  value={form.quantity}
  onChange={e => {
    const updated = [...forms];
    updated[index].quantity = e.target.value;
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
         


         <p className="text-l text-gray-600">
  Deadline ActiveDemands
</p>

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


         <p className="text-l text-gray-600">
         Delivery Request Before
        </p>

      <div className="grid grid-cols-2 gap-4">
  <input
    type="date"
    className="w-full px-4 py-3 border rounded-lg"
    value={form.deliveryDate}
    onChange={e => {
      const updated = [...forms];
      updated[index].deliveryDate = e.target.value;
      setForms(updated);
    }}
  />

  <input
    type="time"
    className="w-full px-4 py-3 border rounded-lg"
    value={form.deliveryTime}
    onChange={e => {
      const updated = [...forms];
      updated[index].deliveryTime = e.target.value;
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



       <div>
  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
    <ImageIcon className="w-4 h-4" />
    Upload Image (Optional)
  </label>

  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
    <input
  type="file"
  accept="image/*"
  onChange={(e) => handleImageChange(index, e)}
  className="hidden"
  id={`demand-image-upload-${index}`}
/>

<label
  htmlFor={`demand-image-upload-${index}`}
  className="cursor-pointer"
>
  {form.imagePreview ? (
    <div>
      <img
        src={form.imagePreview}
        alt={`Demand ${index + 1} Preview`}
        className="max-h-48 mx-auto rounded-lg mb-4"
      />
      <p className="text-sm text-gray-600">
        Click to change image
      </p>
    </div>
  ) : (
    <>
      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <p className="text-gray-600">
        Click to upload image
      </p>
    </>
  )}
</label>
        
  </div>
</div>

          

          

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
