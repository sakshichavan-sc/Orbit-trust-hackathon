/**
 * Satellite Registration Page
 * ===========================
 * 
 * Form to register a new satellite on the blockchain.
 * 
 * Process:
 * 1. User fills in satellite details
 * 2. System generates keypair for the satellite
 * 3. Metadata is uploaded to IPFS
 * 4. Transaction is sent to SatelliteRegistry contract
 * 5. Satellite receives a unique token ID (DID)
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Satellite, Info, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TransactionStatusDisplay } from "@/components/TransactionStatus";
import { useWallet } from "@/hooks/useWallet";
import { useSatelliteRegistry } from "@/hooks/useSatelliteRegistry";
import type { RegisterSatelliteForm } from "@/types";

const orbitTypes = [
  { value: "LEO", label: "Low Earth Orbit (LEO)" },
  { value: "MEO", label: "Medium Earth Orbit (MEO)" },
  { value: "GEO", label: "Geostationary Orbit (GEO)" },
  { value: "HEO", label: "Highly Elliptical Orbit (HEO)" },
  { value: "SSO", label: "Sun-Synchronous Orbit (SSO)" },
];

const purposes = [
  { value: "communication", label: "Communication" },
  { value: "earth_observation", label: "Earth Observation" },
  { value: "navigation", label: "Navigation" },
  { value: "scientific", label: "Scientific Research" },
  { value: "military", label: "Military/Defense" },
  { value: "weather", label: "Weather Monitoring" },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { isConnected, isCorrectNetwork, connect } = useWallet();
  const { registerSatellite, txStatus, resetTxStatus, getExplorerUrl } =
    useSatelliteRegistry();

  const [formData, setFormData] = useState<RegisterSatelliteForm>({
    noradId: "",
    name: "",
    description: "",
    operator: "",
    launchDate: "",
    orbitType: "",
    purpose: "",
  });

  const [registeredTokenId, setRegisteredTokenId] = useState<number | null>(null);

  const handleChange = (field: keyof RegisterSatelliteForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      connect();
      return;
    }

    const tokenId = await registerSatellite(formData);
    if (tokenId) {
      setRegisteredTokenId(tokenId);
    }
  };

  const isFormValid =
    formData.noradId &&
    formData.name &&
    formData.operator &&
    formData.orbitType &&
    formData.purpose;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
              <Satellite className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">
              Register Satellite
            </h1>
            <p className="text-muted-foreground">
              Create a decentralized identity (DID) for your satellite on the blockchain
            </p>
          </div>

          {/* Success State */}
          {txStatus.status === "success" && registeredTokenId && (
            <div className="space-card p-6 border border-success mb-6 text-center">
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
              <h2 className="text-xl font-display font-bold mb-2">
                Satellite Registered Successfully!
              </h2>
              <p className="text-muted-foreground mb-4">
                Token ID: <span className="text-primary font-mono">#{registeredTokenId}</span>
              </p>
              {txStatus.hash && (
                <a
                  href={getExplorerUrl(txStatus.hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline text-sm"
                >
                  View Transaction on Explorer →
                </a>
              )}
              <div className="flex gap-3 justify-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    resetTxStatus();
                    setRegisteredTokenId(null);
                    setFormData({
                      noradId: "",
                      name: "",
                      description: "",
                      operator: "",
                      launchDate: "",
                      orbitType: "",
                      purpose: "",
                    });
                  }}
                >
                  Register Another
                </Button>
                <Button onClick={() => navigate("/telemetry")}>
                  Submit Telemetry
                </Button>
              </div>
            </div>
          )}

          {/* Registration Form */}
          {txStatus.status !== "success" && (
            <form onSubmit={handleSubmit} className="space-card p-6 border border-border">
              <div className="space-y-6">
                {/* NORAD ID */}
                <div className="space-y-2">
                  <Label htmlFor="noradId">NORAD Catalog ID *</Label>
                  <Input
                    id="noradId"
                    placeholder="e.g., 25544 (ISS)"
                    value={formData.noradId}
                    onChange={(e) => handleChange("noradId", e.target.value)}
                    className="bg-input border-border"
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Official catalog number from NORAD/Space-Track
                  </p>
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Satellite Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., STARLINK-1234"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of the satellite mission..."
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="bg-input border-border min-h-[80px]"
                  />
                </div>

                {/* Operator */}
                <div className="space-y-2">
                  <Label htmlFor="operator">Operator Organization *</Label>
                  <Input
                    id="operator"
                    placeholder="e.g., SpaceX, NASA, ESA"
                    value={formData.operator}
                    onChange={(e) => handleChange("operator", e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                {/* Launch Date */}
                <div className="space-y-2">
                  <Label htmlFor="launchDate">Launch Date</Label>
                  <Input
                    id="launchDate"
                    type="date"
                    value={formData.launchDate}
                    onChange={(e) => handleChange("launchDate", e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                {/* Orbit Type */}
                <div className="space-y-2">
                  <Label>Orbit Type *</Label>
                  <Select
                    value={formData.orbitType}
                    onValueChange={(value) => handleChange("orbitType", value)}
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Select orbit type" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {orbitTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Purpose */}
                <div className="space-y-2">
                  <Label>Primary Purpose *</Label>
                  <Select
                    value={formData.purpose}
                    onValueChange={(value) => handleChange("purpose", value)}
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Select purpose" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {purposes.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Transaction Status */}
                <TransactionStatusDisplay
                  status={txStatus}
                  onReset={resetTxStatus}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={!isFormValid || txStatus.status === "pending"}
                >
                  {!isConnected
                    ? "Connect Wallet to Register"
                    : !isCorrectNetwork
                    ? "Switch to Polygon Amoy"
                    : txStatus.status === "pending"
                    ? "Registering..."
                    : "Register Satellite"}
                </Button>

                {/* Info Box */}
                <div className="p-4 rounded-lg bg-muted/50 text-sm">
                  <p className="font-medium mb-2">What happens when you register:</p>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>A cryptographic keypair is generated for your satellite</li>
                    <li>Metadata is uploaded to IPFS (decentralized storage)</li>
                    <li>Registration is recorded on Polygon blockchain</li>
                    <li>Your satellite receives a unique DID token</li>
                  </ol>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
