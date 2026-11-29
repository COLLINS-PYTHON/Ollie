import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { resolveAppEntry } from "@/lib/app-entry";
import { Button } from "@/components/ui/button";
import ollie from "@/assets/whale-curious.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ollie | Safe AI learning for kids" },
      { name: "description", content: "Ollie is a safe AI learning app for kids aged 4 to 12." },
      { property: "og:title", content: "Ollie | Safe AI learning for kids" },
      { property: "og:description", content: "Ollie is a safe AI learning app for kids aged 4 to 12." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://start-forge-engine.lovable.app/" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://start-forge-engine.lovable.app/" }],
  }),
  component: AppEntry,
});

function AppEntry() {
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    void resolveAppEntry().then((to) => { if (active) void navigate({ to, replace: true }); }).catch(() => {
      if (active) void navigate({ to: "/login", replace: true });
    });
    return () => { active = false; };
  }, [navigate]);
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-background px-6 py-10">
      <div className="w-full max-w-md text-center">
        <img src={ollie} alt="Ollie, the whale learning mascot" width={160} height={160} className="mx-auto size-40 object-contain" />
        <h1 className="mt-6 text-balance text-[2rem] font-bold leading-[1.1] tracking-tight text-foreground">Screen time you can <span className="text-primary">actually feel good about.</span></h1>
        <p className="mt-4 text-body text-muted-foreground">A safe AI learning assistant for kids aged 4 to 12. Age-appropriate answers, daily lessons and parent controls.</p>
        <ul aria-label="Ollie promises" className="mt-5 flex flex-wrap justify-center gap-2">
          {["Ages 4–12", "No ads", "Parent monitored", "Never trains on kids' data"].map((t) => (
            <li key={t} className="rounded-pill border border-surface-2 bg-card px-3 py-1 text-label font-semibold text-foreground">{t}</li>
          ))}
        </ul>
        <Button asChild className="mt-8 h-12 w-full active:scale-[0.97]"><Link to="/onboarding/fact">Meet Ollie</Link></Button>
        <nav aria-label="Family information" className="mt-3 flex flex-wrap justify-center gap-1">
          <Button asChild variant="link"><Link to="/login">Parent sign in</Link></Button>
          <Button asChild variant="link"><Link to="/privacy">Privacy</Link></Button>
          <Button asChild variant="link"><Link to="/terms">Terms</Link></Button>
        </nav>
        <p role="status" className="mt-4 text-support text-muted-foreground">Opening your Ollie experience…</p>
      </div>
    </main>
  );
}
