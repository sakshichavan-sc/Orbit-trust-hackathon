/**
 * Verification Page
 * =================
 * 
 * View and verify all telemetry records and satellites.
 * Displays data from both blockchain and IPFS.
 */

import { useState, useEffect } from "react";
import { Search, Filter, Satellite, Activity, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SatelliteCard } from "@/components/SatelliteCard";
import { TelemetryCard } from "@/components/TelemetryCard";
import { useWallet } from "@/hooks/useWallet";
import { useSatelliteRegistry } from "@/hooks/useSatelliteRegistry";
import { useTelemetryVerifier } from "@/hooks/useTelemetryVerifier";
import { fetchFromIPFS, getIPFSGatewayUrl } from "@/lib/ipfs";
import type { Satellite as SatelliteType, TelemetryRecord, SatelliteMetadata, TelemetryData } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function VerifyPage() {
  const { isConnected } = useWallet();
  const { getSatellite } = useSatelliteRegistry();
  const { getRecord } = useTelemetryVerifier();

  const [satellites, setSatellites] = useState<SatelliteType[]>([]);
  const [records, setRecords] = useState<TelemetryRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [selectedSatellite, setSelectedSatellite] = useState<SatelliteType | null>(null);
  const [satelliteMetadata, setSatelliteMetadata] = useState<SatelliteMetadata | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<TelemetryRecord | null>(null);
  const [recordData, setRecordData] = useState<TelemetryData | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<"satellite" | "record">("satellite");

  // Load data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);

      // Load from localStorage
      const storedSatellites = JSON.parse(
        localStorage.getItem("registered_satellites") || "[]"
      );
      const storedRecords = JSON.parse(
        localStorage.getItem("telemetry_records") || "[]"
      );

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
      setIsLoading(false);
    };

    loadData();
  }, []);

  // Handle satellite click
  const handleSatelliteClick = async (satellite: SatelliteType) => {
    setSelectedSatellite(satellite);
    setDialogType("satellite");
    setIsDialogOpen(true);
    setSatelliteMetadata(null);

    // Try to fetch IPFS data
    if (satellite.ipfsHash) {
      const metadata = await fetchFromIPFS<SatelliteMetadata>(satellite.ipfsHash);
      setSatelliteMetadata(metadata);
    }
  };

  // Handle record click
  const handleRecordClick = async (record: TelemetryRecord) => {
    setSelectedRecord(record);
    setDialogType("record");
    setIsDialogOpen(true);
    setRecordData(null);

    // Try to fetch IPFS data
    if (record.ipfsHash) {
      const data = await fetchFromIPFS<TelemetryData>(record.ipfsHash);
      setRecordData(data);
    }
  };

  // Filter data based on search
  const filteredSatellites = satellites.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.noradId.includes(searchTerm) ||
      s.tokenId.toString().includes(searchTerm)
  );

  const filteredRecords = records.filter(
    (r) =>
      r.recordId.toString().includes(searchTerm) ||
      r.satelliteId.toString().includes(searchTerm)
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold mb-2">
            Verify Records
          </h1>
          <p className="text-muted-foreground">
            Browse and verify satellite identities and telemetry data
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by ID, name, or token..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-input border-border"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="satellites" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-6">
            <TabsTrigger value="satellites" className="gap-2">
              <Satellite className="h-4 w-4" />
              Satellites ({filteredSatellites.length})
            </TabsTrigger>
            <TabsTrigger value="telemetry" className="gap-2">
              <Activity className="h-4 w-4" />
              Telemetry ({filteredRecords.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="satellites">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredSatellites.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSatellites.map((satellite) => (
                  <SatelliteCard
                    key={satellite.tokenId}
                    satellite={satellite}
                    onClick={() => handleSatelliteClick(satellite)}
                  />
                ))}
              </div>
            ) : (
              <div className="space-card p-8 text-center border border-dashed border-border">
                <Satellite className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {searchTerm
                    ? "No satellites match your search"
                    : "No satellites registered yet"}
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="telemetry">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredRecords.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRecords.map((record) => (
                  <div
                    key={record.recordId}
                    onClick={() => handleRecordClick(record)}
                    className="cursor-pointer"
                  >
                    <TelemetryCard record={record} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-card p-8 text-center border border-dashed border-border">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {searchTerm
                    ? "No records match your search"
                    : "No telemetry records submitted yet"}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Detail Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-display">
                {dialogType === "satellite"
                  ? `Satellite #${selectedSatellite?.tokenId}`
                  : `Telemetry Record #${selectedRecord?.recordId}`}
              </DialogTitle>
            </DialogHeader>

            {dialogType === "satellite" && selectedSatellite && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">NORAD ID</p>
                    <p className="font-mono">{selectedSatellite.noradId}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Name</p>
                    <p>{selectedSatellite.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Owner</p>
                    <p className="font-mono text-xs break-all">
                      {selectedSatellite.owner}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p className={selectedSatellite.isActive ? "text-success" : "text-destructive"}>
                      {selectedSatellite.isActive ? "Active" : "Revoked"}
                    </p>
                  </div>
                </div>

                {satelliteMetadata && (
                  <div className="border-t border-border pt-4">
                    <p className="font-medium mb-2">IPFS Metadata</p>
                    <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-40">
                      {JSON.stringify(satelliteMetadata, null, 2)}
                    </pre>
                  </div>
                )}

                {selectedSatellite.ipfsHash && (
                  <a
                    href={getIPFSGatewayUrl(selectedSatellite.ipfsHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline text-sm"
                  >
                    View on IPFS <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {dialogType === "record" && selectedRecord && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Satellite ID</p>
                    <p className="font-mono">#{selectedRecord.satelliteId}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p className={selectedRecord.verified ? "text-success" : "text-destructive"}>
                      {selectedRecord.verified ? "Verified" : "Failed"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Data Hash</p>
                    <p className="font-mono text-xs break-all">
                      {selectedRecord.dataHash}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Verified By</p>
                    <p className="font-mono text-xs break-all">
                      {selectedRecord.verifiedBy}
                    </p>
                  </div>
                </div>

                {recordData && (
                  <div className="border-t border-border pt-4">
                    <p className="font-medium mb-2">Telemetry Data (from IPFS)</p>
                    <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-40">
                      {JSON.stringify(recordData, null, 2)}
                    </pre>
                  </div>
                )}

                {selectedRecord.ipfsHash && (
                  <a
                    href={getIPFSGatewayUrl(selectedRecord.ipfsHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline text-sm"
                  >
                    View on IPFS <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>

      <Footer />
    </div>
  );
}
