/**
 * ORBIT-DID Type Definitions
 * ==========================
 * 
 * TypeScript interfaces for all data structures used in the application.
 * These ensure type safety and provide autocomplete in your IDE.
 */

// Satellite data as stored on blockchain
export interface Satellite {
  tokenId: number;          // Unique ID assigned by smart contract
  noradId: string;          // Official NORAD catalog number (e.g., "25544" for ISS)
  name: string;             // Human-readable name
  owner: string;            // Ethereum address of the operator
  publicKey: string;        // Public key for cryptographic verification
  ipfsHash: string;         // IPFS CID linking to extended metadata
  registeredAt: Date;       // When the satellite was registered
  isActive: boolean;        // Whether the satellite DID is still valid
}

// Telemetry record as stored on blockchain
export interface TelemetryRecord {
  recordId: number;         // Unique record ID
  satelliteId: number;      // Links to satellite token ID
  dataHash: string;         // keccak256 hash of telemetry data
  ipfsHash: string;         // IPFS CID linking to full telemetry data
  timestamp: Date;          // When telemetry was submitted
  verified: boolean;        // Verification status
  verifiedBy: string;       // Address that submitted the verification
}

// Extended satellite metadata stored on IPFS
export interface SatelliteMetadata {
  noradId: string;
  name: string;
  description: string;
  operator: string;
  launchDate: string;
  orbitType: string;        // LEO, MEO, GEO, etc.
  purpose: string;          // Communication, Earth Observation, etc.
  publicKey: string;
  registeredAt: string;
}

// Telemetry data structure stored on IPFS
export interface TelemetryData {
  satelliteId: number;
  timestamp: string;
  position: {
    latitude: number;
    longitude: number;
    altitude: number;       // km above sea level
  };
  velocity: {
    x: number;              // km/s
    y: number;
    z: number;
  };
  health: {
    batteryLevel: number;   // percentage
    temperature: number;    // Celsius
    signalStrength: number; // dBm
  };
  signature?: string;       // Optional ECDSA signature
}

// Wallet connection state
export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  isCorrectNetwork: boolean;
}

// Transaction status for UI feedback
export interface TransactionStatus {
  status: 'idle' | 'pending' | 'success' | 'error';
  hash?: string;
  error?: string;
}

// Form data for satellite registration
export interface RegisterSatelliteForm {
  noradId: string;
  name: string;
  description: string;
  operator: string;
  launchDate: string;
  orbitType: string;
  purpose: string;
}

// Form data for telemetry submission
export interface SubmitTelemetryForm {
  satelliteId: number;
  latitude: number;
  longitude: number;
  altitude: number;
  batteryLevel: number;
  temperature: number;
  signalStrength: number;
}
