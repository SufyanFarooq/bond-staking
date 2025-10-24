import { useState, useEffect, useCallback } from 'react';
import { useContract } from './useContract';
import { useWallet } from '../contexts/WalletContext';
import { CONTRACT_ADDRESSES } from '../contracts/config';
import { COMMUNITY_ABI } from '../contracts/communityABI';
import { formatBalance, isValidAddress } from '../utils/web3';
import { handleError, showToast } from '../utils/helpers';

export const useCommunity = () => {
  const { account, isConnected } = useWallet();
  
  const contract = useContract(CONTRACT_ADDRESSES.COMMUNITY_CONTRACT, COMMUNITY_ABI, false);
  const contractWithSigner = useContract(CONTRACT_ADDRESSES.COMMUNITY_CONTRACT, COMMUNITY_ABI, true);
  
  const [userDetails, setUserDetails] = useState(null);
  const [currentRank, setCurrentRank] = useState(0);
  const [currentTitle, setCurrentTitle] = useState(0);
  const [rankReward, setRankReward] = useState('0');
  const [titleReward, setTitleReward] = useState('0');
  const [hasJoined, setHasJoined] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch user details
  const fetchUserDetails = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const details = await contract.userDetails(account);
      
      const userInfo = {
        referrerAddress: details[0],
        totalTeamMember: details[1].toString(),
        directReferralsCount: details[2].toString(),
        directReferrals: details[3].toString(),
        registrationTime: details[4].toString(),
        totalSelfDepositedAmount: details[5].toString(),
        totalActiveSelfDepositedAmount: details[6].toString(),
        totalTeamMemberDeposit: details[7].toString(),
        titleLevel: details[8].toString(),
        rankLevel: details[9].toString(),
      };
      
      setUserDetails(userInfo);
      
      // Check if joined (referrerAddress will not be zero address if joined)
      setHasJoined(userInfo.referrerAddress !== '0x0000000000000000000000000000000000000000');
    } catch (error) {
      console.error('Error fetching user details:', error);
      setHasJoined(false);
    }
  }, [contract, account]);

  // Fetch current rank
  const fetchCurrentRank = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const rank = await contract.userCurrentRank(account);
      setCurrentRank(Number(rank));
    } catch (error) {
      console.error('Error fetching current rank:', error);
    }
  }, [contract, account]);

  // Fetch current title
  const fetchCurrentTitle = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const title = await contract.userCurrentTitle(account);
      setCurrentTitle(Number(title));
    } catch (error) {
      console.error('Error fetching current title:', error);
    }
  }, [contract, account]);

  // Fetch rank reward
  const fetchRankReward = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const reward = await contract.getCurrentRankReward(account);
      setRankReward(reward.toString());
    } catch (error) {
      console.error('Error fetching rank reward:', error);
    }
  }, [contract, account]);

  // Fetch title reward
  const fetchTitleReward = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const reward = await contract.getCurrentTitleRewardOnTime(account);
      setTitleReward(reward.toString());
    } catch (error) {
      console.error('Error fetching title reward:', error);
    }
  }, [contract, account]);

  // Join with referrer
  const join = useCallback(async (referrerAddress) => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    // Validate referrer address
    if (!referrerAddress || !isValidAddress(referrerAddress)) {
      showToast('Please enter a valid referrer address', 'error');
      return false;
    }

    // Check if user already joined
    if (hasJoined) {
      showToast('You have already joined', 'warning');
      return false;
    }

    setLoading(true);
    try {
      showToast('Joining community...', 'info');
      const tx = await contractWithSigner.join(account, referrerAddress);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Successfully joined the community!', 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, account, hasJoined]);

  // Claim rank reward
  const claimRankReward = useCallback(async () => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    if (rankReward === '0') {
      showToast('No rank rewards available', 'warning');
      return false;
    }

    setLoading(true);
    try {
      showToast('Claiming rank reward...', 'info');
      const tx = await contractWithSigner.claimRankReward(account);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Rank reward claimed successfully!', 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, account, rankReward]);

  // Claim title reward
  const claimTitleReward = useCallback(async () => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    if (titleReward === '0') {
      showToast('No title rewards available', 'warning');
      return false;
    }

    setLoading(true);
    try {
      showToast('Claiming title reward...', 'info');
      const tx = await contractWithSigner.claimOneTimeTitleReward(account);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Title reward claimed successfully!', 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, account, titleReward]);

  // Generate referral link
  const getReferralLink = useCallback(() => {
    if (!account) return '';
    const baseUrl = window.location.origin;
    return `${baseUrl}?ref=${account}`;
  }, [account]);

  // Initial fetch
  useEffect(() => {
    if (account) {
      fetchUserDetails();
      fetchCurrentRank();
      fetchCurrentTitle();
      fetchRankReward();
      fetchTitleReward();
    }
  }, [account, fetchUserDetails, fetchCurrentRank, fetchCurrentTitle, fetchRankReward, fetchTitleReward, refreshTrigger]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!account) return;

    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 30000);

    return () => clearInterval(interval);
  }, [account]);

  return {
    userDetails,
    currentRank,
    currentTitle,
    rankReward,
    rankRewardFormatted: formatBalance(rankReward, 18),
    titleReward,
    titleRewardFormatted: formatBalance(titleReward, 18),
    hasJoined,
    loading,
    join,
    claimRankReward,
    claimTitleReward,
    getReferralLink,
    refresh: () => setRefreshTrigger(prev => prev + 1),
  };
};

