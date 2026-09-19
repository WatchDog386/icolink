import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#011b33]">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-[#5b6b82]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function SectionCard({
  title,
  description,
  actions,
  children,
  padded = true,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  padded?: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#e3e9f1] bg-white shadow-[0_1px_2px_rgb(1_27_51/0.05)]">
      {title ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef2f7] px-5 py-4">
          <div>
            <h2 className="text-[14.5px] font-bold text-[#011b33]">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-[12.5px] text-[#8a9bb0]">{description}</p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#dbe2ec] bg-[#f8fafc] px-6 py-14 text-center">
      <p className="text-sm font-bold text-[#011b33]">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] text-[#5b6b82]">{description}</p>
    </div>
  );
}
