/**
 * ORBIT-DID Smart Contract ABIs
 * ============================
 * 
 * These are the Application Binary Interfaces (ABIs) for our smart contracts.
 * ABIs define how to interact with the contract - what functions exist, 
 * their parameters, and return types.
 * 
 * Think of ABIs like API documentation for blockchain contracts.
 */

// Contract addresses on Polygon Amoy Testnet
export const CONTRACT_ADDRESSES = {
  SATELLITE_REGISTRY: "0x5db84b9c6cc1d53831D945ffbb415BfD5Fb08638",
  TELEMETRY_VERIFIER: "0xE2C4eb8D9c767C70f5118b6Bd4E6A13020B63715",
} as const;

// Polygon Amoy Testnet configuration
export const NETWORK_CONFIG = {
  chainId: 80002,
  chainIdHex: "0x13882",
  name: "Polygon Amoy Testnet",
  rpcUrl: "https://rpc-amoy.polygon.technology",
  blockExplorer: "https://amoy.polygonscan.com",
  currency: {
    name: "MATIC",
    symbol: "MATIC",
    decimals: 18,
  },
} as const;

/**
 * SatelliteRegistry ABI
 * ---------------------
 * This contract handles satellite registration as DID (Decentralized Identity).
 * Each satellite gets a unique token ID and stores:
 * - NORAD ID: Official satellite catalog number
 * - Name: Human-readable satellite name
 * - Owner: Ethereum address of the operator
 * - Public Key: For cryptographic verification
 * - IPFS Hash: Link to extended metadata stored on IPFS
 */
export const SATELLITE_REGISTRY_ABI = [
  // Struct definition for reference (not part of ABI, just documentation)
  // struct Satellite {
  //   string noradId;
  //   string name;
  //   address owner;
  //   string publicKey;
  //   string ipfsHash;
  //   uint256 registeredAt;
  //   bool isActive;
  // }

  // Read the next token ID that will be assigned
  {
    inputs: [],
    name: "nextTokenId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

  // Register a new satellite - returns the assigned token ID
  {
    inputs: [
      { internalType: "string", name: "noradId", type: "string" },
      { internalType: "string", name: "name", type: "string" },
      { internalType: "string", name: "publicKey", type: "string" },
      { internalType: "string", name: "ipfsHash", type: "string" },
    ],
    name: "registerSatellite",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },

  // Revoke/deactivate a satellite (only owner can do this)
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "revokeSatellite",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // Get satellite details by token ID
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "getSatellite",
    outputs: [
      {
        components: [
          { internalType: "string", name: "noradId", type: "string" },
          { internalType: "string", name: "name", type: "string" },
          { internalType: "address", name: "owner", type: "address" },
          { internalType: "string", name: "publicKey", type: "string" },
          { internalType: "string", name: "ipfsHash", type: "string" },
          { internalType: "uint256", name: "registeredAt", type: "uint256" },
          { internalType: "bool", name: "isActive", type: "bool" },
        ],
        internalType: "struct SatelliteRegistry.Satellite",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },

  // Direct mapping access to satellites
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "satellites",
    outputs: [
      { internalType: "string", name: "noradId", type: "string" },
      { internalType: "string", name: "name", type: "string" },
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "string", name: "publicKey", type: "string" },
      { internalType: "string", name: "ipfsHash", type: "string" },
      { internalType: "uint256", name: "registeredAt", type: "uint256" },
      { internalType: "bool", name: "isActive", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },

  // Events - emitted when actions occur on-chain
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "tokenId", type: "uint256" },
      { indexed: false, internalType: "string", name: "noradId", type: "string" },
      { indexed: false, internalType: "address", name: "owner", type: "address" },
    ],
    name: "SatelliteRegistered",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "SatelliteRevoked",
    type: "event",
  },
] as const;

/**
 * TelemetryVerifier ABI
 * ---------------------
 * This contract handles telemetry data verification.
 * When a satellite sends telemetry, we:
 * 1. Hash the data (keccak256)
 * 2. Store the hash + IPFS link on-chain
 * 3. Emit verification event
 * 
 * This creates an immutable audit trail of all telemetry.
 */
export const TELEMETRY_VERIFIER_ABI = [
  // Read the next record ID
  {
    inputs: [],
    name: "nextRecordId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

  // Submit telemetry for verification
  {
    inputs: [
      { internalType: "uint256", name: "satelliteId", type: "uint256" },
      { internalType: "bytes32", name: "dataHash", type: "bytes32" },
      { internalType: "string", name: "ipfsHash", type: "string" },
    ],
    name: "submitTelemetry",
    outputs: [
      { internalType: "uint256", name: "", type: "uint256" },
      { internalType: "bool", name: "", type: "bool" },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },

  // Get telemetry record by ID
  {
    inputs: [{ internalType: "uint256", name: "recordId", type: "uint256" }],
    name: "getRecord",
    outputs: [
      {
        components: [
          { internalType: "uint256", name: "satelliteId", type: "uint256" },
          { internalType: "bytes32", name: "dataHash", type: "bytes32" },
          { internalType: "string", name: "ipfsHash", type: "string" },
          { internalType: "uint256", name: "timestamp", type: "uint256" },
          { internalType: "bool", name: "verified", type: "bool" },
          { internalType: "address", name: "verifiedBy", type: "address" },
        ],
        internalType: "struct TelemetryVerifier.TelemetryRecord",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },

  // Direct mapping access
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "records",
    outputs: [
      { internalType: "uint256", name: "satelliteId", type: "uint256" },
      { internalType: "bytes32", name: "dataHash", type: "bytes32" },
      { internalType: "string", name: "ipfsHash", type: "string" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
      { internalType: "bool", name: "verified", type: "bool" },
      { internalType: "address", name: "verifiedBy", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },

  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "recordId", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "satelliteId", type: "uint256" },
      { indexed: false, internalType: "bool", name: "verified", type: "bool" },
    ],
    name: "TelemetrySubmitted",
    type: "event",
  },
] as const;
