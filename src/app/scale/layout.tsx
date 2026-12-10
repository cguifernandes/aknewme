import Watermark from "@/components/Watermark";
import { SCALE_PATH } from "@/lib/scale";
import { metaFor } from "@/lib/pageMeta";

// Modo Tamanho (specs/tamanho/), PROTÓTIPO LOCAL: fora do sitemap e sem indexar até o dono aprovar o modo.
export const metadata = {
  ...metaFor(SCALE_PATH),
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Watermark text="大きさ" />
      {children}
    </>
  );
}
