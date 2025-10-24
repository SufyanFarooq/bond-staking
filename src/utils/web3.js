import { ethers } from 'ethers';

// BSC Testnet Configuration
export const BSC_TESTNET = {
  chainId: '0x61', // 97 in hex
  chainIdDecimal: 97,
  chainName: 'BSC Testnet',
  nativeCurrency: {
    name: 'BNB',
    symbol: 'BNB',
    decimals: 18,
  },
  rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545/'],
  blockExplorerUrls: ['https://testnet.bscscan.com/'],
};

// Format address for display (0x1234...5678)
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Format balance from wei to readable format
export const formatBalance = (balance, decimals = 18, displayDecimals = 4) => {
  if (!balance) return '0';
  try {
    const formatted = ethers.formatUnits(balance.toString(), decimals);
    const number = parseFloat(formatted);
    return number.toFixed(displayDecimals);
  } catch (error) {
    console.error('Error formatting balance:', error);
    return '0';
  }
};

// Parse input amount to wei
export const parseBalance = (amount, decimals = 18) => {
  if (!amount || amount === '') return '0';
  try {
    return ethers.parseUnits(amount.toString(), decimals);
  } catch (error) {
    console.error('Error parsing balance:', error);
    throw new Error('Invalid amount');
  }
};

// Calculate time remaining until unlock
export const getTimeRemaining = (unlockTimestamp) => {
  const now = Math.floor(Date.now() / 1000);
  const unlock = parseInt(unlockTimestamp);
  
  if (unlock <= now) {
    return 'Unlocked';
  }
  
  const diff = unlock - now;
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
};

// Check if unlock time is reached
export const isUnlockTimeReached = (unlockTimestamp) => {
  const now = Math.floor(Date.now() / 1000);
  const unlock = parseInt(unlockTimestamp);
  return unlock <= now;
};

// Format date from timestamp
export const formatDate = (timestamp) => {
  if (!timestamp || timestamp === '0') return 'N/A';
  const date = new Date(parseInt(timestamp) * 1000);
  return date.toLocaleString();
};

// Calculate percentage
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return ((value / total) * 100).toFixed(2);
};

// Validate address
export const isValidAddress = (address) => {
  try {
    return ethers.isAddress(address);
  } catch {
    return false;
  }
};

// Get transaction link for BSCScan
export const getTxLink = (txHash) => {
  return `${BSC_TESTNET.blockExplorerUrls[0]}tx/${txHash}`;
};

// Get address link for BSCScan
export const getAddressLink = (address) => {
  return `${BSC_TESTNET.blockExplorerUrls[0]}address/${address}`;
};

