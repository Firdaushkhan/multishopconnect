import React from 'react';
import { Settings, UserPlus, MessageSquare, ShoppingBag, Building2 } from 'lucide-react';

const LandingPage = ({ setCurrentView }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">ShopConnect</span>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setCurrentView('login')} className="px-6 py-2 text-slate-700 hover:text-slate-900 font-medium transition-colors">
              Sign In
            </button>
            <button onClick={() => setCurrentView('register')} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 mb-6">Multi-Shop Demand Portal</h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">Create demands, receive offers from shopkeepers, and manage your requirements efficiently.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-16">
          <div className="bg-white p-8 rounded-xl border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Settings className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Master Control</h3>
            <p className="text-slate-600 text-sm">Complete system oversight with admin and user management capabilities.</p>
          </div>

          <div className="bg-white p-8 rounded-xl border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <UserPlus className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Admin Portal</h3>
            <p className="text-slate-600 text-sm">Approve shopkeepers and manage system users.</p>
          </div>

          <div className="bg-white p-8 rounded-xl border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Demand Portal</h3>
            <p className="text-slate-600 text-sm">Create demands and receive offers from multiple shopkeepers.</p>
          </div>

          <div className="bg-white p-8 rounded-xl border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <ShoppingBag className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Shop Manager</h3>
            <p className="text-slate-600 text-sm">Respond to customer demands with competitive offers.</p>
          </div>
        </div>

        <div className="bg-indigo-600 rounded-2xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-indigo-100 mb-8 max-w-xl mx-auto">Join our platform to connect buyers with multiple shopkeepers.</p>
          <button onClick={() => setCurrentView('register')} className="px-8 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors">
            Create Your Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
