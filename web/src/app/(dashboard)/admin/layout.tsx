import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['OWNER', 'INVENTORY']}>{children}</ProtectedRoute>;
}
