import { formatBalance, formatDate, getTimeRemaining, isUnlockTimeReached } from '../utils/web3';
import { FaLock, FaUnlock, FaClock, FaCoins } from 'react-icons/fa';

const StakeCard = ({ stake, decimals = 18, onUnstake, onClaim, loading, canUnstakeAnytime = false }) => {
  const isUnlocked = canUnstakeAnytime || isUnlockTimeReached(stake.unStakeTimestamp);
  const timeRemaining = canUnstakeAnytime ? 'Flexible' : getTimeRemaining(stake.unStakeTimestamp);
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${stake.unstake ? 'bg-gray-100' : isUnlocked ? 'bg-green-100' : 'bg-blue-100'}`}>
            {stake.unstake ? (
              <FaUnlock className="text-gray-500" />
            ) : isUnlocked ? (
              <FaUnlock className="text-green-500" />
            ) : (
              <FaLock className="text-blue-500" />
            )}
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Stake #{stake.index}</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {formatBalance(stake.stakedAmount, decimals, 2)} Tokens
            </p>
          </div>
        </div>
        
        {/* Status Badge */}
        <div>
          {stake.unstake ? (
            <span className="px-3 py-1 bg-gray-200 text-gray-700 text-xs font-semibold rounded-full">
              Unstaked
            </span>
          ) : isUnlocked ? (
            <span className="px-3 py-1 bg-green-200 text-green-700 text-xs font-semibold rounded-full">
              Unlocked
            </span>
          ) : (
            <span className="px-3 py-1 bg-blue-200 text-blue-700 text-xs font-semibold rounded-full">
              Active
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 mb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FaCoins className="text-sm" />
            <span className="text-sm">Rewards:</span>
          </div>
          <span className="font-semibold text-green-600 dark:text-green-400">
            {formatBalance(stake.currentReward || '0', decimals, 4)} Tokens
          </span>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FaClock className="text-sm" />
            <span className="text-sm">Time Remaining:</span>
          </div>
          <span className={`font-semibold ${isUnlocked ? 'text-green-600' : 'text-blue-600'}`}>
            {timeRemaining}
          </span>
        </div>

        <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Staked:</span>
            <span>{formatDate(stake.stakeTimestamp)}</span>
          </div>
          {!canUnstakeAnytime && (
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>Unlock:</span>
              <span>{formatDate(stake.unStakeTimestamp)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar (for locked stakes) */}
      {!canUnstakeAnytime && !stake.unstake && !isUnlocked && (
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{
                width: `${Math.min(
                  ((Date.now() / 1000 - parseInt(stake.stakeTimestamp)) /
                    (parseInt(stake.unStakeTimestamp) - parseInt(stake.stakeTimestamp))) *
                    100,
                  100
                )}%`,
              }}
            ></div>
          </div>
        </div>
      )}

      {/* Actions */}
      {!stake.unstake && (
        <div className="flex gap-2">
          <button
            onClick={() => onUnstake(stake.index)}
            disabled={loading || (!canUnstakeAnytime && !isUnlocked)}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              loading || (!canUnstakeAnytime && !isUnlocked)
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            {loading ? 'Processing...' : 'Unstake'}
          </button>
          
          {onClaim && (
            <button
              onClick={() => onClaim()}
              disabled={loading || stake.currentReward === '0'}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                loading || stake.currentReward === '0'
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {loading ? 'Processing...' : 'Claim'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default StakeCard;

