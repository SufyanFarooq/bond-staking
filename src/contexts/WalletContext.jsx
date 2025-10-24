import { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { BSC_TESTNET } from '../utils/web3';
import { showToast } from '../utils/helpers';

const WalletContext = createContext();

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [connecting, setConnecting] = useState(false);

  // Connect wallet
  const connectWallet = async () => {
    try {
      setConnecting(true);

      // Check if MetaMask or any Web3 wallet is available
      if (!window.ethereum) {
        showToast('Please install MetaMask or another Web3 wallet', 'error');
        return;
      }

      // Request account access
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const network = await provider.getNetwork();
      const currentChainId = Number(network.chainId);

      // Check if on BSC Testnet
      if (currentChainId !== BSC_TESTNET.chainIdDecimal) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: BSC_TESTNET.chainId }],
          });
          // Refresh provider after network switch
          const newProvider = new ethers.BrowserProvider(window.ethereum);
          const newSigner = await newProvider.getSigner();
          
          setProvider(newProvider);
          setSigner(newSigner);
          setAccount(accounts[0]);
          setChainId(BSC_TESTNET.chainIdDecimal);
        } catch (switchError) {
          // Chain not added, add it
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [
                  {
                    chainId: BSC_TESTNET.chainId,
                    chainName: BSC_TESTNET.chainName,
                    nativeCurrency: BSC_TESTNET.nativeCurrency,
                    rpcUrls: BSC_TESTNET.rpcUrls,
                    blockExplorerUrls: BSC_TESTNET.blockExplorerUrls,
                  },
                ],
              });
              // Refresh provider after adding network
              const newProvider = new ethers.BrowserProvider(window.ethereum);
              const newSigner = await newProvider.getSigner();
              
              setProvider(newProvider);
              setSigner(newSigner);
              setAccount(accounts[0]);
              setChainId(BSC_TESTNET.chainIdDecimal);
            } catch (addError) {
              console.error('Error adding network:', addError);
              showToast('Failed to add BSC Testnet', 'error');
              setConnecting(false);
              return;
            }
          } else {
            throw switchError;
          }
        }
      } else {
        const signer = await provider.getSigner();
        setProvider(provider);
        setSigner(signer);
        setAccount(accounts[0]);
        setChainId(currentChainId);
      }

      showToast('Wallet connected successfully!', 'success');
    } catch (error) {
      console.error('Connection error:', error);
      if (error.code === 4001) {
        showToast('Connection rejected by user', 'warning');
      } else {
        showToast('Failed to connect wallet', 'error');
      }
    } finally {
      setConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    showToast('Wallet disconnected', 'info');
  };

  // Handle account changes
  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      setAccount(accounts[0]);
      showToast('Account changed', 'info');
    }
  };

  // Handle chain changes
  const handleChainChanged = (chainId) => {
    const newChainId = Number(chainId);
    setChainId(newChainId);
    
    if (newChainId !== BSC_TESTNET.chainIdDecimal) {
      showToast('Please switch to BSC Testnet', 'warning');
    }
  };

  // Handle disconnect
  const handleDisconnect = () => {
    disconnectWallet();
  };

  // Switch to BSC Testnet
  const switchToBSCTestnet = async () => {
    try {
      if (!window.ethereum) {
        showToast('Please install MetaMask', 'error');
        return;
      }

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BSC_TESTNET.chainId }],
      });
    } catch (error) {
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: BSC_TESTNET.chainId,
                chainName: BSC_TESTNET.chainName,
                nativeCurrency: BSC_TESTNET.nativeCurrency,
                rpcUrls: BSC_TESTNET.rpcUrls,
                blockExplorerUrls: BSC_TESTNET.blockExplorerUrls,
              },
            ],
          });
        } catch (addError) {
          console.error('Error adding chain:', addError);
          showToast('Failed to add BSC Testnet', 'error');
        }
      }
    }
  };

  // Listen for account and chain changes
  useEffect(() => {
    if (!window.ethereum) return;

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
    
    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  // Check if already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          
          if (accounts.length > 0) {
            const signer = await provider.getSigner();
            const network = await provider.getNetwork();
            
            setProvider(provider);
            setSigner(signer);
            setAccount(accounts[0]);
            setChainId(Number(network.chainId));
          }
        } catch (error) {
          console.error('Error checking connection:', error);
        }
      }
    };
    
    checkConnection();
  }, []);

  const value = {
    account,
    provider,
    signer,
    chainId,
    connecting,
    isConnected: !!account,
    isCorrectNetwork: chainId === BSC_TESTNET.chainIdDecimal,
    connectWallet,
    disconnectWallet,
    switchToBSCTestnet,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

