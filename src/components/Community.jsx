import { useState, useEffect } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { useCommunity } from '../hooks/useCommunity';
import { formatAddress, formatDate } from '../utils/web3';
import { copyToClipboard, formatLargeNumber } from '../utils/helpers';
import { FaUsers, FaUserFriends, FaCrown, FaAward, FaLink, FaCopy } from 'react-icons/fa';

const Community = () => {
  const { isConnected } = useWallet();
  const [referrerInput, setReferrerInput] = useState('');
  
  const {
    userDetails,
    currentRank,
    currentTitle,
    rankRewardFormatted,
    titleRewardFormatted,
    hasJoined,
    loading,
    join,
    claimRankReward,
    claimTitleReward,
    getReferralLink,
  } = useCommunity();

  // Check for referral in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get('ref');
    if (refParam && !hasJoined) {
      setReferrerInput(refParam);
    }
  }, [hasJoined]);

  const handleJoin = async () => {
    if (!referrerInput) return;
    const success = await join(referrerInput);
    if (success) {
      setReferrerInput('');
    }
  };

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FaUsers className="text-6xl text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Please connect your wallet to access Community
          </p>
        </div>
      </div>
    );
  }

  if (!hasJoined) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8">
          <div className="text-center mb-6">
            <FaUsers className="text-6xl text-blue-500 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Join Our Community
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Enter a referrer address to join and start building your network
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Referrer Address
              </label>
              <input
                type="text"
                value={referrerInput}
                onChange={(e) => setReferrerInput(e.target.value)}
                placeholder="0x..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <button
              onClick={handleJoin}
              disabled={loading || !referrerInput}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Join Community'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const referralLink = getReferralLink();

  return (
    <div className="space-y-6">
      {/* Referral Link */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-md p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <FaLink className="text-2xl" />
          <h3 className="text-xl font-bold">Your Referral Link</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={referralLink}
            readOnly
            className="flex-1 px-4 py-2 bg-white/20 backdrop-blur border border-white/30 rounded-lg text-white placeholder-white/50"
          />
          <button
            onClick={() => copyToClipboard(referralLink)}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur border border-white/30 rounded-lg flex items-center gap-2 transition-colors"
          >
            <FaCopy />
            <span className="hidden sm:inline">Copy</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <FaUserFriends className="text-xl text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Direct Referrals</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {userDetails?.directReferralsCount || '0'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <FaUsers className="text-xl text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Team Members</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {userDetails?.totalTeamMember || '0'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <FaCrown className="text-xl text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Current Rank</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                Level {currentRank}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <FaAward className="text-xl text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Current Title</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                Level {currentTitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* User Details */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Your Stats</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Referrer Address</p>
            <p className="font-mono text-gray-900 dark:text-white">
              {userDetails?.referrerAddress ? formatAddress(userDetails.referrerAddress) : 'N/A'}
            </p>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Registration Date</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {formatDate(userDetails?.registrationTime)}
            </p>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Self Deposited</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {formatLargeNumber(userDetails?.totalSelfDepositedAmount / 1e18 || 0)} Tokens
            </p>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Team Deposit</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {formatLargeNumber(userDetails?.totalTeamMemberDeposit / 1e18 || 0)} Tokens
            </p>
          </div>
        </div>
      </div>

      {/* Rewards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Rank Rewards */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <FaCrown className="text-2xl text-purple-600" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Rank Rewards</h3>
          </div>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Available Rewards</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {rankRewardFormatted} <span className="text-lg text-gray-500">Tokens</span>
            </p>
          </div>

          <button
            onClick={claimRankReward}
            disabled={loading || rankRewardFormatted === '0.0000'}
            className="w-full px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Claim Rank Reward'}
          </button>
        </div>

        {/* Title Rewards */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <FaAward className="text-2xl text-orange-600" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Title Rewards</h3>
          </div>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">One-Time Reward</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {titleRewardFormatted} <span className="text-lg text-gray-500">Tokens</span>
            </p>
          </div>

          <button
            onClick={claimTitleReward}
            disabled={loading || titleRewardFormatted === '0.0000'}
            className="w-full px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Claim Title Reward'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Community;

