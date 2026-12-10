import Watermark from "@/components/Watermark";
import { metaFor } from "@/lib/pageMeta";

// A página é client component; o SEO da rota fica aqui.
export const metadata = metaFor("/opening");

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Watermark text="主題歌" />
      {children}
    </>
  );
}
