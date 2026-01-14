/**
 * Navigation Header Component
 * ===========================
 * 
 * Main navigation bar with:
 * - ORBIT-DID logo and branding
 * - Navigation links to different sections
 * - Wallet connection button
 * - Network status indicator
 */

import { Link, useLocation } from "react-router-dom";
import { Wallet, LogOut, AlertTriangle, Satellite } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { formatAddress } from "@/lib/crypto";
import logo from "@/assets/orbit-did-logo.png";

const navLinks = [
  { path: "/", label: "Dashboard" },
  { path: "/register", label: "Register" },
  { path: "/telemetry", label: "Telemetry" },
  { path: "/verify", label: "Verify" },
];

export function Header() {
  const location = useLocation();
  const {
    isConnected,
    isConnecting,
    address,
    isCorrectNetwork,
    connect,
    disconnect,
    switchNetwork,
  } = useWallet();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo & Brand */}
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="ORBIT-DID" className="h-10 w-auto" />
          <span className="font-display text-xl font-bold gradient-text hidden sm:inline">
            ORBIT-DID
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                location.pathname === link.path
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Wallet Connection */}
        <div className="flex items-center gap-2">
          {isConnected && !isCorrectNetwork && (
            <Button
              variant="destructive"
              size="sm"
              onClick={switchNetwork}
              className="gap-2"
            >
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">Wrong Network</span>
            </Button>
          )}

          {isConnected ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground text-sm">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                {formatAddress(address!)}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={disconnect}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Disconnect</span>
              </Button>
            </div>
          ) : (
            <Button
              onClick={connect}
              disabled={isConnecting}
              className="gap-2 bg-primary hover:bg-primary/90"
            >
              <Wallet className="h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="md:hidden border-t border-border px-4 py-2 flex justify-around">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`flex flex-col items-center px-3 py-1 text-xs ${
              location.pathname === link.path
                ? "text-primary"
                : "text-muted-foreground"
            }`}
          >
            <Satellite className="h-4 w-4 mb-1" />
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
