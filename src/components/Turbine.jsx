import { useWallet } from '../contexts/WalletContext';
import { useTurbine } from '../hooks/useTurbine';
import { formatDate } from '../utils/web3';
import { FaWallet, FaCoins, FaHistory, FaDownload } from 'react-icons/fa';

const Turbine = () => {
  const { isConnected } = useWallet();
  
  const {
    totalClaimedFormatted,
    pendingClaimedFormatted,
    totalWithdrawFormatted,
    withdrawHistory,
    loading,
    withdraw,
  } = useTurbine();

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FaWallet className="text-6xl text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Please connect your wallet to access Turbine Rewards
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl shadow-md p-8 text-white">
        <div className="flex items-center gap-3 mb-2">
          <FaDownload className="text-3xl" />
          <div>
            <h2 className="text-3xl font-bold">Turbine Rewards</h2>
            <p className="text-cyan-100 mt-1">Manage and withdraw your accumulated rewards</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Claimed */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl">
              <FaCoins className="text-2xl text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Claimed</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                Lifetime earnings
              </p>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {totalClaimedFormatted}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Tokens</p>
        </div>

        {/* Pending to Withdraw */}
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-white/20 backdrop-blur rounded-xl">
              <FaWallet className="text-2xl" />
            </div>
            <div>
              <p className="text-sm opacity-90">Available to Withdraw</p>
              <p className="text-xs opacity-75 mt-0.5">
                Ready to claim
              </p>
            </div>
          </div>
          <p className="text-3xl font-bold">
            {pendingClaimedFormatted}
          </p>
          <p className="text-sm opacity-75 mt-1">Tokens</p>
        </div>

        {/* Total Withdrawn */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-xl">
              <FaDownload className="text-2xl text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Withdrawn</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                Successfully claimed
              </p>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {totalWithdrawFormatted}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Tokens</p>
        </div>
      </div>

      {/* Withdraw Action */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Withdraw Rewards
        </h3>
        
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-lg mb-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Available Balance</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
              {pendingClaimedFormatted}
            </p>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Tokens</p>
          </div>
          
          <button
            onClick={withdraw}
            disabled={loading || pendingClaimedFormatted === '0.0000'}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {loading ? 'Processing...' : 'Withdraw Now'}
          </button>
        </div>

        {pendingClaimedFormatted === '0.0000' && (
          <div className="text-center py-4">
            <p className="text-gray-500 dark:text-gray-400">
              No rewards available to withdraw at this time
            </p>
          </div>
        )}
      </div>

      {/* Withdrawal History */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <FaHistory className="text-xl text-gray-600 dark:text-gray-400" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Withdrawal History ({withdrawHistory.length})
          </h3>
        </div>

        {withdrawHistory.length === 0 ? (
          <div className="text-center py-12">
            <FaHistory className="text-5xl text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">No withdrawal history</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Your withdrawals will appear here
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    #
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Amount
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Date & Time
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {withdrawHistory.map((item, idx) => (
                  <tr 
                    key={item.index}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-4 px-4 text-gray-900 dark:text-white font-medium">
                      {withdrawHistory.length - idx}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <FaCoins className="text-green-500" />
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {(parseFloat(item.amount) / 1e18).toFixed(4)}
                        </span>
                        <span className="text-sm text-gray-500">Tokens</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400">
                      {formatDate(item.time)}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                        ✓ Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Turbine;

