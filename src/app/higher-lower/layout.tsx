import Watermark from "@/components/Watermark";
import { HL_PATH } from "@/lib/higherLower";
import { metaFor } from "@/lib/pageMeta";

// A página é client component; o SEO da rota fica aqui.
export const metadata = metaFor(HL_PATH);

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Watermark text="比較" />
      {children}
    </>
  );
}
