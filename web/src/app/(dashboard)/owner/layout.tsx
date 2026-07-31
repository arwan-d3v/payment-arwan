import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['OWNER']}>{children}</ProtectedRoute>;
}
