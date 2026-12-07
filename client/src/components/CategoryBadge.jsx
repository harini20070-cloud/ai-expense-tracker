import React from 'react';
import { CATEGORY_CONFIG } from '../utils/categories';
import {
  Utensils,
  Plane,
  ShoppingBag,
  Receipt,
  GraduationCap,
  Film,
  HeartPulse,
  Tag
} from 'lucide-react';

const iconMap = {
  Utensils,
  Plane,
  ShoppingBag,
  Receipt,
  GraduationCap,
  Film,
  HeartPulse,
  Tag
};

export default function CategoryBadge({ category, size = 'md', showIcon = true }) {
  const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.Other;
  const IconComponent = iconMap[config.iconName] || Tag;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3 py-1.5 gap-2 font-medium'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${config.text} ${config.border} ${sizeClasses[size] || sizeClasses.md}`}
    >
      {showIcon && <IconComponent className={iconSizes[size] || iconSizes.md} />}
      <span>{category}</span>
    </span>
  );
}
