'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function PrintButton() {
  return (
    <Button
      type="button"
      variant="primary"
      size="md"
      leftIcon={<Printer className="h-4 w-4" />}
      onClick={() => window.print()}
      className="no-print"
    >
      Cetak / Simpan PDF
    </Button>
  );
}
