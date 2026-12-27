'use client';

import dynamic from 'next/dynamic';
import './styles.css';
import type { AgriServicesPortalProps } from './PublicPortal';

const PublicPortal = dynamic(() => import('./PublicPortal'), { ssr: false });

export default function AgriServicesPortalClient(props: AgriServicesPortalProps) {
  return <PublicPortal {...props} />;
}
