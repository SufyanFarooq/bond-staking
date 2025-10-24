import { useState } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { useNormalStaking } from '../hooks/useNormalStaking';
import { useToken } from '../hooks/useToken';
import StakeCard from './StakeCard';
import { FaCoins, FaGift, FaChartLine } from 'react-icons/fa';

const NormalStaking = () => {
  const { isConnected } = useWallet();
  const { balanceFormatted, symbol, decimals } = useToken();
  const [amount, setAmount] = useState('');
  
  const {
    userStakes,
    minimumInvestmentFormatted,
    roiPerPeriod,
    downLinerRewardFormatted,
    totalStakedFormatted,
    totalRewardsFormatted,
    loading,
    deposit,
    unstake,
    claim,
  } = useNormalStaking();

  const handleDeposit = async () => {
    if (!amount) return;
    const success = await deposit(amount);
    if (success) {
      setAmount('');
    }
  };

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FaCoins className="text-6xl text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Please connect your wallet to access Flexible Staking
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-md p-8 text-white">
        <h2 className="text-3xl font-bold mb-2">Flexible Staking</h2>
        <p className="text-indigo-100">Stake and unstake anytime without lock periods</p>
        <div className="mt-4 flex items-center gap-2">
          <span className="px-4 py-2 bg-white/20 backdrop-blur rounded-lg font-semibold">
            {roiPerPeriod}% ROI per period
          </span>
          <span className="px-4 py-2 bg-white/20 backdrop-blur rounded-lg font-semibold">
            No Lock Period
          </span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <FaCoins className="text-2xl" />
            <p className="text-sm opacity-90">Total Staked</p>
          </div>
          <p className="text-3xl font-bold">{totalStakedFormatted}</p>
          <p className="text-sm opacity-75 mt-1">{symbol}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <FaChartLine className="text-2xl" />
            <p className="text-sm opacity-90">Total Rewards</p>
          </div>
          <p className="text-3xl font-bold">{totalRewardsFormatted}</p>
          <p className="text-sm opacity-75 mt-1">{symbol}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <FaGift className="text-2xl" />
            <p className="text-sm opacity-90">Referral Rewards</p>
          </div>
          <p className="text-3xl font-bold">{downLinerRewardFormatted}</p>
          <p className="text-sm opacity-75 mt-1">{symbol}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <FaCoins className="text-2xl" />
            <p className="text-sm opacity-90">Your Balance</p>
          </div>
          <p className="text-3xl font-bold">{balanceFormatted}</p>
          <p className="text-sm opacity-75 mt-1">{symbol}</p>
        </div>
      </div>

      {/* Stake Form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Stake Tokens (Flexible)
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount to Stake
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Min: ${minimumInvestmentFormatted}`}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
              <button
                onClick={() => setAmount(balanceFormatted)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-600 text-sm font-medium rounded"
              >
                MAX
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Minimum: {minimumInvestmentFormatted} {symbol} | ROI per period: {roiPerPeriod}%
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">
              ✓ Unstake anytime without penalties
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDeposit}
              disabled={loading || !amount || parseFloat(amount) <= 0}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Stake Now'}
            </button>

            <button
              onClick={claim}
              disabled={loading || totalRewardsFormatted === '0.0000'}
              className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Claim All
            </button>
          </div>
        </div>
      </div>

      {/* Active Stakes */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Your Stakes ({userStakes.length})
        </h3>
        
        {userStakes.length === 0 ? (
          <div className="text-center py-12">
            <FaCoins className="text-5xl text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">No stakes found</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Stake tokens to start earning rewards with flexible unstaking
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userStakes.map((stake) => (
              <StakeCard
                key={stake.index}
                stake={stake}
                decimals={decimals}
                onUnstake={unstake}
                onClaim={claim}
                loading={loading}
                canUnstakeAnytime={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NormalStaking;

