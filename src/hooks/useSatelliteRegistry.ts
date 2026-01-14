/**
 * Satellite Registry Contract Hook
 * =================================
 * 
 * This hook provides functions to interact with the SatelliteRegistry smart contract.
 * 
 * Contract Functions:
 * - registerSatellite: Creates a new satellite DID on-chain
 * - getSatellite: Retrieves satellite data by token ID
 * - revokeSatellite: Deactivates a satellite (owner only)
 * 
 * All write operations require:
 * 1. Connected wallet
 * 2. Correct network (Polygon Amoy)
 * 3. Sufficient MATIC for gas fees
 */

import { useState, useCallback } from "react";
import { Contract } from "ethers";
import { useWallet } from "./useWallet";
import {
  CONTRACT_ADDRESSES,
  SATELLITE_REGISTRY_ABI,
  NETWORK_CONFIG,
} from "@/contracts/abis";
import { uploadSatelliteMetadata } from "@/lib/ipfs";
import { generateKeyPair } from "@/lib/crypto";
import type { Satellite, RegisterSatelliteForm, TransactionStatus } from "@/types";

export function useSatelliteRegistry() {
  const { getSigner, getProvider, isConnected, isCorrectNetwork, address } = useWallet();
  const [txStatus, setTxStatus] = useState<TransactionStatus>({ status: "idle" });

  /**
   * Get contract instance for reading (no signer needed)
   */
  const getReadContract = useCallback(async () => {
    const provider = getProvider();
    return new Contract(
      CONTRACT_ADDRESSES.SATELLITE_REGISTRY,
      SATELLITE_REGISTRY_ABI,
      provider
    );
  }, [getProvider]);

  /**
   * Get contract instance for writing (signer required)
   */
  const getWriteContract = useCallback(async () => {
    const signer = await getSigner();
    return new Contract(
      CONTRACT_ADDRESSES.SATELLITE_REGISTRY,
      SATELLITE_REGISTRY_ABI,
      signer
    );
  }, [getSigner]);

  /**
   * Register a new satellite
   * 
   * Steps:
   * 1. Generate cryptographic keypair for the satellite
   * 2. Upload metadata to IPFS
   * 3. Call smart contract with IPFS hash
   * 4. Wait for transaction confirmation
   * 
   * @param formData - Satellite registration details
   * @returns Token ID of the registered satellite
   */
  const registerSatellite = useCallback(
    async (formData: RegisterSatelliteForm): Promise<number | null> => {
      if (!isConnected || !isCorrectNetwork) {
        setTxStatus({
          status: "error",
          error: "Please connect wallet to Polygon Amoy",
        });
        return null;
      }

      setTxStatus({ status: "pending" });

      try {
        // Step 1: Generate keypair
        console.log("🔑 Generating keypair for satellite...");
        const { publicKey } = generateKeyPair();

        // Step 2: Prepare metadata
        const metadata = {
          noradId: formData.noradId,
          name: formData.name,
          description: formData.description,
          operator: formData.operator,
          launchDate: formData.launchDate,
          orbitType: formData.orbitType,
          purpose: formData.purpose,
          publicKey,
          registeredAt: new Date().toISOString(),
        };

        // Step 3: Upload to IPFS
        console.log("📤 Uploading metadata to IPFS...");
        const ipfsHash = await uploadSatelliteMetadata(metadata);
        console.log("✅ IPFS Hash:", ipfsHash);

        // Step 4: Call smart contract
        console.log("📝 Registering on blockchain...");
        const contract = await getWriteContract();
        
        const tx = await contract.registerSatellite(
          formData.noradId,
          formData.name,
          publicKey,
          ipfsHash
        );

        console.log("⏳ Transaction submitted:", tx.hash);
        setTxStatus({ status: "pending", hash: tx.hash });

        // Step 5: Wait for confirmation
        const receipt = await tx.wait();
        console.log("✅ Transaction confirmed in block:", receipt.blockNumber);

        // Get the token ID from the event
        const event = receipt.logs.find(
          (log: any) => log.fragment?.name === "SatelliteRegistered"
        );
        const tokenId = event ? Number(event.args[0]) : null;

        // Store in local state for dashboard
        const storedSatellites = JSON.parse(
          localStorage.getItem("registered_satellites") || "[]"
        );
        storedSatellites.push({
          tokenId,
          ...formData,
          publicKey,
          ipfsHash,
          owner: address,
          registeredAt: new Date().toISOString(),
          isActive: true,
          txHash: tx.hash,
        });
        localStorage.setItem(
          "registered_satellites",
          JSON.stringify(storedSatellites)
        );

        setTxStatus({ status: "success", hash: tx.hash });
        return tokenId;
      } catch (error: any) {
        console.error("❌ Registration failed:", error);
        setTxStatus({
          status: "error",
          error: error.reason || error.message || "Transaction failed",
        });
        return null;
      }
    },
    [isConnected, isCorrectNetwork, getWriteContract, address]
  );

  /**
   * Get satellite data by token ID
   */
  const getSatellite = useCallback(
    async (tokenId: number): Promise<Satellite | null> => {
      try {
        const contract = await getReadContract();
        const data = await contract.getSatellite(tokenId);

        // Check if satellite exists (owner address is not zero)
        if (data.owner === "0x0000000000000000000000000000000000000000") {
          return null;
        }

        return {
          tokenId,
          noradId: data.noradId,
          name: data.name,
          owner: data.owner,
          publicKey: data.publicKey,
          ipfsHash: data.ipfsHash,
          registeredAt: new Date(Number(data.registeredAt) * 1000),
          isActive: data.isActive,
        };
      } catch (error) {
        console.error("Error fetching satellite:", error);
        return null;
      }
    },
    [getReadContract]
  );

  /**
   * Get total number of registered satellites
   */
  const getTotalSatellites = useCallback(async (): Promise<number> => {
    try {
      const contract = await getReadContract();
      const nextId = await contract.nextTokenId();
      return Number(nextId) - 1; // nextTokenId is 1-indexed, so subtract 1
    } catch (error) {
      console.error("Error getting total satellites:", error);
      return 0;
    }
  }, [getReadContract]);

  /**
   * Get all satellites (iterates through all token IDs)
   */
  const getAllSatellites = useCallback(async (): Promise<Satellite[]> => {
    const total = await getTotalSatellites();
    const satellites: Satellite[] = [];

    for (let i = 1; i <= total; i++) {
      const satellite = await getSatellite(i);
      if (satellite) {
        satellites.push(satellite);
      }
    }

    return satellites;
  }, [getTotalSatellites, getSatellite]);

  /**
   * Revoke a satellite DID
   */
  const revokeSatellite = useCallback(
    async (tokenId: number): Promise<boolean> => {
      if (!isConnected || !isCorrectNetwork) {
        setTxStatus({
          status: "error",
          error: "Please connect wallet to Polygon Amoy",
        });
        return false;
      }

      setTxStatus({ status: "pending" });

      try {
        const contract = await getWriteContract();
        const tx = await contract.revokeSatellite(tokenId);
        
        setTxStatus({ status: "pending", hash: tx.hash });
        await tx.wait();
        
        setTxStatus({ status: "success", hash: tx.hash });
        return true;
      } catch (error: any) {
        setTxStatus({
          status: "error",
          error: error.reason || error.message || "Revocation failed",
        });
        return false;
      }
    },
    [isConnected, isCorrectNetwork, getWriteContract]
  );

  /**
   * Get block explorer URL for transaction
   */
  const getExplorerUrl = useCallback((hash: string) => {
    return `${NETWORK_CONFIG.blockExplorer}/tx/${hash}`;
  }, []);

  return {
    registerSatellite,
    getSatellite,
    getAllSatellites,
    getTotalSatellites,
    revokeSatellite,
    txStatus,
    resetTxStatus: () => setTxStatus({ status: "idle" }),
    getExplorerUrl,
  };
}
