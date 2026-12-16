import React from 'react';
import type { LucideIcon, LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
  xl: 'h-8 w-8',
} as const;

export type IconSize = keyof typeof sizeMap;

export interface IconProps extends Omit<LucideProps, 'size'> {
  icon: LucideIcon;
  size?: IconSize;
}

/**
 * Wrapper ikon Lucide agar ukuran, stroke, dan aksesibilitas konsisten.
 * Ikon dekoratif otomatis diberi aria-hidden; beri aria-label untuk ikon bermakna.
 */
export const Icon = React.forwardRef<SVGSVGElement, IconProps>(function Icon(
  { icon: IconComponent, size = 'md', className, strokeWidth = 1.5, ...props },
  ref
) {
  const ariaLabel = props['aria-label'];

  return (
    <IconComponent
      ref={ref}
      className={cn(sizeMap[size], 'shrink-0', className)}
      strokeWidth={strokeWidth}
      aria-hidden={ariaLabel ? undefined : true}
      focusable="false"
      {...props}
    />
  );
});
