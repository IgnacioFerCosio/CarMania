import { PLANILLAS_MECANICO } from '@/lib/guias/planillas';
import { PaginaPlanillas, metadataPlanillas } from '@/components/guias/PaginaPlanillas';

export const metadata = metadataPlanillas(PLANILLAS_MECANICO);

export default function Page() {
  return <PaginaPlanillas guia={PLANILLAS_MECANICO} />;
}
