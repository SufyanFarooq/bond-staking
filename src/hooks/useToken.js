import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useContract } from './useContract';
import { useWallet } from '../contexts/WalletContext';
import { CONTRACT_ADDRESSES } from '../contracts/config';
import { TOKEN_ABI } from '../contracts/tokenABI';
import { formatBalance, parseBalance } from '../utils/web3';
import { handleError, showToast } from '../utils/helpers';

export const useToken = () => {
  const { account, isConnected } = useWallet();
  const tokenContract = useContract(CONTRACT_ADDRESSES.TOKEN_CONTRACT, TOKEN_ABI, false);
  const tokenContractWithSigner = useContract(CONTRACT_ADDRESSES.TOKEN_CONTRACT, TOKEN_ABI, true);
  
  const [balance, setBalance] = useState('0');
  const [decimals, setDecimals] = useState(18);
  const [symbol, setSymbol] = useState('');
  const [totalSupply, setTotalSupply] = useState('0');
  const [loading, setLoading] = useState(false);

  // Get token decimals
  const fetchDecimals = useCallback(async () => {
    if (!tokenContract) return;
    try {
      const dec = await tokenContract.decimals();
      setDecimals(Number(dec));
    } catch (error) {
      console.error('Error fetching decimals:', error);
    }
  }, [tokenContract]);

  // Get token symbol
  const fetchSymbol = useCallback(async () => {
    if (!tokenContract) return;
    try {
      const sym = await tokenContract.symbol();
      setSymbol(sym);
    } catch (error) {
      console.error('Error fetching symbol:', error);
    }
  }, [tokenContract]);

  // Get user balance
  const fetchBalance = useCallback(async () => {
    if (!tokenContract || !account) return;
    try {
      const bal = await tokenContract.balanceOf(account);
      setBalance(bal.toString());
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  }, [tokenContract, account]);

  // Get total supply
  const fetchTotalSupply = useCallback(async () => {
    if (!tokenContract) return;
    try {
      const supply = await tokenContract.totalSupply();
      setTotalSupply(supply.toString());
    } catch (error) {
      console.error('Error fetching total supply:', error);
    }
  }, [tokenContract]);

  // Get allowance for a spender
  const getAllowance = useCallback(async (spender) => {
    if (!tokenContract || !account) return '0';
    try {
      const allowance = await tokenContract.allowance(account, spender);
      return allowance.toString();
    } catch (error) {
      console.error('Error fetching allowance:', error);
      return '0';
    }
  }, [tokenContract, account]);

  // Approve tokens
  const approve = useCallback(async (spender, amount) => {
    if (!tokenContractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    setLoading(true);
    try {
      const amountInWei = typeof amount === 'string' && amount.includes('.')
        ? parseBalance(amount, decimals)
        : amount;

      showToast('Approving tokens...', 'info');
      const tx = await tokenContractWithSigner.approve(spender, amountInWei);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Tokens approved successfully!', 'success');
      await fetchBalance();
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [tokenContractWithSigner, isConnected, decimals, fetchBalance]);

  // Check and approve if needed
  const checkAndApprove = useCallback(async (spender, amount) => {
    if (!tokenContract || !account) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    try {
      const amountInWei = typeof amount === 'string' && amount.includes('.')
        ? parseBalance(amount, decimals)
        : ethers.getBigInt(amount);

      const currentAllowance = await getAllowance(spender);
      const allowanceBigInt = ethers.getBigInt(currentAllowance);

      // If allowance is sufficient, return true
      if (allowanceBigInt >= amountInWei) {
        return true;
      }

      // Need to approve
      showToast('Token approval required', 'info');
      return await approve(spender, amountInWei);
    } catch (error) {
      handleError(error);
      return false;
    }
  }, [tokenContract, account, decimals, getAllowance, approve]);

  // Transfer tokens
  const transfer = useCallback(async (to, amount) => {
    if (!tokenContractWithSigner || !isConnected) {
      showToast('Please connect your wallet', 'warning');
      return false;
    }

    setLoading(true);
    try {
      const amountInWei = typeof amount === 'string' && amount.includes('.')
        ? parseBalance(amount, decimals)
        : amount;

      showToast('Transferring tokens...', 'info');
      const tx = await tokenContractWithSigner.transfer(to, amountInWei);
      
      showToast('Waiting for confirmation...', 'info');
      await tx.wait();
      
      showToast('Transfer successful!', 'success');
      await fetchBalance();
      return true;
    } catch (error) {
      handleError(error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [tokenContractWithSigner, isConnected, decimals, fetchBalance]);

  // Initial data fetch
  useEffect(() => {
    fetchDecimals();
    fetchSymbol();
    fetchTotalSupply();
  }, [fetchDecimals, fetchSymbol, fetchTotalSupply]);

  // Fetch balance when account changes
  useEffect(() => {
    if (account) {
      fetchBalance();
    }
  }, [account, fetchBalance]);

  // Auto-refresh balance every 30 seconds
  useEffect(() => {
    if (!account) return;

    const interval = setInterval(() => {
      fetchBalance();
    }, 30000);

    return () => clearInterval(interval);
  }, [account, fetchBalance]);

  return {
    balance,
    balanceFormatted: formatBalance(balance, decimals),
    decimals,
    symbol,
    totalSupply,
    totalSupplyFormatted: formatBalance(totalSupply, decimals),
    loading,
    getAllowance,
    approve,
    checkAndApprove,
    transfer,
    refreshBalance: fetchBalance,
  };
};

