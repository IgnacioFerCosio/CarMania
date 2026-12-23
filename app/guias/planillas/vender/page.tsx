import { PLANILLAS_VENDER } from '@/lib/guias/planillas';
import { PaginaPlanillas, metadataPlanillas } from '@/components/guias/PaginaPlanillas';

export const metadata = metadataPlanillas(PLANILLAS_VENDER);

export default function Page() {
  return <PaginaPlanillas guia={PLANILLAS_VENDER} />;
}
