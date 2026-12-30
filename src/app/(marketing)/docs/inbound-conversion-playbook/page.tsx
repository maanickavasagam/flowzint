import { BookOpen, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/marketing/Reveal";
import { AuroraBackground } from "@/components/marketing/AuroraBackground";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "The Inbound Conversion Playbook — Foyer",
  description:
    "A practical framework for turning anonymous website traffic into booked demos.",
};

const CHAPTERS = [
  {
    n: "01",
    title: "Respond in seconds, not hours",
    body: "78% of buyers purchase from the company that responds first. Every hour an inbound lead waits, the odds of ever reaching them drop sharply. The fix isn't more SDRs on standby — it's making the first touch instant and automatic, so a visitor gets a useful answer while their interest is at its peak.",
  },
  {
    n: "02",
    title: "Replace forms with conversations",
    body: "Static forms convert a small fraction of visitors because they ask for everything up front and give nothing back. A conversation flips that: answer the visitor's question first, then ask one thing at a time. Each answer earns the next question, and completion rates climb.",
  },
  {
    n: "03",
    title: "Qualify with consistent criteria",
    body: "Gut-feel qualification means two reps route the same lead differently. Decide your criteria once — team size, budget signal, timeline, use-case fit — and apply them to every conversation the same way. Consistency is what makes your pipeline numbers trustworthy.",
  },
  {
    n: "04",
    title: "Score transparently",
    body: "A lead score no one can explain is a lead score no one trusts. Keep scoring deterministic: fixed points per signal, a visible breakdown, and thresholds your team agreed on. When sales asks \"why is this lead hot?\", the answer should be arithmetic, not vibes.",
  },
  {
    n: "05",
    title: "Book the meeting inside the conversation",
    body: "Every handoff between tools loses buyers. If a qualified visitor has to leave the chat, open a calendar link, and re-enter their details, a chunk of them never arrive. Offer times and confirm the meeting in the same thread where the interest happened.",
  },
  {
    n: "06",
    title: "Route everyone somewhere useful",
    body: "Not every visitor is ready to buy — and that's fine. Hot leads get a meeting now; warm leads get an easy path to one; early-stage visitors get something genuinely helpful and a light follow-up. Nobody hits a dead end, and your CRM captures the full picture either way.",
  },
];

export default function PlaybookPage() {
  return (
    <div className="relative pt-32 pb-24">
      <AuroraBackground />
      <div className="container max-w-3xl">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 text-primary" /> Free resource
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            The Inbound Conversion <span className="gradient-text">Playbook</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            A practical framework for turning anonymous website traffic into
            booked demos — the same one Foyer runs on. Six principles, no fluff.
          </p>
        </Reveal>

        <div className="mt-12 space-y-6">
          {CHAPTERS.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.05}>
              <div className="rounded-2xl border border-border bg-card/40 p-6 md:p-7">
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-2xl font-bold text-primary/60">
                    {c.n}
                  </span>
                  <h2 className="font-display text-xl font-bold">{c.title}</h2>
                </div>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {c.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-14 rounded-3xl border border-primary/30 bg-card/60 p-8 text-center">
            <h3 className="font-display text-2xl font-bold">
              Want this running on your site?
            </h3>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Foyer implements this entire playbook out of the box — instant
              responses, conversational qualification, transparent scoring and
              in-chat booking.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="gradient" size="lg">
                <Link href="/book-demo">
                  Book a demo <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">View pricing</Link>
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
              {["15-min setup", "No credit card", "Works with your stack"].map(
                (t) => (
                  <span key={t} className="flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-teal" /> {t}
                  </span>
                )
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
