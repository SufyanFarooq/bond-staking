import { useState, useEffect, useCallback } from 'react';
import { useContract } from './useContract';
import { useWallet } from '../contexts/WalletContext';
import { CONTRACT_ADDRESSES } from '../contracts/config';
import { TURBINE_ABI } from '../contracts/turbineABI';
import { formatBalance } from '../utils/web3';
import { handleError, showToast } from '../utils/helpers';

export const useTurbine = () => {
  const { account, isConnected } = useWallet();
  
  const contract = useContract(CONTRACT_ADDRESSES.TURBINE_CONTRACT, TURBINE_ABI, false);
  const contractWithSigner = useContract(CONTRACT_ADDRESSES.TURBINE_CONTRACT, TURBINE_ABI, true);
  
  const [totalClaimedAmount, setTotalClaimedAmount] = useState('0');
  const [pendingClaimedAmount, setPendingClaimedAmount] = useState('0');
  const [totalWithdrawAmount, setTotalWithdrawAmount] = useState('0');
  const [withdrawHistory, setWithdrawHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch total claimed amount
  const fetchTotalClaimed = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const amount = await contract.userTotalClaimedAmount(account);
      setTotalClaimedAmount(amount.toString());
    } catch (error) {
      console.error('Error fetching total claimed amount:', error);
    }
  }, [contract, account]);

  // Fetch pending claimed amount
  const fetchPendingClaimed = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const amount = await contract.userPendingClaimedAmount(account);
      setPendingClaimedAmount(amount.toString());
    } catch (error) {
      console.error('Error fetching pending claimed amount:', error);
    }
  }, [contract, account]);

  // Fetch total withdraw amount
  const fetchTotalWithdraw = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const amount = await contract.userTotalWithdrawAmount(account);
      setTotalWithdrawAmount(amount.toString());
    } catch (error) {
      console.error('Error fetching total withdraw amount:', error);
    }
  }, [contract, account]);

  // Fetch withdraw history
  const fetchWithdrawHistory = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const length = await contract.getUserWithdrawDetailsLength(account);
      const historyLength = Number(length);
      
      if (historyLength === 0) {
        setWithdrawHistory([]);
        return;
      }

      const history = [];
      for (let i = 0; i < historyLength; i++) {
        const details = await contract.userWithdrawDetails(account, i);
        history.push({
          index: i,
          amount: details[0].toString(),
          time: details[1].toString(),
        });
      }
      
      setWithdrawHistory(history.reverse()); // Most recent first
    } catch (error) {
      console.error('Error fetching withdraw history:', error);
    }
  }, [contract, account]);

  // Withdraw pending rewards
  const withdraw = useCallback(async () => {
    if (!contractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    if (pendingClaimedAmount === '0') {
      showToast('No pending rewards to withdraw', 'warning');
      return false;
    }

    setLoading(true);
    try {
      showToast('Withdrawing rewards...', 'info');
      const tx = await contractWithSigner.withdraw();
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Rewards withdrawn successfully!', 'success');
      
      // Refresh data
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [contractWithSigner, isConnected, pendingClaimedAmount]);

  // Initial fetch - remove function dependencies to prevent re-render loop
  useEffect(() => {
    if (contract && account) {
      fetchTotalClaimed();
      fetchPendingClaimed();
      fetchTotalWithdraw();
      fetchWithdrawHistory();
    }
  }, [contract, account, refreshTrigger]); // Remove function dependencies

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!account) return;

    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 30000);

    return () => clearInterval(interval);
  }, [account]);

  return {
    totalClaimedAmount,
    totalClaimedFormatted: formatBalance(totalClaimedAmount, 18),
    pendingClaimedAmount,
    pendingClaimedFormatted: formatBalance(pendingClaimedAmount, 18),
    totalWithdrawAmount,
    totalWithdrawFormatted: formatBalance(totalWithdrawAmount, 18),
    withdrawHistory,
    loading,
    withdraw,
    refresh: () => setRefreshTrigger(prev => prev + 1),
  };
};

