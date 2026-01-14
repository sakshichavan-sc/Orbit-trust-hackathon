/**
 * Cryptographic Utility Functions
 * ================================
 * 
 * This module handles cryptographic operations for ORBIT-DID:
 * - Key generation for satellite identity
 * - Data hashing for telemetry verification
 * - Signature creation and verification
 * 
 * We use the same cryptographic primitives as Ethereum:
 * - ECDSA (Elliptic Curve Digital Signature Algorithm) for signatures
 * - secp256k1 curve (same as Bitcoin/Ethereum)
 * - keccak256 for hashing (Ethereum's variant of SHA3)
 */

import { ethers } from "ethers";

/**
 * Generate a new keypair for a satellite
 * 
 * In a real system, this key would be:
 * 1. Generated securely on the satellite hardware
 * 2. Private key stored in secure enclave
 * 3. Public key registered on-chain
 * 
 * @returns Object containing public and private key
 */
export function generateKeyPair(): {
  publicKey: string;
  privateKey: string;
  address: string;
} {
  // Create a random wallet (generates keypair internally)
  const wallet = ethers.Wallet.createRandom();
  
  return {
    publicKey: wallet.publicKey,      // 65 bytes uncompressed public key
    privateKey: wallet.privateKey,    // 32 bytes private key (KEEP SECRET!)
    address: wallet.address,          // Ethereum address derived from public key
  };
}

/**
 * Hash telemetry data using keccak256
 * 
 * This creates a unique fingerprint of the data.
 * Any change to the data results in completely different hash.
 * 
 * @param data - Any object to hash
 * @returns 32-byte hash as hex string
 * 
 * Example:
 * hashData({temp: 25}) => "0x7d3f..."
 * hashData({temp: 26}) => "0xa1b2..." (completely different!)
 */
export function hashData(data: object): string {
  // Convert object to deterministic JSON string
  const jsonString = JSON.stringify(data, Object.keys(data).sort());
  
  // Hash the string using keccak256
  return ethers.keccak256(ethers.toUtf8Bytes(jsonString));
}

/**
 * Sign data with a private key
 * 
 * This proves that the holder of the private key
 * (e.g., the satellite) created this data.
 * 
 * @param dataHash - Hash of the data to sign
 * @param privateKey - Private key to sign with
 * @returns Signature as hex string
 */
export async function signData(
  dataHash: string,
  privateKey: string
): Promise<string> {
  const wallet = new ethers.Wallet(privateKey);
  
  // Sign the hash directly (not the message)
  const signature = await wallet.signMessage(ethers.getBytes(dataHash));
  
  return signature;
}

/**
 * Verify a signature
 * 
 * Checks if the signature was created by the holder
 * of the private key corresponding to the public key.
 * 
 * @param dataHash - Original hash that was signed
 * @param signature - Signature to verify
 * @param publicKey - Expected signer's public key
 * @returns true if valid, false otherwise
 */
export function verifySignature(
  dataHash: string,
  signature: string,
  publicKey: string
): boolean {
  try {
    // Recover the address that created the signature
    const recoveredAddress = ethers.verifyMessage(
      ethers.getBytes(dataHash),
      signature
    );
    
    // Compute address from public key
    const expectedAddress = ethers.computeAddress(publicKey);
    
    return recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
  } catch (error) {
    console.error("Signature verification failed:", error);
    return false;
  }
}

/**
 * Format a hash for display (truncated)
 */
export function formatHash(hash: string): string {
  if (!hash || hash.length < 12) return hash;
  return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
}

/**
 * Format an Ethereum address for display
 */
export function formatAddress(address: string): string {
  if (!address || address.length < 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
