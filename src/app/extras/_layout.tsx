// Extras is test-site only: production shows "Page not found", the test site asks for the admin PIN.
import { Slot } from 'expo-router';
import { AdminGate } from '@/components/AdminGate';
import { SHOW_EXTRAS } from '@/lib/flags';
import NotFound from '../+not-found';

export default function ExtrasLayout() {
  if (!SHOW_EXTRAS) return <NotFound />;
  return <AdminGate><Slot /></AdminGate>;
}
