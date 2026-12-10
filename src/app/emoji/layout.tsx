import Watermark from "@/components/Watermark";
import { metaFor } from "@/lib/pageMeta";

// A página é client component; o SEO da rota fica aqui.
export const metadata = metaFor("/emoji");

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Watermark text="絵文字" />
      {children}
    </>
  );
}
