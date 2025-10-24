import { useMemo } from 'react';
import { ethers } from 'ethers';
import { useWallet } from '../contexts/WalletContext';
import { BSC_TESTNET } from '../utils/web3';

export const useContract = (address, abi, withSigner = false) => {
  const { provider, signer } = useWallet();

  const contract = useMemo(() => {
    if (!address || !abi) return null;

    try {
      // If we need write functions, use signer
      if (withSigner && signer) {
        return new ethers.Contract(address, abi, signer);
      }
      
      // For read-only, use provider or default provider
      if (provider) {
        return new ethers.Contract(address, abi, provider);
      }
      
      // Fallback to JSON RPC provider for read-only operations when wallet not connected
      const fallbackProvider = new ethers.JsonRpcProvider(BSC_TESTNET.rpcUrls[0]);
      return new ethers.Contract(address, abi, fallbackProvider);
    } catch (error) {
      console.error('Error creating contract instance:', error);
      return null;
    }
  }, [address, abi, provider, signer, withSigner]);

  return contract;
};

