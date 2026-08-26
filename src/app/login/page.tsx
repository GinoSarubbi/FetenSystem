import { Icon } from "@/components/Icon";

const ERROR_MESSAGES: Record<string, string> = {
  not_allowed: "Esa cuenta de Google no tiene acceso a esta app.",
  missing_code: "No se recibió el código de Google — probá de nuevo.",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const error = searchParams.error;
  const message = error ? ERROR_MESSAGES[error] || error : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-6">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-8 text-center shadow-card">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
          <Icon name="edit_note" className="text-2xl" />
        </span>
        <h1 className="mb-1 text-lg font-semibold text-ink">Mesa de copys</h1>
        <p className="mb-6 text-sm text-ink/60">Iniciá sesión para continuar.</p>

        {message && (
          <p className="mb-4 rounded-lg bg-[#D97706]/10 px-3 py-2 text-sm text-[#95530A]">
            {message}
          </p>
        )}

        <a
          href="/api/auth/login"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
        >
          <Icon name="login" className="text-lg" />
          Continuar con Google
        </a>
      </div>
    </main>
  );
}
