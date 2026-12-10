import Watermark from "@/components/Watermark";
import { metaFor } from "@/lib/pageMeta";

// Convite do duelo ("te desafio"): a página é client component (lê o desafio da URL); o SEO da rota fica aqui.
export const metadata = {
  ...metaFor("/duel"),
  robots: { index: false }, // cada link é de um desafio só: nada para indexar
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Watermark text="決闘" />
      {children}
    </>
  );
}
