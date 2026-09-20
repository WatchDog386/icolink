import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/success")({
  head: () => ({
    meta: [
      { title: "Welcome — PesaFlow" },
      { name: "description", content: "Your PesaFlow account is ready." },
      { property: "og:title", content: "Welcome — PesaFlow" },
      {
        property: "og:description",
        content: "Your PesaFlow account is ready. Continue to your dashboard.",
      },
    ],
  }),
  component: Success,
});

function Success() {
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => navigate({ to: "/dashboard" }), 5000);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(rgb(0 0 0 / 0.06) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <style>{`
        @keyframes pf-check-pop {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pf-check-draw {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
      <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center text-center">
        <span
          className="grid size-28 place-items-center rounded-full bg-emerald-500 shadow-[0_0_48px_rgb(0_184_122/0.35)]"
          style={{ animation: "pf-check-pop 0.5s ease-out both" }}
        >
          <svg viewBox="0 0 52 52" className="size-14" aria-hidden>
            <path
              d="M14 27l8 8 16-16"
              fill="none"
              stroke="white"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={40}
              strokeDashoffset={40}
              style={{ animation: "pf-check-draw 0.45s ease-out 0.4s forwards" }}
            />
          </svg>
        </span>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-gray-900">
          You&apos;re all set!
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-gray-500">
          Your account was created successfully. Taking you to your dashboard&hellip;
        </p>
      </div>
    </div>
  );
}
