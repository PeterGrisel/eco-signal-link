import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Building2, CalendarDays, Check, Clock3 } from "lucide-react";
import { azProposal } from "@/content/azProposal";

function Heading({ index, eyebrow, title, accent }: { index: string; eyebrow: string; title: string; accent: string }) {
  return <div className="mb-10 border-t-2 border-primary pt-5 md:mb-14">
    <p className="mb-5 font-mono text-xs text-primary">{index} · {eyebrow}</p>
    <h2 className="max-w-4xl font-display text-3xl font-bold leading-tight md:text-5xl">{title}<br /><span className="text-primary">{accent}</span></h2>
  </div>;
}

function Reveal({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  return <motion.div initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.5 }}>{children}</motion.div>;
}

export function AzWorkingDay() {
  return <section className="az-brand border-y border-border bg-card py-16 md:py-24" aria-labelledby="az-day-title">
    <div className="container mx-auto px-4 md:px-6">
      <Reveal><Heading index="06" eyebrow="Een werkdag van het brein" title="Het seizoen draait door." accent="Uw commerciële brein ook." /></Reveal>
      <h3 id="az-day-title" className="sr-only">Een illustratieve werkdag</h3>
      <ol className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
        {azProposal.daily.map((item) => <li key={item.time} className="relative border-t border-border py-7">
          <div className="mb-5 flex items-center justify-between gap-3"><time className="font-mono text-2xl text-primary">{item.time}</time><span className="font-mono text-xs text-muted-foreground">{item.label}</span></div>
          <h4 className="mb-2 font-display text-xl font-semibold">{item.title}</h4>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        </li>)}
      </ol>
      <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground"><Clock3 className="h-4 w-4 shrink-0" />Voorbeeldwerkdag. Tijden en aantallen zijn illustratief, geen resultaatbelofte.</p>
    </div>
  </section>;
}

export function AzRelationshipView() {
  return <section className="az-brand py-16 md:py-24">
    <div className="container mx-auto px-4 md:px-6">
      <Reveal><Heading index="07" eyebrow="Daarna: de sprong naar 360" title="Niet alleen een signaal." accent="Het hele verhaal van uw partner." /></Reveal>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <p className="mb-6 max-w-lg text-lg leading-relaxed text-muted-foreground">Relatie, wedstrijdbezoek, events en signalen komen samen in één beeld. Uw accountmanager ziet wat er speelt, vóór het gesprek.</p>
          <p className="mb-8 text-sm leading-relaxed text-muted-foreground">Datahub vormt het gedeelde geheugen. Bestaande systemen blijven onderdeel van uw werkwijze.</p>
          <div className="border-t border-border pt-6">
            <p className="mb-4 font-mono text-xs text-primary">Referentie: Excelsior met Datahub</p>
            <dl className="space-y-5">{azProposal.dataMetrics.map((metric) => <div key={metric.value} className="flex items-baseline gap-5"><dt className="order-2 text-sm text-muted-foreground">{metric.label}</dt><dd className="w-24 shrink-0 font-mono text-3xl font-medium">{metric.value}</dd></div>)}</dl>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Casewaarden uit de aangeleverde brochure, geen garantie voor AZ.</p>
          </div>
        </div>
        <Reveal><article className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="border-b border-border p-6 md:p-8">
            <p className="mb-5 font-mono text-xs text-muted-foreground">Voorbeeld · verzonnen partner</p>
            <div className="flex items-center gap-4"><Building2 className="h-8 w-8 shrink-0 text-primary" /><div><h3 className="font-display text-xl font-semibold md:text-2xl">Bouwbedrijf uit de regio</h3><p className="mt-1 text-sm text-muted-foreground">AZ Business · relatieoverzicht</p></div></div>
          </div>
          <dl className="px-6 md:px-8">{azProposal.relationship.map((item) => <div key={item.label} className="grid gap-2 border-b border-border py-5 sm:grid-cols-[5rem_1fr]"><dt className="font-mono text-xs text-muted-foreground">{item.label}</dt><dd className="text-sm">{item.value}</dd></div>)}</dl>
          <div className="m-6 border-l-2 border-primary pl-4 md:m-8"><p className="mb-2 flex items-center gap-2 font-mono text-xs text-primary"><ArrowRight className="h-4 w-4" />Volgende stap</p><p className="text-base font-medium">Bespreek of een skybox past bij deze partner.</p></div>
        </article></Reveal>
      </div>
      <div className="mt-16 grid gap-8 border-t border-border pt-8 md:grid-cols-3">
        {[
          { title: "Regie", description: "Eén aanspreekpunt bewaakt de doelen, keuzes en voortgang." },
          { title: "Datafundament", description: "Gedeelde definities maken rapportages en signalen bruikbaar voor iedereen." },
          { title: "Bouwen en beheren", description: "Wij richten het systeem in en houden het werkend." },
        ].map((item, i) => <div key={item.title}><p className="mb-3 font-mono text-xs text-primary">0{i + 1} · Het team</p><h3 className="mb-2 font-display text-xl font-semibold">{item.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p></div>)}
      </div>
    </div>
  </section>;
}

export function AzPilotPlan() {
  const totalHours = azProposal.phases.reduce((sum, phase) => sum + phase.hours, 0);
  return <section className="az-brand border-y border-border bg-card py-16 md:py-24">
    <div className="container mx-auto px-4 md:px-6">
      <Reveal><Heading index="08" eyebrow={`De basis · ${azProposal.pilotDays} dagen`} title="Van aftrap naar een werkend systeem." accent="Week voor week." /></Reveal>
      <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">We beginnen met één spoor. Daarna bouwen we door op wat werkt.</p>
      <div className="grid gap-10 lg:grid-cols-3">
        {azProposal.phases.map((phase, index) => <Reveal key={phase.month}><div className="border-t-2 border-primary pt-5">
          <p className="mb-3 flex items-center justify-between font-mono text-xs text-muted-foreground"><span>{phase.month}</span><span>± {phase.hours} uur</span></p>
          <h3 className="mb-7 flex items-center gap-3 font-display text-2xl font-bold"><span className="text-primary">0{index + 1}</span>{phase.title}</h3>
          <ol>{phase.weeks.map((week) => <li key={week.week} className="grid min-h-20 grid-cols-[4rem_1fr] items-start gap-3 border-t border-border py-4"><span className="font-mono text-xs text-primary">{week.week}</span><span className="text-sm leading-relaxed">{week.task}</span></li>)}</ol>
          <p className="mt-5 flex items-start gap-2 text-sm leading-relaxed"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{phase.outcome}</p>
        </div></Reveal>)}
      </div>
      <div className="mt-12 flex flex-col justify-between gap-4 border-t border-border pt-6 md:flex-row">
        <p className="flex items-center gap-2 text-sm"><CalendarDays className="h-4 w-4 text-primary" />Activatiegolven van {azProposal.activationDays.min} tot {azProposal.activationDays.max} dagen.</p>
        <p className="text-xs text-muted-foreground">Indicatieve planning · ± {totalHours} uur inrichting, geen prijsopgave.</p>
      </div>
    </div>
  </section>;
}