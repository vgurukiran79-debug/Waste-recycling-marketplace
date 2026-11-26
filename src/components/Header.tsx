import React from 'react';
import { PlusCircle, Recycle } from 'lucide-react';

interface HeaderProps {
  onOpenCreate: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCreate }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-emerald-200/70 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single brand wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-stone-900 group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] rounded-md"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2D6A4F] to-[#059669] flex items-center justify-center text-white shadow-xs group-hover:from-[#1B4332] group-hover:to-[#047857] transition-colors">
            <Recycle className="w-4.5 h-4.5" />
          </div>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-stone-900">
            Waste Recycling Marketplace
          </span>
        </a>

        {/* Zone 2: Clean single-line text links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
          <a
            href="#top"
            className="hover:text-[#2D6A4F] hover:underline underline-offset-4 decoration-[#2D6A4F]/60 transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] rounded"
          >
            Overview
          </a>
          <a
            href="#streams"
            className="hover:text-[#2D6A4F] hover:underline underline-offset-4 decoration-[#2D6A4F]/60 transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] rounded"
          >
            Materials
          </a>
          <a
            href="#marketplace"
            className="hover:text-[#2D6A4F] hover:underline underline-offset-4 decoration-[#2D6A4F]/60 transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] rounded"
          >
            Marketplace
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#2D6A4F] hover:underline underline-offset-4 decoration-[#2D6A4F]/60 transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] rounded"
          >
            How It Works
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-gradient-to-r from-[#2D6A4F] to-[#059669] hover:from-[#1B4332] hover:to-[#047857] rounded-lg shadow-xs transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ List Waste</span>
          </button>
        </div>
      </div>
    </header>
  );
};
