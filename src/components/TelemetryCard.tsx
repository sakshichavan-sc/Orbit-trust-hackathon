/**
 * Telemetry Record Card Component
 * ================================
 * 
 * Displays telemetry verification record.
 * Shows verification status, hash, timestamp, etc.
 */

import {
  Activity,
  CheckCircle,
  XCircle,
  Hash,
  Clock,
  User,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatHash, formatAddress } from "@/lib/crypto";
import type { TelemetryRecord } from "@/types";
import { NETWORK_CONFIG } from "@/contracts/abis";
import { getIPFSGatewayUrl } from "@/lib/ipfs";

interface TelemetryCardProps {
  record: TelemetryRecord;
}

export function TelemetryCard({ record }: TelemetryCardProps) {
  return (
    <div className="space-card p-4 border border-border">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold">
              Record #{record.recordId}
            </h3>
            <p className="text-xs text-muted-foreground">
              Satellite #{record.satelliteId}
            </p>
          </div>
        </div>
        <Badge
          variant={record.verified ? "default" : "destructive"}
          className="flex items-center gap-1"
        >
          {record.verified ? (
            <>
              <CheckCircle className="h-3 w-3" />
              Verified
            </>
          ) : (
            <>
              <XCircle className="h-3 w-3" />
              Failed
            </>
          )}
        </Badge>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Hash className="h-3.5 w-3.5" />
          <span className="font-mono">{formatHash(record.dataHash)}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>{record.timestamp.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <User className="h-3.5 w-3.5" />
          <span>By: {formatAddress(record.verifiedBy)}</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border flex gap-2">
        <a
          href={getIPFSGatewayUrl(record.ipfsHash)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          View IPFS Data
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
