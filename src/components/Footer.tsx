/**
 * Footer Component
 * ================
 * 
 * Simple footer with project info and links.
 */

import { Github, FileText, Globe } from "lucide-react";
import logo from "@/assets/orbit-did-logo.png";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logo} alt="ORBIT-DID" className="h-8 w-auto" />
            <div>
              <p className="font-display font-semibold text-sm">ORBIT-DID</p>
              <p className="text-xs text-muted-foreground">
                Decentralized Satellite Identity System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <a
              href="https://amoy.polygonscan.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Globe className="h-4 w-4" />
              Polygon Amoy
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
            <a
              href="#"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <FileText className="h-4 w-4" />
              Docs
            </a>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border text-center text-xs text-muted-foreground">
          <p>Built for Hackathon 2026 • Blockchain-Based Space Identity</p>
        </div>
      </div>
    </footer>
  );
}
