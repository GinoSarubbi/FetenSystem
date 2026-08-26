"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";
import { BRANDS } from "@/config/brands";
import { useSession } from "@/hooks/useSession";

type SidebarProps = {
  brandId: string;
  onBrandChange: (brandId: string) => void;
};

const NAV_LINKS = [
  { href: "/", label: "Mesa de copys", icon: "edit_note" },
  { href: "/calendario", label: "Calendario", icon: "event" },
];

/**
 * Navegación lateral: secciones de la app arriba, marcas de BRANDS abajo.
 * Reemplaza al toggle horizontal (BrandSwitcher): acá siempre se listan
 * todas las marcas, incluso si hay una sola — a diferencia del toggle, no
 * tiene sentido ocultarla porque es la navegación principal del dashboard.
 */
export function Sidebar({ brandId, onBrandChange }: SidebarProps) {
  const pathname = usePathname();
  const { email, logout } = useSession();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-ink/10 bg-surface px-4 py-6">
      <div className="mb-6 flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
          <Icon name="edit_note" className="text-xl" />
        </span>
        <span className="text-base font-semibold text-ink">Mesa de copys</span>
      </div>

      <nav className="mb-6 flex flex-col gap-1">
        {NAV_LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-primary-light/50 text-primary"
                  : "text-ink/70 hover:bg-primary-light/30"
              }`}
            >
              <Icon name={link.icon} className="text-lg" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <p className="mb-2 px-2 text-xs font-medium uppercase tracking-wide text-ink/40">
        Marcas
      </p>
      <nav className="flex flex-col gap-1">
        {BRANDS.map((brand) => {
          const active = brand.id === brandId;
          return (
            <button
              key={brand.id}
              type="button"
              onClick={() => onBrandChange(brand.id)}
              aria-pressed={active}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                active
                  ? "bg-primary text-white shadow-card"
                  : "text-ink/70 hover:bg-primary-light/40"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  active ? "bg-white/20 text-white" : "bg-primary-light text-primary"
                }`}
              >
                {brand.label.slice(0, 2).toUpperCase()}
              </span>
              <span className="truncate">{brand.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2 border-t border-ink/10 pt-4">
        {email && <p className="truncate px-2 text-xs text-ink/50">{email}</p>}
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink/60 transition hover:bg-ink/5"
        >
          <Icon name="logout" className="text-lg" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
