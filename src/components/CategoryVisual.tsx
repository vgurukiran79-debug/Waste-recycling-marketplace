import React, { useState } from 'react';
import { FileText, Package, Cpu, Wrench } from 'lucide-react';
import paperImg from '../assets/images/material_paper_cardboard_1795715997520.jpg';
import plasticImg from '../assets/images/material_plastic_bottles_1795715997326.jpg';
import metalImg from '../assets/images/material_metal_aluminium_1795715998523.jpg';
import ewasteImg from '../assets/images/material_electronic_waste_1795715998551.jpg';

interface CategoryVisualProps {
  category: 'paper' | 'plastic' | 'metal' | 'ewaste';
  alt?: string;
  className?: string;
}

export const CATEGORY_META = {
  paper: {
    name: 'Paper & Cardboard',
    shortName: 'Paper & Card',
    colorText: 'text-amber-800',
    colorBg: 'bg-amber-50',
    colorBorder: 'border-amber-200',
    activeTabClass: 'bg-amber-600 text-white shadow-xs',
    accent: '#D97706',
    image: paperImg,
    alt: 'Neatly stacked dry corrugated cardboard boxes and tied kraft paper bundles on a wooden pallet',
    icon: FileText,
    fallbackGradient: 'from-amber-100 via-orange-50 to-amber-50',
  },
  plastic: {
    name: 'Plastic',
    shortName: 'Plastic',
    colorText: 'text-emerald-800',
    colorBg: 'bg-emerald-50',
    colorBorder: 'border-emerald-200',
    activeTabClass: 'bg-emerald-600 text-white shadow-xs',
    accent: '#059669',
    image: plasticImg,
    alt: 'Sorted clear PET bottles and colourful rinsed HDPE plastic containers in a green recycling crate',
    icon: Package,
    fallbackGradient: 'from-emerald-100 via-green-50 to-teal-50',
  },
  metal: {
    name: 'Metal & Aluminium',
    shortName: 'Metal & Alum',
    colorText: 'text-sky-800',
    colorBg: 'bg-sky-50',
    colorBorder: 'border-sky-200',
    activeTabClass: 'bg-sky-600 text-white shadow-xs',
    accent: '#0284C7',
    image: metalImg,
    alt: 'Sorted aluminium beverage cans and stripped copper wire coils inside a steel recycling bin',
    icon: Wrench,
    fallbackGradient: 'from-sky-100 via-blue-50 to-cyan-50',
  },
  ewaste: {
    name: 'Electronic Waste',
    shortName: 'E-Waste',
    colorText: 'text-indigo-800',
    colorBg: 'bg-indigo-50',
    colorBorder: 'border-indigo-200',
    activeTabClass: 'bg-indigo-600 text-white shadow-xs',
    accent: '#4F46E5',
    image: ewasteImg,
    alt: 'Disassembled computer circuit boards, RAM modules, and copper heatsinks on a recycling workbench',
    icon: Cpu,
    fallbackGradient: 'from-indigo-100 via-violet-50 to-teal-50',
  },
};

export const CategoryVisual: React.FC<CategoryVisualProps> = ({
  category,
  alt,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const meta = CATEGORY_META[category];
  const Icon = meta.icon;

  return (
    <div className={`relative overflow-hidden bg-stone-100 select-none ${className}`}>
      {!hasError ? (
        <img
          src={meta.image}
          alt={alt || meta.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${meta.fallbackGradient} flex flex-col items-center justify-center gap-2 p-4 text-center`}
        >
          <div className={`w-10 h-10 rounded-xl ${meta.colorBg} ${meta.colorText} flex items-center justify-center border ${meta.colorBorder}`}>
            <Icon className="w-5 h-5" />
          </div>
          <span className={`text-xs font-semibold ${meta.colorText}`}>{meta.name}</span>
        </div>
      )}
    </div>
  );
};
