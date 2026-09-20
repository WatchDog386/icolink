import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-base leading-6 text-gray-500">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/**
 * Quiet section — hairline divider on white, small medium title.
 * Matches the reference payouts layout.
 */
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
    <section className="border-t border-gray-100 pt-5">
      {title ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-700">{title}</h2>
            {description ? (
              <p className="mt-px text-sm text-gray-500">{description}</p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      {padded ? <div>{children}</div> : children}
    </section>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <p className="text-base font-semibold text-gray-800">{title}</p>
      <p className="mt-1 max-w-sm text-base text-gray-500">{description}</p>
    </div>
  );
}
