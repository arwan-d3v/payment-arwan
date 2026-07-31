import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function POSLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['OWNER', 'CASHIER']}>{children}</ProtectedRoute>;
}
