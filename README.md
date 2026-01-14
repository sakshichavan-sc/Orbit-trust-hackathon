# ORBIT-DID 🛰️

![ORBIT-DID Logo](src/assets/orbit-did-logo.png)

### Decentralized Identity System for Satellites

[![Polygon](https://img.shields.io/badge/Network-Polygon%20Amoy-8247E5?style=for-the-badge&logo=polygon)](https://amoy.polygonscan.com/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?style=for-the-badge&logo=solidity)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

*Blockchain-based identity and telemetry verification for space systems*

[Demo](#-demo) • [Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [Documentation](#-documentation)

</div>

---

## 🌟 Problem Statement

Modern space infrastructure faces critical security challenges:

| Challenge | Risk Level | Impact |
|-----------|------------|--------|
| **Telemetry Spoofing** | 🔴 Critical | Fake data injection into mission control |
| **Signal Impersonation** | 🔴 Critical | Unauthorized commands to satellites |
| **Identity Silos** | 🟡 High | No cross-organization trust verification |
| **Centralized Control** | 🟡 High | Single points of failure in identity systems |

As satellite constellations grow (SpaceX Starlink: 5,000+, OneWeb: 600+), the absence of a **trustless, universal identity layer** creates systemic risks for global space infrastructure.

---

## 💡 Solution

**ORBIT-DID** introduces a **Decentralized Identity (DID)** system for satellites built on blockchain technology.

Each satellite receives a **verifiable on-chain identity** that:

✅ **Cryptographically proves** satellite identity using ECDSA signatures  
✅ **Enables trustless verification** of telemetry data authenticity  
✅ **Creates immutable audit trails** for all satellite communications  
✅ **Works across organizations** without central authority  

> Think of it as **SSL certificates for space** — a neutral trust layer for satellite systems.

---

## ✨ Features

### 🛰️ Satellite Registration
- Generate unique DID for each satellite
- ECDSA keypair generation (secp256k1)
- Metadata storage on IPFS
- On-chain identity token minting

### 📡 Telemetry Verification
- Submit telemetry with keccak256 hashing
- Cryptographic signature verification
- Immutable on-chain audit trail
- Real-time verification status

### 🔍 Identity Verification
- Query satellite DIDs by token ID
- Verify telemetry record authenticity
- Cross-reference IPFS and blockchain data
- Complete verification history

### 🎨 Space-Themed UI
- Dark orbital design aesthetic
- Real-time blockchain status
- Responsive dashboard
- MetaMask integration

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        ORBIT-DID ARCHITECTURE                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────┐ │
│  │   Frontend  │───▶│   ethers.js │───▶│  Polygon Amoy       │ │
│  │   React/TS  │    │   v6        │    │  Testnet            │ │
│  └─────────────┘    └─────────────┘    └─────────────────────┘ │
│         │                                        │              │
│         │                                        ▼              │
│         │                              ┌─────────────────────┐ │
│         │                              │  Smart Contracts    │ │
│         │                              │  ┌───────────────┐  │ │
│         │                              │  │ Satellite     │  │ │
│         │                              │  │ Registry      │  │ │
│         │                              │  └───────────────┘  │ │
│         │                              │  ┌───────────────┐  │ │
│         │                              │  │ Telemetry     │  │ │
│         │                              │  │ Verifier      │  │ │
│         │                              │  └───────────────┘  │ │
│         │                              └─────────────────────┘ │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────┐                                               │
│  │    IPFS     │  ◄── Satellite Metadata & Telemetry Data      │
│  │  (Simulated)│                                               │
│  └─────────────┘                                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Blockchain Layer

| Component | Technology | Purpose |
|-----------|------------|---------|
| Network | **Polygon Amoy Testnet** | Fast, low-cost L2 transactions |
| Consensus | Proof of Stake | Energy-efficient validation |
| Wallet | **MetaMask** | User authentication & signing |
| RPC | Polygon Public RPC | Blockchain communication |

### Smart Contracts

| Component | Technology | Purpose |
|-----------|------------|---------|
| Language | **Solidity v0.8.19** | Smart contract logic |
| SatelliteRegistry | ERC-721 inspired | DID minting & management |
| TelemetryVerifier | Custom | Hash verification & events |

### Frontend

| Component | Technology | Purpose |
|-----------|------------|---------|
| Framework | **React 18 + TypeScript** | Type-safe UI components |
| Build | **Vite** | Fast development & bundling |
| Styling | **Tailwind CSS + shadcn/ui** | Design system |
| Blockchain | **ethers.js v6** | Contract interaction |

### Cryptography

| Component | Technology | Purpose |
|-----------|------------|---------|
| Signatures | **ECDSA (secp256k1)** | Digital signing |
| Hashing | **keccak256** | Data integrity |
| Keys | Ethereum keypairs | Identity verification |

### Storage

| Component | Technology | Purpose |
|-----------|------------|---------|
| Off-chain | **IPFS (simulated)** | Decentralized data storage |
| Metadata | JSON format | Structured satellite info |

---

## 📋 Deployed Contracts

### Polygon Amoy Testnet

| Contract | Address | Verified |
|----------|---------|----------|
| **SatelliteRegistry** | [`0x5db84b9c6cc1d53831D945ffbb415BfD5Fb08638`](https://amoy.polygonscan.com/address/0x5db84b9c6cc1d53831D945ffbb415BfD5Fb08638) | ✅ |
| **TelemetryVerifier** | [`0xE2C4eb8D9c767C70f5118b6Bd4E6A13020B63715`](https://amoy.polygonscan.com/address/0xE2C4eb8D9c767C70f5118b6Bd4E6A13020B63715) | ✅ |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MetaMask browser extension
- Test MATIC tokens

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/orbit-did.git
cd orbit-did

# Install dependencies
npm install

# Start development server
npm run dev
```

### Setup MetaMask

1. **Install MetaMask** from [metamask.io](https://metamask.io/)

2. **Add Polygon Amoy Network**:
   - Network Name: `Polygon Amoy Testnet`
   - RPC URL: `https://rpc-amoy.polygon.technology/`
   - Chain ID: `80002`
   - Symbol: `MATIC`
   - Explorer: `https://amoy.polygonscan.com/`

3. **Get Test MATIC** from [Polygon Faucet](https://faucet.polygon.technology/)

4. **Connect & Use** the application!

---

## 📁 Project Structure

```
orbit-did/
├── src/
│   ├── assets/                 # Logo and images
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── Header.tsx          # Navigation header
│   │   ├── Footer.tsx          # Page footer
│   │   ├── StatCard.tsx        # Statistics display
│   │   ├── SatelliteCard.tsx   # Satellite info card
│   │   ├── TelemetryCard.tsx   # Telemetry record card
│   │   └── TransactionStatus.tsx
│   ├── contracts/
│   │   └── abis.ts             # Contract ABIs & addresses
│   ├── hooks/
│   │   ├── useWallet.ts        # MetaMask connection
│   │   ├── useSatelliteRegistry.ts
│   │   └── useTelemetryVerifier.ts
│   ├── lib/
│   │   ├── crypto.ts           # ECDSA & keccak256
│   │   ├── ipfs.ts             # IPFS operations
│   │   └── utils.ts            # Utilities
│   ├── pages/
│   │   ├── Index.tsx           # Dashboard
│   │   ├── Register.tsx        # Satellite registration
│   │   ├── Telemetry.tsx       # Submit telemetry
│   │   └── Verify.tsx          # Verification browser
│   └── types/
│       └── index.ts            # TypeScript interfaces
├── public/
│   └── favicon.png             # ORBIT-DID logo
└── README.md
```

---

## 📖 Documentation

### Smart Contracts

#### SatelliteRegistry.sol

```solidity
// Register a new satellite DID
function registerSatellite(
    string memory noradId,      // NORAD catalog ID
    string memory name,         // Satellite name
    string memory publicKey,    // ECDSA public key
    string memory ipfsHash      // Metadata IPFS CID
) external returns (uint256)    // Returns token ID

// Revoke satellite DID (owner only)
function revokeSatellite(uint256 tokenId) external

// Query satellite data
function getSatellite(uint256 tokenId) external view 
    returns (Satellite memory)
```

#### TelemetryVerifier.sol

```solidity
// Submit and verify telemetry
function submitTelemetry(
    uint256 satelliteId,        // Satellite token ID
    bytes32 dataHash,           // keccak256 hash of data
    string memory ipfsHash      // Full data IPFS CID
) external returns (uint256, bool)  // Record ID, verified

// Query telemetry record
function getRecord(uint256 recordId) external view 
    returns (TelemetryRecord memory)
```

### Key Functions

#### Cryptography (src/lib/crypto.ts)

```typescript
// Generate ECDSA keypair
generateKeyPair(): { privateKey, publicKey, address }

// Hash data with keccak256
hashTelemetry(data: string): string

// Sign message with private key
signMessage(message: string, privateKey: string): Promise<string>

// Verify signature
verifySignature(message: string, signature: string, address: string): boolean
```

#### IPFS Operations (src/lib/ipfs.ts)

```typescript
// Upload satellite metadata
uploadToIPFS(metadata: SatelliteMetadata): Promise<string>

// Upload telemetry data
uploadTelemetryToIPFS(data: TelemetryData): Promise<string>

// Fetch data from IPFS
fetchFromIPFS<T>(hash: string): Promise<T | null>
```

---

## 🔄 How It Works

### 1️⃣ Satellite Registration Flow

```
User Input          Generate Keys       Upload IPFS        Blockchain TX
    │                    │                  │                   │
    ▼                    ▼                  ▼                   ▼
┌─────────┐        ┌──────────┐       ┌──────────┐       ┌──────────┐
│ NORAD   │───────▶│ ECDSA    │──────▶│ Metadata │──────▶│ Register │
│ ID +    │        │ Keypair  │       │ to IPFS  │       │ On-Chain │
│ Name    │        │ secp256k1│       │          │       │          │
└─────────┘        └──────────┘       └──────────┘       └──────────┘
                                                               │
                                                               ▼
                                                         Token ID
                                                         Minted ✓
```

### 2️⃣ Telemetry Submission Flow

```
Telemetry Data      Hash Data          Upload IPFS        Verify On-Chain
     │                  │                   │                   │
     ▼                  ▼                   ▼                   ▼
┌──────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐
│ Temp,    │──────▶│ keccak256│──────▶│ Full Data│──────▶│ Submit   │
│ Battery, │       │ Hash     │       │ to IPFS  │       │ Hash +   │
│ Altitude │       │          │       │          │       │ IPFS CID │
└──────────┘       └──────────┘       └──────────┘       └──────────┘
                                                               │
                                                               ▼
                                                         Verified ✓
                                                         Event Emitted
```

### 3️⃣ Verification Flow

```
Query Request       Fetch Blockchain    Fetch IPFS         Compare
     │                   │                  │                 │
     ▼                   ▼                  ▼                 ▼
┌──────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐
│ Token ID │──────▶│ Get      │──────▶│ Retrieve │──────▶│ Hash     │
│ or       │       │ On-Chain │       │ Full     │       │ Match?   │
│ Record ID│       │ Data     │       │ Data     │       │          │
└──────────┘       └──────────┘       └──────────┘       └──────────┘
                                                               │
                                                               ▼
                                                         ✅ VERIFIED
                                                         or
                                                         ❌ TAMPERED
```

---

## 🎯 Use Cases

| Sector | Application |
|--------|-------------|
| **Space Agencies** | Verify satellite identity across international partners |
| **Commercial Operators** | Prove telemetry authenticity for insurance/regulatory |
| **Ground Stations** | Authenticate communication with registered satellites |
| **Research** | Create immutable records of scientific observations |

---

## 🔮 Future Roadmap

- [ ] Real IPFS integration (Web3.Storage/Pinata)
- [ ] Multi-signature satellite ownership
- [ ] Telemetry anomaly detection
- [ ] Cross-chain identity bridging
- [ ] Mobile companion app
- [ ] Ground station registry

---


---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

author:
sakshi chavan
BSC. BLOCKCHAIN TECHNOLOGY
