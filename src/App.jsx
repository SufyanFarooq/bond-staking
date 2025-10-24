import { useState } from 'react';
import { WalletProvider } from './contexts/WalletContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import WalletConnect from './components/WalletConnect';
import BondStaking from './components/BondStaking';
import NormalStaking from './components/NormalStaking';
import Community from './components/Community';
import Turbine from './components/Turbine';
import { FaCoins, FaUsers, FaChartLine, FaRocket } from 'react-icons/fa';

function App() {
  const [activeTab, setActiveTab] = useState('bond');

  const tabs = [
    { id: 'bond', label: 'Bond Staking', icon: FaCoins },
    { id: 'normal', label: 'Flexible Staking', icon: FaChartLine },
    { id: 'community', label: 'Community', icon: FaUsers },
    { id: 'turbine', label: 'Turbine', icon: FaRocket },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'bond':
        return <BondStaking />;
      case 'normal':
        return <NormalStaking />;
      case 'community':
        return <Community />;
      case 'turbine':
        return <Turbine />;
      default:
        return <BondStaking />;
    }
  };

  return (
    <WalletProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                  <FaCoins className="text-2xl text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    JITU Staking
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    BSC Testnet
                  </p>
                </div>
              </div>

              {/* Wallet Connect */}
              <WalletConnect />
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-4 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="text-lg" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                © 2024 JITU Staking. All rights reserved.
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                Deployed on BSC Testnet
              </p>
            </div>
          </div>
        </footer>

        {/* Toast Container */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </div>
    </WalletProvider>
  );
}

export default App;

