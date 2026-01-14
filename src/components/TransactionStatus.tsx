/**
 * Transaction Status Component
 * ============================
 * 
 * Displays the current status of a blockchain transaction.
 * Shows pending, success, or error states with appropriate styling.
 */

import { Loader2, CheckCircle, XCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TransactionStatus } from "@/types";
import { NETWORK_CONFIG } from "@/contracts/abis";

interface TransactionStatusProps {
  status: TransactionStatus;
  onReset?: () => void;
}

export function TransactionStatusDisplay({
  status,
  onReset,
}: TransactionStatusProps) {
  if (status.status === "idle") return null;

  const getExplorerUrl = (hash: string) => {
    return `${NETWORK_CONFIG.blockExplorer}/tx/${hash}`;
  };

  return (
    <div
      className={`p-4 rounded-lg border ${
        status.status === "pending"
          ? "border-warning bg-warning/10"
          : status.status === "success"
          ? "border-success bg-success/10"
          : "border-destructive bg-destructive/10"
      }`}
    >
      <div className="flex items-start gap-3">
        {status.status === "pending" && (
          <Loader2 className="h-5 w-5 text-warning animate-spin mt-0.5" />
        )}
        {status.status === "success" && (
          <CheckCircle className="h-5 w-5 text-success mt-0.5" />
        )}
        {status.status === "error" && (
          <XCircle className="h-5 w-5 text-destructive mt-0.5" />
        )}

        <div className="flex-1 min-w-0">
          <p className="font-medium">
            {status.status === "pending" && "Transaction Pending"}
            {status.status === "success" && "Transaction Successful"}
            {status.status === "error" && "Transaction Failed"}
          </p>

          {status.hash && (
            <a
              href={getExplorerUrl(status.hash)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline flex items-center gap-1 mt-1"
            >
              View on Explorer
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {status.error && (
            <p className="text-sm text-destructive mt-1 break-words">
              {status.error}
            </p>
          )}
        </div>

        {(status.status === "success" || status.status === "error") &&
          onReset && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              Dismiss
            </Button>
          )}
      </div>
    </div>
  );
}
