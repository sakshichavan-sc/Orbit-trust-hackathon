/**
 * Satellite Card Component
 * ========================
 * 
 * Displays satellite information in a card format.
 * Shows key details like NORAD ID, status, owner, etc.
 */

import { Satellite as SatelliteIcon, Globe, Key, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatAddress } from "@/lib/crypto";
import type { Satellite } from "@/types";

interface SatelliteCardProps {
  satellite: Satellite;
  onClick?: () => void;
}

export function SatelliteCard({ satellite, onClick }: SatelliteCardProps) {
  return (
    <div
      className={`space-card p-4 border border-border hover:border-primary/50 transition-all ${
        onClick ? "cursor-pointer" : ""
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <SatelliteIcon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold">{satellite.name}</h3>
            <p className="text-xs text-muted-foreground">
              Token #{satellite.tokenId}
            </p>
          </div>
        </div>
        <Badge variant={satellite.isActive ? "default" : "destructive"}>
          {satellite.isActive ? "Active" : "Revoked"}
        </Badge>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Globe className="h-3.5 w-3.5" />
          <span>NORAD: {satellite.noradId}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Key className="h-3.5 w-3.5" />
          <span>Owner: {formatAddress(satellite.owner)}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          <span>
            Registered: {satellite.registeredAt.toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );
}
