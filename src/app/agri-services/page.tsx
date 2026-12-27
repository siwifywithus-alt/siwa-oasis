import AgriServicesPortalClient from '@/components/agri-services/AgriServicesPortalClient';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function AgriServicesPage() {
  return (
    <div>
      <div style={{
        background: '#0f172a',
        color: '#f8fafc',
        padding: '0.55rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '0.82rem',
        borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
      }}>
        <Link href="/" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 700 }}>
          ← Back to Marketplace
        </Link>
        <span style={{ opacity: 0.85 }}>Agri Services Reusable Template</span>
      </div>
      <AgriServicesPortalClient />
    </div>
  );
}
