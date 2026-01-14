/**
 * Telemetry Verifier Contract Hook
 * =================================
 * 
 * This hook provides functions to interact with the TelemetryVerifier smart contract.
 * 
 * The verification process:
 * 1. Satellite sends telemetry data (position, health, etc.)
 * 2. Data is hashed using keccak256
 * 3. Full data is uploaded to IPFS
 * 4. Hash + IPFS link are stored on-chain
 * 5. Anyone can verify by comparing hash with IPFS data
 * 
 * This creates an immutable audit trail while keeping costs low.
 */

import { useState, useCallback } from "react";
import { Contract } from "ethers";
import { useWallet } from "./useWallet";
import {
  CONTRACT_ADDRESSES,
  TELEMETRY_VERIFIER_ABI,
  NETWORK_CONFIG,
} from "@/contracts/abis";
import { uploadTelemetryData } from "@/lib/ipfs";
import { hashData } from "@/lib/crypto";
import type { TelemetryRecord, SubmitTelemetryForm, TransactionStatus, TelemetryData } from "@/types";

export function useTelemetryVerifier() {
  const { getSigner, getProvider, isConnected, isCorrectNetwork, address } = useWallet();
  const [txStatus, setTxStatus] = useState<TransactionStatus>({ status: "idle" });

  /**
   * Get contract instance for reading
   */
  const getReadContract = useCallback(async () => {
    const provider = getProvider();
    return new Contract(
      CONTRACT_ADDRESSES.TELEMETRY_VERIFIER,
      TELEMETRY_VERIFIER_ABI,
      provider
    );
  }, [getProvider]);

  /**
   * Get contract instance for writing
   */
  const getWriteContract = useCallback(async () => {
    const signer = await getSigner();
    return new Contract(
      CONTRACT_ADDRESSES.TELEMETRY_VERIFIER,
      TELEMETRY_VERIFIER_ABI,
      signer
    );
  }, [getSigner]);

  /**
   * Submit telemetry for verification
   * 
   * Steps:
   * 1. Create telemetry data object
   * 2. Hash the data (this goes on-chain)
   * 3. Upload full data to IPFS
   * 4. Submit hash + IPFS link to smart contract
   * 
   * @param formData - Telemetry readings
   * @returns Record ID or null on failure
   */
  const submitTelemetry = useCallback(
    async (formData: SubmitTelemetryForm): Promise<number | null> => {
      if (!isConnected || !isCorrectNetwork) {
        setTxStatus({
          status: "error",
          error: "Please connect wallet to Polygon Amoy",
        });
        return null;
      }

      setTxStatus({ status: "pending" });

      try {
        // Step 1: Create telemetry data object
        const telemetryData: TelemetryData = {
          satelliteId: formData.satelliteId,
          timestamp: new Date().toISOString(),
          position: {
            latitude: formData.latitude,
            longitude: formData.longitude,
            altitude: formData.altitude,
          },
          velocity: {
            x: Math.random() * 7.8, // Simulated orbital velocity km/s
            y: Math.random() * 0.1,
            z: Math.random() * 0.1,
          },
          health: {
            batteryLevel: formData.batteryLevel,
            temperature: formData.temperature,
            signalStrength: formData.signalStrength,
          },
        };

        // Step 2: Hash the data
        console.log("🔐 Hashing telemetry data...");
        const dataHash = hashData(telemetryData);
        console.log("✅ Data hash:", dataHash);

        // Step 3: Upload to IPFS
        console.log("📤 Uploading to IPFS...");
        const ipfsHash = await uploadTelemetryData(telemetryData);
        console.log("✅ IPFS Hash:", ipfsHash);

        // Step 4: Submit to smart contract
        console.log("📝 Submitting to blockchain...");
        const contract = await getWriteContract();
        
        const tx = await contract.submitTelemetry(
          formData.satelliteId,
          dataHash,
          ipfsHash
        );

        console.log("⏳ Transaction submitted:", tx.hash);
        setTxStatus({ status: "pending", hash: tx.hash });

        // Wait for confirmation
        const receipt = await tx.wait();
        console.log("✅ Transaction confirmed in block:", receipt.blockNumber);

        // Get record ID from event
        const event = receipt.logs.find(
          (log: any) => log.fragment?.name === "TelemetrySubmitted"
        );
        const recordId = event ? Number(event.args[0]) : null;

        // Store in local state
        const storedRecords = JSON.parse(
          localStorage.getItem("telemetry_records") || "[]"
        );
        storedRecords.push({
          recordId,
          satelliteId: formData.satelliteId,
          dataHash,
          ipfsHash,
          timestamp: new Date().toISOString(),
          verified: true,
          verifiedBy: address,
          txHash: tx.hash,
        });
        localStorage.setItem("telemetry_records", JSON.stringify(storedRecords));

        setTxStatus({ status: "success", hash: tx.hash });
        return recordId;
      } catch (error: any) {
        console.error("❌ Telemetry submission failed:", error);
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
   * Get telemetry record by ID
   */
  const getRecord = useCallback(
    async (recordId: number): Promise<TelemetryRecord | null> => {
      try {
        const contract = await getReadContract();
        const data = await contract.getRecord(recordId);

        // Check if record exists
        if (data.verifiedBy === "0x0000000000000000000000000000000000000000") {
          return null;
        }

        return {
          recordId,
          satelliteId: Number(data.satelliteId),
          dataHash: data.dataHash,
          ipfsHash: data.ipfsHash,
          timestamp: new Date(Number(data.timestamp) * 1000),
          verified: data.verified,
          verifiedBy: data.verifiedBy,
        };
      } catch (error) {
        console.error("Error fetching record:", error);
        return null;
      }
    },
    [getReadContract]
  );

  /**
   * Get total number of telemetry records
   */
  const getTotalRecords = useCallback(async (): Promise<number> => {
    try {
      const contract = await getReadContract();
      const nextId = await contract.nextRecordId();
      return Number(nextId) - 1;
    } catch (error) {
      console.error("Error getting total records:", error);
      return 0;
    }
  }, [getReadContract]);

  /**
   * Get all telemetry records
   */
  const getAllRecords = useCallback(async (): Promise<TelemetryRecord[]> => {
    const total = await getTotalRecords();
    const records: TelemetryRecord[] = [];

    for (let i = 1; i <= total; i++) {
      const record = await getRecord(i);
      if (record) {
        records.push(record);
      }
    }

    return records;
  }, [getTotalRecords, getRecord]);

  /**
   * Get records for a specific satellite
   */
  const getRecordsBySatellite = useCallback(
    async (satelliteId: number): Promise<TelemetryRecord[]> => {
      const allRecords = await getAllRecords();
      return allRecords.filter((r) => r.satelliteId === satelliteId);
    },
    [getAllRecords]
  );

  /**
   * Get block explorer URL for transaction
   */
  const getExplorerUrl = useCallback((hash: string) => {
    return `${NETWORK_CONFIG.blockExplorer}/tx/${hash}`;
  }, []);

  return {
    submitTelemetry,
    getRecord,
    getAllRecords,
    getTotalRecords,
    getRecordsBySatellite,
    txStatus,
    resetTxStatus: () => setTxStatus({ status: "idle" }),
    getExplorerUrl,
  };
}
