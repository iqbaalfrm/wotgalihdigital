import React from 'react';
import Link from 'next/link';
import type { LinkProps } from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import type { ButtonSize, ButtonVariant } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface ButtonLinkProps extends LinkProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  target?: string;
  rel?: string;
}

/**
 * Tautan yang tampil seperti tombol tanpa menyarangkan <button> di dalam <a>.
 */
export const ButtonLink: React.FC<ButtonLinkProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  ...props
}) => {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  );
};
