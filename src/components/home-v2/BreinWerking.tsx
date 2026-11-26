import { useState } from "react";
import { Reveal } from "@/components/v2/Reveal";

/**
 * De werking van het brein als systeemkaart: van bron tot warm gesprek.
 * Gebaseerd op een echte klantinrichting, geanonimiseerd en zonder toolnamen.
 */
type Knoop = { t: string; d: string; ritme: string; waarom: string };
const KOLOMMEN: { naam: string; knopen: Knoop[] }[] = [
  {
    naam: "Bronnen",
    knopen: [
      { t: "Bedrijvenzoeker", d: "Zoekt elke week bedrijven per ideaal klantprofiel.", ritme: "Wekelijks", waarom: "Een gevulde trechter zonder handwerk." },
      { t: "Koopsignalen", d: "Vacatures en nieuws die op een koopmoment wijzen.", ritme: "Werkdagen", waarom: "Wie nu werft, heeft nu een probleem. Dat is het beste moment." },
      { t: "CRM-relaties", d: "Klanten en lopende deals uit uw CRM.", ritme: "Dagelijks", waarom: "Klanten krijgen nooit een koude mail." },
      { t: "Verrijking", d: "Omzet, techniek en extra signalen per bedrijf.", ritme: "Op afroep", waarom: "Betere data maakt score en bericht scherper." },
    ],
  },
  {
    naam: "Data",
    knopen: [
      { t: "Centrale database", d: "Alle bedrijven, contacten, scores en statussen op één plek.", ritme: "Altijd", waarom: "Eén bron van waarheid. Niemand wordt dubbel benaderd." },
      { t: "Beslissers zoeken", d: "Vindt per bedrijf de juiste rollen.", ritme: "Elk uur", waarom: "Pas betalen voor contactdata als iemand echt instroomt." },
    ],
  },
  {
    naam: "Beslissen",
    knopen: [
      { t: "Router", d: "Kiest per bedrijf het label, de laag en de twee beste contacten.", ritme: "Elk uur", waarom: "Niemand wordt te vroeg of dubbel benaderd." },
      { t: "Prioriteit en sporen", d: "Bepaalt volgorde, afzender en boodschap per spoor.", ritme: "Per batch", waarom: "De juiste afzender met het juiste verhaal." },
    ],
  },
  {
    naam: "Labels",
    knopen: [
      { t: "Label A", d: "Eigen propositie, eigen doelgroep.", ritme: "Doorlopend", waarom: "Eén machine bedient meerdere merken tegelijk." },
      { t: "Label B", d: "Eigen reeksen en afzenders.", ritme: "Doorlopend", waarom: "Elk merk houdt zijn eigen stem." },
      { t: "Label C", d: "Eigen ICP en signalen.", ritme: "Doorlopend", waarom: "Geen overlap tussen merken." },
    ],
  },
  {
    naam: "Kanalen",
    knopen: [
      { t: "Mail-instroom", d: "Zet elke werkdag nieuwe beslissers in de mailreeks. Rustige oploop.", ritme: "Werkdagen", waarom: "Beschermt de inboxen en houdt kwaliteit hoog." },
      { t: "Mail-engine", d: "Persoonlijke reeksen per label en spoor, vanaf aparte inboxen.", ritme: "Ma–vr", waarom: "Uw hoofddomein blijft veilig." },
      { t: "Inbox-opwarming", d: "Houdt de reputatie van elke inbox gezond.", ritme: "Doorlopend", waarom: "Anders landt alles in spam." },
      { t: "LinkedIn", d: "Connectieverzoek en opvolging vanaf echte profielen.", ritme: "Ma–vr", waarom: "Mail plus LinkedIn verdubbelt de kans op reactie." },
    ],
  },
  {
    naam: "Resultaat",
    knopen: [
      { t: "Uitstap bij reactie", d: "Stopt alle reeksen zodra iemand reageert of klikt.", ritme: "Direct", waarom: "Wie reageert, krijgt aandacht van een mens." },
      { t: "Terugkoppeling", d: "Reacties en meetings worden warme signalen.", ritme: "Direct", waarom: "Warme bedrijven gaan direct omhoog." },
      { t: "Warme leads", d: "Per label een lijst van wie reageerde.", ritme: "Direct", waarom: "Eén overzicht als basis voor opvolging." },
      { t: "Beltaak in CRM", d: "Warm contact wordt een beltaak bij de juiste verkoper.", ritme: "Gepland", waarom: "Opvolging hoort bij de verkoper, in uw CRM." },
    ],
  },
];

export function BreinWerking() {
  const [actief, setActief] = useState<[number, number]>([1, 0]);
  const k = KOLOMMEN[actief[0]].knopen[actief[1]];

  return (
    <div className="mt-[18px] rounded-brand border border-brand-line bg-brand-paper p-6 sm:p-8">
      <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent-ink">
        Zo werkt het · van bron tot gesprek
      </p>
      <h3 className="mb-6 max-w-[40ch] font-display text-2xl font-bold leading-snug tracking-[-0.015em]">
        Elk onderdeel draait mee. Klik op een stap.
      </h3>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {KOLOMMEN.map((kol, ci) => (
          <Reveal key={kol.naam} index={ci} className="flex flex-col gap-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-ink-2">
              {String(ci + 1).padStart(2, "0")} · {kol.naam}
            </p>
            {kol.knopen.map((kn, ki) => {
              const aan = actief[0] === ci && actief[1] === ki;
              return (
                <button
                  key={kn.t}
                  type="button"
                  onClick={() => setActief([ci, ki])}
                  aria-pressed={aan}
                  className={`flex items-center gap-2 rounded-brand border px-3 py-2.5 text-left text-[13px] font-semibold transition-colors ${
                    aan ? "border-brand-accent bg-brand-accent/10" : "border-brand-line hover:border-brand-accent/60"
                  }`}
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-accent" />
                  </span>
                  {kn.t}
                </button>
              );
            })}
          </Reveal>
        ))}
      </div>

      <div className="mt-6 grid gap-4 rounded-brand border border-brand-accent p-5 sm:grid-cols-[1fr_1fr_auto]" aria-live="polite">
        <div>
          <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent-ink">Wat</p>
          <p className="font-display text-lg font-bold">{k.t}</p>
          <p className="text-[13.5px] text-brand-ink-2">{k.d}</p>
        </div>
        <div>
          <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent-ink">Waarom</p>
          <p className="text-[13.5px] text-brand-ink-2">{k.waarom}</p>
        </div>
        <div>
          <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent-ink">Ritme</p>
          <p className="text-[13.5px] font-semibold">{k.ritme}</p>
        </div>
      </div>
    </div>
  );
}
