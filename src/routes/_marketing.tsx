import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { SiteHeader } from "@/components/app/marketing/SiteHeader";
import { SiteFooter } from "@/components/app/marketing/SiteFooter";
import { PromoPopup } from "@/components/app/marketing/PromoPopup";
import { MobileSplash } from "@/components/app/MobileSplash";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing")({
  component: MarketingLayout,
});

/**
 * Routes whose PageHero uses the ink variant. The header takes the same
 * background on these so the bar and the hero read as one surface instead of a
 * white strip sitting on navy.
 *
 * Derived from the path rather than from context because the header renders
 * above the page in the tree: a tone the page sets could only reach the header
 * through lifted state, which would flash the wrong colour on first paint.
 * Keep this in sync with the `dark` prop on those heroes.
 */
const INK_HERO_ROUTES = new Set(["/compliance"]);

function MarketingLayout() {
  const { pathname } = useLocation();
  const normalised = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  // Phones get a splash instead of the homepage (MobileSplash.tsx). The whole
  // site chrome is hidden below `md` on "/", so nothing sits behind the
  // splash to scroll or overflow; from `md` up the splash is hidden instead.
  const isHome = normalised === "/";
  const inkHero = INK_HERO_ROUTES.has(normalised);

  // Every page and the footer read at 80% (`type-scaled`, styles.css); the
  // navbar keeps its full size.
  return (
    <>
      {isHome ? <MobileSplash /> : null}
      <div
        id="top"
        className={cn(
          "marketing-type min-h-screen bg-white text-gray-900",
          isHome && "home-palette max-md:hidden",
        )}
      >
        {/* No strip above the header: TopBanner.tsx is kept, unused, in
            case the social links and changelog note come back. */}
        <SiteHeader dark={inkHero} />
        <main className="type-scaled">
          <Outlet />
        </main>
        <div className="type-scaled">
          <SiteFooter />
        </div>
        <PromoPopup />
      </div>
    </>
  );
}
