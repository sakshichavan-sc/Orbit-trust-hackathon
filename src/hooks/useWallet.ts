/**
 * Wallet Connection Hook
 * ======================
 * 
 * This React hook manages the connection to MetaMask wallet.
 * 
 * How it works:
 * 1. Checks if MetaMask is installed (window.ethereum exists)
 * 2. Requests account access from the user
 * 3. Ensures we're on the correct network (Polygon Amoy)
 * 4. Provides wallet state and connection functions
 * 
 * MetaMask is a browser extension that:
 * - Stores your private keys securely
 * - Signs transactions on your behalf
 * - Connects your wallet to websites (like ORBIT-DID)
 */

import { useState, useEffect, useCallback } from "react";
import { BrowserProvider } from "ethers";
import { NETWORK_CONFIG } from "@/contracts/abis";
import type { WalletState } from "@/types";

// Extend window to include ethereum provider
declare global {
  interface Window {
    ethereum?: any;
  }
}

export function useWallet() {
  // Wallet state
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    isCorrectNetwork: false,
  });
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Check if already connected on page load
   */
  const checkConnection = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.listAccounts();
      
      if (accounts.length > 0) {
        const network = await provider.getNetwork();
        const chainId = Number(network.chainId);
        
        setState({
          isConnected: true,
          address: accounts[0].address,
          chainId,
          isCorrectNetwork: chainId === NETWORK_CONFIG.chainId,
        });
      }
    } catch (err) {
      console.error("Error checking connection:", err);
    }
  }, []);

  /**
   * Connect wallet - requests MetaMask access
   */
  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask is not installed. Please install it from metamask.io");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const provider = new BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      setState({
        isConnected: true,
        address: accounts[0],
        chainId,
        isCorrectNetwork: chainId === NETWORK_CONFIG.chainId,
      });

      // If not on correct network, prompt to switch
      if (chainId !== NETWORK_CONFIG.chainId) {
        await switchNetwork();
      }
    } catch (err: any) {
      console.error("Connection error:", err);
      setError(err.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  /**
   * Disconnect wallet
   */
  const disconnect = useCallback(() => {
    setState({
      isConnected: false,
      address: null,
      chainId: null,
      isCorrectNetwork: false,
    });
  }, []);

  /**
   * Switch to Polygon Amoy network
   * 
   * If the network isn't in MetaMask, we add it automatically.
   */
  const switchNetwork = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      // Try to switch to the network
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: NETWORK_CONFIG.chainIdHex }],
      });
    } catch (switchError: any) {
      // Error 4902 means the chain hasn't been added to MetaMask
      if (switchError.code === 4902) {
        try {
          // Add the network to MetaMask
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: NETWORK_CONFIG.chainIdHex,
                chainName: NETWORK_CONFIG.name,
                rpcUrls: [NETWORK_CONFIG.rpcUrl],
                blockExplorerUrls: [NETWORK_CONFIG.blockExplorer],
                nativeCurrency: NETWORK_CONFIG.currency,
              },
            ],
          });
        } catch (addError) {
          console.error("Error adding network:", addError);
          throw addError;
        }
      } else {
        throw switchError;
      }
    }

    // Update state after switch
    await checkConnection();
  }, [checkConnection]);

  /**
   * Get an ethers.js provider
   * Provider is used to read from the blockchain
   */
  const getProvider = useCallback(() => {
    if (!window.ethereum) throw new Error("MetaMask not installed");
    return new BrowserProvider(window.ethereum);
  }, []);

  /**
   * Get an ethers.js signer
   * Signer is used to send transactions (write to blockchain)
   */
  const getSigner = useCallback(async () => {
    const provider = getProvider();
    return await provider.getSigner();
  }, [getProvider]);

  // Listen for account and network changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setState((prev) => ({ ...prev, address: accounts[0] }));
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      setState((prev) => ({
        ...prev,
        chainId,
        isCorrectNetwork: chainId === NETWORK_CONFIG.chainId,
      }));
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    // Check initial connection
    checkConnection();

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [checkConnection, disconnect]);

  return {
    ...state,
    isConnecting,
    error,
    connect,
    disconnect,
    switchNetwork,
    getProvider,
    getSigner,
  };
}
