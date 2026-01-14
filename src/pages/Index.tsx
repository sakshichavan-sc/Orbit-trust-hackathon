/**
 * Dashboard Page (Index)
 * ======================
 * 
 * Main dashboard showing:
 * - Overview statistics
 * - Recent satellites
 * - Recent telemetry records
 * - Quick actions
 * 
 * This page fetches data from both smart contracts
 * and displays it in an organized layout.
 */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Satellite,
  Activity,
  Shield,
  Users,
  ArrowRight,
  Loader2,
  Wallet,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatCard } from "@/components/StatCard";
import { SatelliteCard } from "@/components/SatelliteCard";
import { TelemetryCard } from "@/components/TelemetryCard";
import { useWallet } from "@/hooks/useWallet";
import { useSatelliteRegistry } from "@/hooks/useSatelliteRegistry";
import { useTelemetryVerifier } from "@/hooks/useTelemetryVerifier";
import type { Satellite as SatelliteType, TelemetryRecord } from "@/types";
import logo from "@/assets/orbit-did-logo.png";

export default function Dashboard() {
  const { isConnected, isCorrectNetwork } = useWallet();
  const { getAllSatellites, getTotalSatellites } = useSatelliteRegistry();
  const { getAllRecords, getTotalRecords } = useTelemetryVerifier();

  const [satellites, setSatellites] = useState<SatelliteType[]>([]);
  const [records, setRecords] = useState<TelemetryRecord[]>([]);
  const [stats, setStats] = useState({
    totalSatellites: 0,
    totalRecords: 0,
    activeCount: 0,
    verifiedCount: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Load data from localStorage and blockchain
  const loadData = async () => {
    setIsLoading(true);

    try {
      // Load from localStorage first (for demo persistence)
      const storedSatellites = JSON.parse(
        localStorage.getItem("registered_satellites") || "[]"
      );
      const storedRecords = JSON.parse(
        localStorage.getItem("telemetry_records") || "[]"
      );

      // Format stored data
      const formattedSatellites = storedSatellites.map((s: any, i: number) => ({
        ...s,
        tokenId: s.tokenId || i + 1,
        registeredAt: new Date(s.registeredAt),
      }));

      const formattedRecords = storedRecords.map((r: any, i: number) => ({
        ...r,
        recordId: r.recordId || i + 1,
        timestamp: new Date(r.timestamp),
      }));

      setSatellites(formattedSatellites);
      setRecords(formattedRecords);

      // Calculate stats
      setStats({
        totalSatellites: formattedSatellites.length,
        totalRecords: formattedRecords.length,
        activeCount: formattedSatellites.filter((s: any) => s.isActive).length,
        verifiedCount: formattedRecords.filter((r: any) => r.verified).length,
      });

      // Try to fetch from blockchain if connected
      if (isConnected && isCorrectNetwork) {
        try {
          const onChainTotal = await getTotalSatellites();
          const onChainRecords = await getTotalRecords();
          
          setStats(prev => ({
            ...prev,
            totalSatellites: Math.max(prev.totalSatellites, onChainTotal),
            totalRecords: Math.max(prev.totalRecords, onChainRecords),
          }));
        } catch (e) {
          console.log("Could not fetch on-chain data:", e);
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isConnected, isCorrectNetwork]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 stars-bg opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
          
          <div className="container mx-auto px-4 py-12 relative">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="flex-1 text-center lg:text-left">
                <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                  <span className="gradient-text">ORBIT-DID</span>
                </h1>
                <p className="text-xl text-muted-foreground mb-6 max-w-2xl">
                  Decentralized Identity System for Satellites. Register satellites, 
                  verify telemetry, and establish trustless communication in space.
                </p>
                <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                  <Link to="/register">
                    <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90">
                      <Satellite className="h-5 w-5" />
                      Register Satellite
                    </Button>
                  </Link>
                  <Link to="/telemetry">
                    <Button size="lg" variant="outline" className="gap-2">
                      <Activity className="h-5 w-5" />
                      Submit Telemetry
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="flex-shrink-0">
                <img 
                  src={logo} 
                  alt="ORBIT-DID" 
                  className="w-48 h-48 md:w-64 md:h-64 object-contain animate-pulse-glow rounded-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold">Network Overview</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={loadData}
              disabled={isLoading}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Satellite}
              value={stats.totalSatellites}
              label="Total Satellites"
              variant="default"
            />
            <StatCard
              icon={Shield}
              value={stats.activeCount}
              label="Active DIDs"
              variant="success"
            />
            <StatCard
              icon={Activity}
              value={stats.totalRecords}
              label="Telemetry Records"
              variant="default"
            />
            <StatCard
              icon={Users}
              value={stats.verifiedCount}
              label="Verified Records"
              variant="success"
            />
          </div>
        </section>

        {/* Connection Notice */}
        {!isConnected && (
          <section className="container mx-auto px-4 pb-8">
            <div className="space-card p-6 border border-warning/50 bg-warning/5 text-center">
              <Wallet className="h-8 w-8 text-warning mx-auto mb-3" />
              <h3 className="font-display font-semibold mb-2">
                Connect Your Wallet
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Connect MetaMask to Polygon Amoy Testnet to register satellites 
                and submit telemetry data.
              </p>
              <p className="text-xs text-muted-foreground">
                Need test MATIC? Visit{" "}
                <a
                  href="https://faucet.polygon.technology/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Polygon Faucet
                </a>
              </p>
            </div>
          </section>
        )}

        {/* Recent Satellites */}
        <section className="container mx-auto px-4 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-bold">
              Recent Satellites
            </h2>
            <Link
              to="/register"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              Register New <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : satellites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {satellites.slice(-6).reverse().map((satellite) => (
                <SatelliteCard
                  key={satellite.tokenId}
                  satellite={satellite}
                />
              ))}
            </div>
          ) : (
            <div className="space-card p-8 text-center border border-dashed border-border">
              <Satellite className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No satellites registered yet.
              </p>
              <Link to="/register">
                <Button className="mt-4" variant="outline">
                  Register First Satellite
                </Button>
              </Link>
            </div>
          )}
        </section>

        {/* Recent Telemetry */}
        <section className="container mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-bold">
              Recent Telemetry Records
            </h2>
            <Link
              to="/telemetry"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              Submit New <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : records.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {records.slice(-6).reverse().map((record) => (
                <TelemetryCard key={record.recordId} record={record} />
              ))}
            </div>
          ) : (
            <div className="space-card p-8 text-center border border-dashed border-border">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No telemetry records submitted yet.
              </p>
              <Link to="/telemetry">
                <Button className="mt-4" variant="outline">
                  Submit First Telemetry
                </Button>
              </Link>
            </div>
          )}
        </section>

        {/* How It Works */}
        <section className="container mx-auto px-4 pb-12">
          <h2 className="text-2xl font-display font-bold mb-6 text-center">
            How ORBIT-DID Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-card p-6 border border-border text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-display font-bold text-primary">1</span>
              </div>
              <h3 className="font-display font-semibold mb-2">Register Satellite</h3>
              <p className="text-sm text-muted-foreground">
                Create a decentralized identity (DID) for your satellite on the blockchain. 
                Metadata is stored on IPFS for decentralization.
              </p>
            </div>
            <div className="space-card p-6 border border-border text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-display font-bold text-primary">2</span>
              </div>
              <h3 className="font-display font-semibold mb-2">Submit Telemetry</h3>
              <p className="text-sm text-muted-foreground">
                Send telemetry data (position, health) hashed on-chain. Full data 
                goes to IPFS, creating an immutable audit trail.
              </p>
            </div>
            <div className="space-card p-6 border border-border text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-display font-bold text-primary">3</span>
              </div>
              <h3 className="font-display font-semibold mb-2">Verify Identity</h3>
              <p className="text-sm text-muted-foreground">
                Anyone can verify satellite identity and telemetry authenticity 
                using on-chain hashes. Trustless, transparent, and secure.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
