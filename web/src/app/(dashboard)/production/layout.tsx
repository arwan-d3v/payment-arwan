import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function ProductionLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['OWNER']}>{children}</ProtectedRoute>;
}
