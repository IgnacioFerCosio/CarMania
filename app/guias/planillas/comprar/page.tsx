import { PLANILLAS_COMPRAR } from '@/lib/guias/planillas';
import { PaginaPlanillas, metadataPlanillas } from '@/components/guias/PaginaPlanillas';

export const metadata = metadataPlanillas(PLANILLAS_COMPRAR);

export default function Page() {
  return <PaginaPlanillas guia={PLANILLAS_COMPRAR} />;
}
