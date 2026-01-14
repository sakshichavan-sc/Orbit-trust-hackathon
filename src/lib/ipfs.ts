/**
 * IPFS Utility Functions
 * ======================
 * 
 * IPFS (InterPlanetary File System) is a decentralized storage network.
 * We use it to store satellite metadata and telemetry data off-chain
 * while keeping only the hash (CID) on-chain.
 * 
 * This reduces gas costs while maintaining data integrity through 
 * content-addressable storage (the hash IS the address).
 * 
 * For this demo, we use a mock IPFS service. In production, you would:
 * 1. Use web3.storage, Pinata, or Infura IPFS
 * 2. Pin data to ensure persistence
 */

import type { SatelliteMetadata, TelemetryData } from "@/types";

// Mock IPFS storage (in production, use web3.storage or similar)
const mockStorage = new Map<string, string>();

/**
 * Generate a mock CID (Content Identifier)
 * Real CIDs are cryptographic hashes of the content
 */
function generateMockCID(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'Qm'; // IPFS CIDv0 prefix
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Upload satellite metadata to IPFS
 * 
 * @param metadata - Satellite information to store
 * @returns IPFS CID (content identifier)
 * 
 * How it works:
 * 1. Convert metadata object to JSON string
 * 2. Upload to IPFS network
 * 3. Receive CID - a unique hash based on content
 * 4. This CID is stored on-chain as a reference
 */
export async function uploadSatelliteMetadata(
  metadata: SatelliteMetadata
): Promise<string> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const cid = generateMockCID();
  const jsonData = JSON.stringify(metadata, null, 2);
  
  // Store in mock storage
  mockStorage.set(cid, jsonData);
  
  // Also store in localStorage for persistence across refreshes
  const stored = JSON.parse(localStorage.getItem('ipfs_storage') || '{}');
  stored[cid] = jsonData;
  localStorage.setItem('ipfs_storage', JSON.stringify(stored));
  
  console.log(`📦 Uploaded satellite metadata to IPFS: ${cid}`);
  return cid;
}

/**
 * Upload telemetry data to IPFS
 * 
 * @param data - Telemetry readings to store
 * @returns IPFS CID
 */
export async function uploadTelemetryData(
  data: TelemetryData
): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const cid = generateMockCID();
  const jsonData = JSON.stringify(data, null, 2);
  
  mockStorage.set(cid, jsonData);
  
  const stored = JSON.parse(localStorage.getItem('ipfs_storage') || '{}');
  stored[cid] = jsonData;
  localStorage.setItem('ipfs_storage', JSON.stringify(stored));
  
  console.log(`📦 Uploaded telemetry data to IPFS: ${cid}`);
  return cid;
}

/**
 * Retrieve data from IPFS by CID
 * 
 * @param cid - Content identifier
 * @returns Parsed JSON data or null if not found
 */
export async function fetchFromIPFS<T>(cid: string): Promise<T | null> {
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Check mock storage first
  let data = mockStorage.get(cid);
  
  // Then check localStorage
  if (!data) {
    const stored = JSON.parse(localStorage.getItem('ipfs_storage') || '{}');
    data = stored[cid];
  }
  
  if (data) {
    return JSON.parse(data) as T;
  }
  
  console.warn(`⚠️ IPFS data not found for CID: ${cid}`);
  return null;
}

/**
 * Get IPFS gateway URL for viewing data
 * Uses public gateway for accessibility
 */
export function getIPFSGatewayUrl(cid: string): string {
  // Public IPFS gateways
  return `https://ipfs.io/ipfs/${cid}`;
}

/**
 * Validate CID format
 */
export function isValidCID(cid: string): boolean {
  // CIDv0 starts with "Qm" and is 46 characters
  // CIDv1 starts with "bafy" and varies in length
  return (
    (cid.startsWith('Qm') && cid.length === 46) ||
    cid.startsWith('bafy')
  );
}
