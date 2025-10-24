import { useWallet } from '../contexts/WalletContext';
import { formatAddress, BSC_TESTNET } from '../utils/web3';
import { FaWallet, FaSignOutAlt, FaExclamationTriangle } from 'react-icons/fa';

const WalletConnect = () => {
  const { 
    account, 
    isConnected, 
    isCorrectNetwork, 
    connecting, 
    connectWallet, 
    disconnectWallet,
    switchToBSCTestnet 
  } = useWallet();

  if (isConnected && !isCorrectNetwork) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={switchToBSCTestnet}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
        >
          <FaExclamationTriangle />
          <span>Switch to BSC Testnet</span>
        </button>
        <button
          onClick={disconnectWallet}
          className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
        >
          <FaSignOutAlt />
        </button>
      </div>
    );
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {formatAddress(account)}
          </span>
        </div>
        <button
          onClick={disconnectWallet}
          className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
          title="Disconnect"
        >
          <FaSignOutAlt />
          <span className="hidden sm:inline">Disconnect</span>
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      disabled={connecting}
      className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <FaWallet />
      <span>{connecting ? 'Connecting...' : 'Connect Wallet'}</span>
    </button>
  );
};

export default WalletConnect;

