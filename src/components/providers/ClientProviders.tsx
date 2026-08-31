'use client';

import React from 'react';
import { SocketProvider } from '@/lib/socketContext';

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return <SocketProvider>{children}</SocketProvider>;
}

export default ClientProviders;
