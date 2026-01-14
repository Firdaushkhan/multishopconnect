import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ onBack }) {
  return (
    <button
      onClick={onBack}
      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 text-sm"
    >
      <ArrowLeft className="w-4 h-4" />
      Back
    </button>
  );
}
