import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useContract } from './useContract';
import { useWallet } from '../contexts/WalletContext';
import { useToken } from './useToken';
import { CONTRACT_ADDRESSES } from '../contracts/config';
import { BOND_STAKING_MONTH1_ABI } from '../contracts/bondStakingMonth1ABI';
import { BOND_STAKING_MONTH2_ABI } from '../contracts/bondStakingMonth2ABI';
import { BOND_STAKING_MONTH6_ABI } from '../contracts/bondStakingMonth6ABI';
import { BOND_STAKING_MONTH12_ABI } from '../contracts/bondStakingMonth12ABI';
import { formatBalance, parseBalance } from '../utils/web3';
import { handleError, showToast } from '../utils/helpers';

const MONTH_CONTRACTS = {
  1: {
    address: CONTRACT_ADDRESSES.BOND_STAKING_MONTH1_CONTRACT,
    abi: BOND_STAKING_MONTH1_ABI,
  },
  2: {
    address: CONTRACT_ADDRESSES.BOND_STAKING_MONTH2_CONTRACT,
    abi: BOND_STAKING_MONTH2_ABI,
  },
  6: {
    address: CONTRACT_ADDRESSES.BOND_STAKING_MONTH6_CONTRACT,
    abi: BOND_STAKING_MONTH6_ABI,
  },
  12: {
    address: CONTRACT_ADDRESSES.BOND_STAKING_MONTH12_CONTRACT,
    abi: BOND_STAKING_MONTH12_ABI,
  },
};

export const useBondStaking = (month = 1) => {
  const { account, isConnected } = useWallet();
  const { checkAndApprove, decimals } = useToken();
  
  const contractInfo = MONTH_CONTRACTS[month];
  const contract = useContract(contractInfo.address, contractInfo.abi, false);
  const contractWithSigner = useContract(contractInfo.address, contractInfo.abi, true);
  
  const [userStakes, setUserStakes] = useState([]);
  const [stakeCount, setStakeCount] = useState(0);
  const [minimumInvestment, setMinimumInvestment] = useState('0');
  const [monthPercentage, setMonthPercentage] = useState('0');
  const [roiPerPeriod, setRoiPerPeriod] = useState('0');
  const [downLinerReward, setDownLinerReward] = useState('0');
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch contract parameters
  const fetchContractParams = useCallback(async () => {
    if (!contract) return;
    try {
      const [minInvest, monthPct, roi] = await Promise.all([
        contract.minimumInvestment(),
        contract.monthPercentage(),
        contract.roiPerPeriod(),
      ]);
      
      setMinimumInvestment(minInvest.toString());
      setMonthPercentage(monthPct.toString());
      setRoiPerPeriod(roi.toString());
    } catch (error) {
      console.error('Error fetching contract params:', error);
    }
  }, [contract]);

  // Get user stake count
  const fetchStakeCount = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const count = await contract.getUserStakeLength(account);
      setStakeCount(Number(count));
    } catch (error) {
      console.error('Error fetching stake count:', error);
    }
  }, [contract, account]);

  // Fetch all user stakes
  const fetchUserStakes = useCallback(async () => {
    if (!contract || !account || stakeCount === 0) {
      setUserStakes([]);
      return;
    }
    
    try {
      const stakes = [];
      for (let i = 0; i < stakeCount; i++) {
        const stakeDetails = await contract.userStakeDetails(account, i);
        const reward = await contract.checkSelfReward(account, i);
        
        stakes.push({
          index: i,
          stakedAmount: stakeDetails[0].toString(),
          stakeTimestamp: stakeDetails[1].toString(),
          unStakeTimestamp: stakeDetails[2].toString(),
          monthPlan: stakeDetails[3].toString(),
          stakeReward: stakeDetails[4].toString(),
          unstake: stakeDetails[5],
          currentReward: reward.toString(),
        });
      }
      setUserStakes(stakes);
    } catch (error) {
      console.error('Error fetching user stakes:', error);
    }
  }, [contract, account, stakeCount]);

  // Get downliner rewards
  const fetchDownLinerReward = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const reward = await contract.getCurrentSelfRewardFromDownLiner(account);
      setDownLinerReward(reward.toString());
    } catch (error) {
      console.error('Error fetching downliner reward:', error);
    }
  }, [contract, account]);

  // Deposit/Stake
  const deposit = useCallback(async (amount) => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    // Validate account address
    if (!account || account === ethers.ZeroAddress) {
      showToast('Invalid wallet address. Please reconnect your wallet.', 'error');
      return false;
    }

    // Validate amount
    if (!amount || parseFloat(amount) <= 0) {
      showToast('Please enter a valid amount', 'error');
      return false;
    }

    const amountInWei = parseBalance(amount, decimals);
    const minInvestBigInt = ethers.getBigInt(minimumInvestment);

    if (amountInWei < minInvestBigInt) {
      showToast(`Minimum investment is ${formatBalance(minimumInvestment, decimals)} tokens`, 'error');
      return false;
    }

    setLoading(true);
    try {
      // Check and approve tokens
      const approved = await checkAndApprove(contractInfo.address, amountInWei);
      if (!approved) {
        setLoading(false);
        return false;
      }

      showToast('Staking tokens...', 'info');
      console.log('Staking tokens for account:', account, 'amount:', amountInWei.toString());
      const tx = await contractWithSigner.depositBondStakingMonth(account, amountInWei);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast(`Successfully staked ${amount} tokens for ${month} month(s)!`, 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, account, decimals, minimumInvestment, checkAndApprove, contractInfo.address, month]);

  // Unstake
  const unstake = useCallback(async (index) => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    // Check if stake is unlocked
    const stake = userStakes[index];
    if (!stake) {
      showToast('Stake not found', 'error');
      return false;
    }

    const now = Math.floor(Date.now() / 1000);
    const unlockTime = parseInt(stake.unStakeTimestamp);
    
    if (now < unlockTime) {
      showToast('Stake is still locked', 'warning');
      return false;
    }

    if (stake.unstake) {
      showToast('Already unstaked', 'warning');
      return false;
    }

    setLoading(true);
    try {
      showToast('Unstaking...', 'info');
      const tx = await contractWithSigner.unStakeBondStakingMonth(account, index);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Successfully unstaked!', 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, account, userStakes]);

  // Claim all rewards
  const claim = useCallback(async () => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    setLoading(true);
    try {
      showToast('Claiming rewards...', 'info');
      const tx = await contractWithSigner.claim(account);
      
      showToast('Waiting for confirmation...', 'info');
      const receipt = await tx.wait();
      
      showToast('Rewards claimed successfully!', 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, account]);

  // Calculate total staked amount
  const totalStaked = userStakes
    .filter(stake => !stake.unstake)
    .reduce((sum, stake) => sum + BigInt(stake.stakedAmount), BigInt(0));

  // Calculate total rewards
  const totalRewards = userStakes
    .filter(stake => !stake.unstake)
    .reduce((sum, stake) => sum + BigInt(stake.currentReward || '0'), BigInt(0));

  // Fetch contract params on mount (only once)
  useEffect(() => {
    if (contract) {
      fetchContractParams();
    }
  }, [contract]); // Remove fetchContractParams dependency

  // Fetch user data when account changes or refresh triggered
  useEffect(() => {
    if (contract && account) {
      fetchStakeCount();
      fetchDownLinerReward();
    }
  }, [contract, account, refreshTrigger]); // Remove function dependencies

  // Fetch stakes when stake count changes
  useEffect(() => {
    if (contract && account && stakeCount > 0) {
      fetchUserStakes();
    } else if (stakeCount === 0) {
      setUserStakes([]);
    }
  }, [contract, account, stakeCount, refreshTrigger]); // Remove fetchUserStakes dependency

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!account) return;

    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 30000);

    return () => clearInterval(interval);
  }, [account]);

  return {
    userStakes,
    stakeCount,
    minimumInvestment,
    minimumInvestmentFormatted: formatBalance(minimumInvestment, decimals),
    monthPercentage: Number(monthPercentage) / 100, // Convert from basis points
    roiPerPeriod: Number(roiPerPeriod) / 100,
    downLinerReward,
    downLinerRewardFormatted: formatBalance(downLinerReward, decimals),
    totalStaked: totalStaked.toString(),
    totalStakedFormatted: formatBalance(totalStaked.toString(), decimals),
    totalRewards: totalRewards.toString(),
    totalRewardsFormatted: formatBalance(totalRewards.toString(), decimals),
    loading,
    deposit,
    unstake,
    claim,
    refresh: () => setRefreshTrigger(prev => prev + 1),
  };
};

