import Watermark from "@/components/Watermark";
import { metaFor } from "@/lib/pageMeta";

// A página é client component; o SEO da rota fica aqui.
export const metadata = metaFor("/archive");

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Watermark text="アーカイブ" />
      {children}
    </>
  );
}
