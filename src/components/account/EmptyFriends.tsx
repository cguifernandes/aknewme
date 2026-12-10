/**
 * /friends sem amigos (specs/login-duelo/10-amigos.md, "Lista vazia"): cartão grape (o roxo do cartão do perfil), texto
 * branco, sem avatares e sem link de perfil (ainda não existe). Três passos em cartõezinhos grape-deep com o número numa
 * bolinha lime, só com o título (spec visual/11). O cartão "Adicionar amigo" continua ao lado (ou acima, no celular).
 */
export default function EmptyFriends() {
  const steps = ["Adicione pelo usuário", "Peça para te adicionarem", "Bora duelar"];
  return (
    <section aria-labelledby="empty-friends-title" className="rounded-3xl bg-grape p-5 text-white sm:p-6">
      <h2 id="empty-friends-title" className="font-display text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
        Sua turma ainda está vazia
      </h2>
      <ol className="mt-5 grid gap-3 sm:grid-cols-3">
        {steps.map((title, i) => (
          <li key={title} className="rounded-2xl bg-grape-deep p-4">
            <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-lime text-sm font-extrabold text-ink">
              {i + 1}
            </span>
            <p className="mt-2 font-bold">{title}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
