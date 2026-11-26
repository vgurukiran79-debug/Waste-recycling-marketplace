import React from 'react';
import { Recycle } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1B4332] text-emerald-100 py-8 border-t border-emerald-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand & Designation */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <Recycle className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-display font-bold text-base text-white">
                Waste Recycling Marketplace
              </div>
              <div className="text-xs text-emerald-200/80">
                College PBL Project
              </div>
            </div>
          </div>

          {/* Clean Section Links */}
          <div className="flex items-center gap-6 text-xs text-emerald-100/90 font-medium">
            <a href="#top" className="hover:text-white transition-colors">
              Overview
            </a>
            <a href="#streams" className="hover:text-white transition-colors">
              Materials
            </a>
            <a href="#marketplace" className="hover:text-white transition-colors">
              Marketplace
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
