/**
 * Telemetry Submission Page
 * =========================
 * 
 * Form to submit telemetry data for verification.
 * 
 * Process:
 * 1. User selects a registered satellite
 * 2. Enters telemetry readings (position, health)
 * 3. Data is hashed using keccak256
 * 4. Full data uploaded to IPFS
 * 5. Hash + IPFS link stored on-chain
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Info, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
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
import { useTelemetryVerifier } from "@/hooks/useTelemetryVerifier";
import type { SubmitTelemetryForm, Satellite } from "@/types";

export default function TelemetryPage() {
  const navigate = useNavigate();
  const { isConnected, isCorrectNetwork, connect } = useWallet();
  const { submitTelemetry, txStatus, resetTxStatus, getExplorerUrl } =
    useTelemetryVerifier();

  const [satellites, setSatellites] = useState<Satellite[]>([]);
  const [formData, setFormData] = useState<SubmitTelemetryForm>({
    satelliteId: 0,
    latitude: 0,
    longitude: 0,
    altitude: 400,
    batteryLevel: 85,
    temperature: 20,
    signalStrength: -70,
  });

  const [submittedRecordId, setSubmittedRecordId] = useState<number | null>(null);

  // Load registered satellites from localStorage
  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("registered_satellites") || "[]"
    );
    const formatted = stored.map((s: any, i: number) => ({
      ...s,
      tokenId: s.tokenId || i + 1,
      registeredAt: new Date(s.registeredAt),
    }));
    setSatellites(formatted);
  }, []);

  const handleChange = (field: keyof SubmitTelemetryForm, value: number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      connect();
      return;
    }

    const recordId = await submitTelemetry(formData);
    if (recordId) {
      setSubmittedRecordId(recordId);
    }
  };

  // Generate random telemetry for demo
  const generateRandomTelemetry = () => {
    setFormData((prev) => ({
      ...prev,
      latitude: parseFloat((Math.random() * 180 - 90).toFixed(4)),
      longitude: parseFloat((Math.random() * 360 - 180).toFixed(4)),
      altitude: Math.floor(Math.random() * 1000 + 200),
      batteryLevel: Math.floor(Math.random() * 40 + 60),
      temperature: Math.floor(Math.random() * 60 - 20),
      signalStrength: Math.floor(Math.random() * 50 - 100),
    }));
  };

  const isFormValid = formData.satelliteId > 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">
              Submit Telemetry
            </h1>
            <p className="text-muted-foreground">
              Record verified telemetry data on the blockchain
            </p>
          </div>

          {/* No Satellites Warning */}
          {satellites.length === 0 && (
            <div className="space-card p-6 border border-warning mb-6 text-center">
              <AlertTriangle className="h-12 w-12 text-warning mx-auto mb-4" />
              <h2 className="text-xl font-display font-bold mb-2">
                No Satellites Registered
              </h2>
              <p className="text-muted-foreground mb-4">
                You need to register a satellite before submitting telemetry.
              </p>
              <Button onClick={() => navigate("/register")}>
                Register Satellite First
              </Button>
            </div>
          )}

          {/* Success State */}
          {txStatus.status === "success" && submittedRecordId && (
            <div className="space-card p-6 border border-success mb-6 text-center">
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
              <h2 className="text-xl font-display font-bold mb-2">
                Telemetry Submitted Successfully!
              </h2>
              <p className="text-muted-foreground mb-4">
                Record ID: <span className="text-primary font-mono">#{submittedRecordId}</span>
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
                    setSubmittedRecordId(null);
                  }}
                >
                  Submit Another
                </Button>
                <Button onClick={() => navigate("/verify")}>
                  View Records
                </Button>
              </div>
            </div>
          )}

          {/* Telemetry Form */}
          {satellites.length > 0 && txStatus.status !== "success" && (
            <form onSubmit={handleSubmit} className="space-card p-6 border border-border">
              <div className="space-y-6">
                {/* Satellite Selection */}
                <div className="space-y-2">
                  <Label>Select Satellite *</Label>
                  <Select
                    value={formData.satelliteId.toString()}
                    onValueChange={(value) =>
                      handleChange("satelliteId", parseInt(value))
                    }
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Choose a satellite" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {satellites.map((sat) => (
                        <SelectItem
                          key={sat.tokenId}
                          value={sat.tokenId.toString()}
                        >
                          #{sat.tokenId} - {sat.name} ({sat.noradId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Random Generator */}
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateRandomTelemetry}
                  >
                    Generate Random Data
                  </Button>
                </div>

                {/* Position */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude (°)</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="0.0001"
                      min="-90"
                      max="90"
                      value={formData.latitude}
                      onChange={(e) =>
                        handleChange("latitude", parseFloat(e.target.value) || 0)
                      }
                      className="bg-input border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude (°)</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="0.0001"
                      min="-180"
                      max="180"
                      value={formData.longitude}
                      onChange={(e) =>
                        handleChange("longitude", parseFloat(e.target.value) || 0)
                      }
                      className="bg-input border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="altitude">Altitude (km)</Label>
                    <Input
                      id="altitude"
                      type="number"
                      min="0"
                      max="50000"
                      value={formData.altitude}
                      onChange={(e) =>
                        handleChange("altitude", parseInt(e.target.value) || 0)
                      }
                      className="bg-input border-border"
                    />
                  </div>
                </div>

                {/* Health Metrics */}
                <div className="space-y-4">
                  <h3 className="font-medium">Health Metrics</h3>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>Battery Level</Label>
                      <span className="text-muted-foreground">
                        {formData.batteryLevel}%
                      </span>
                    </div>
                    <Slider
                      value={[formData.batteryLevel]}
                      onValueChange={(value) =>
                        handleChange("batteryLevel", value[0])
                      }
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>Temperature</Label>
                      <span className="text-muted-foreground">
                        {formData.temperature}°C
                      </span>
                    </div>
                    <Slider
                      value={[formData.temperature + 50]}
                      onValueChange={(value) =>
                        handleChange("temperature", value[0] - 50)
                      }
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>Signal Strength</Label>
                      <span className="text-muted-foreground">
                        {formData.signalStrength} dBm
                      </span>
                    </div>
                    <Slider
                      value={[formData.signalStrength + 120]}
                      onValueChange={(value) =>
                        handleChange("signalStrength", value[0] - 120)
                      }
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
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
                    ? "Connect Wallet to Submit"
                    : !isCorrectNetwork
                    ? "Switch to Polygon Amoy"
                    : txStatus.status === "pending"
                    ? "Submitting..."
                    : "Submit Telemetry"}
                </Button>

                {/* Info Box */}
                <div className="p-4 rounded-lg bg-muted/50 text-sm">
                  <p className="font-medium mb-2">What happens when you submit:</p>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Telemetry data is hashed using keccak256</li>
                    <li>Full data is uploaded to IPFS</li>
                    <li>Hash + IPFS link stored on-chain</li>
                    <li>Creates immutable verification record</li>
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
