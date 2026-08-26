import { Icon } from "@/components/Icon";
import { getBrand } from "@/config/brands";

type HeaderProps = {
  loading: boolean;
  pendientes: number;
  brandId: string;
};

export function Header({ loading, pendientes, brandId }: HeaderProps) {
  const brand = getBrand(brandId);
  return (
    <header className="bg-primary px-6 py-7 text-white md:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/70">
            {brand.label}
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold md:text-3xl">
            <Icon name="edit_note" className="text-3xl" />
            Mesa de copys
          </h1>
        </div>
        <div className="rounded-full bg-white/15 px-4 py-1.5 text-sm">
          {loading ? "Cargando..." : `${pendientes} pendiente${pendientes === 1 ? "" : "s"}`}
        </div>
      </div>
    </header>
  );
}
