/** AZ-only proposal content, sourced from Peter's November 2026 brochure. */
export const azProposal = {
  activationDays: { min: 60, max: 90 },
  pilotDays: 90,
  daily: [
    { time: "07:00", label: "Scouting", title: "De markt wordt wakker.", description: "Vijftien nieuwe bedrijven in Noord-Holland komen in beeld." },
    { time: "08:30", label: "Signaal", title: "Een nieuwe vestiging.", description: "Een passend bedrijf groeit. De status verandert naar Target." },
    { time: "10:00", label: "Activatie", title: "Een uitnodiging op maat.", description: "Een beslisser ontvangt een uitnodiging voor een thuiswedstrijd." },
    { time: "11:45", label: "Intentie", title: "Interesse in hospitality.", description: "De directeur bekijkt hospitality. Het bedrijf krijgt status Priority." },
    { time: "12:00", label: "Sales", title: "Uw accountmanager neemt over.", description: "Met de aanleiding, contactgegevens en context bij elkaar." },
    { time: "16:00", label: "Warm houden", title: "Het gesprek blijft lopen.", description: "Eventgasten krijgen een passend vervolg. Uw team houdt overzicht." },
  ],
  relationship: [
    { label: "Relatie", value: "Business Seat sinds 2022, twee seats" },
    { label: "Gebruik", value: "11 van de 14 thuiswedstrijden aanwezig" },
    { label: "Events", value: "Drie events bezocht, zaal gehuurd in mei" },
    { label: "Signaal", value: "Bekeek deze week de hospitalitypagina" },
  ],
  dataMetrics: [
    { value: "60%", label: "Minder tijd aan data afstemmen" },
    { value: "3 → 1", label: "Eén gedeeld beeld van de relatie" },
    { value: "100%", label: "Sponsorrapportage met dezelfde definities" },
  ],
  phases: [
    { month: "Maand 1", title: "Fundament", hours: 70, outcome: "De markt, het partnerprofiel en de boodschap staan.", weeks: [
      { week: "Week 1", task: "Kick-off en domeinen inrichten" },
      { week: "Week 2", task: "Partnerlijst uitsluiten en partnerprofiel bepalen" },
      { week: "Week 3", task: "Marktkaart maken en het brein vullen" },
      { week: "Week 4", task: "Campagnecontent en signalen klaarzetten" },
    ] },
    { month: "Maand 2", title: "Engine", hours: 55, outcome: "De eerste golf draait. Uw team ontvangt de juiste context.", weeks: [
      { week: "Week 5", task: "Eerste golf starten, score en overdracht instellen" },
      { week: "Week 6", task: "Eerste golf live, tweede spoor toevoegen" },
      { week: "Week 7", task: "Reacties analyseren en opvolging aanscherpen" },
      { week: "Week 8", task: "Wekelijks meten, leren en bijsturen" },
    ] },
    { month: "Maand 3", title: "Schalen", hours: 35, outcome: "De basis staat. Daarna bouwen we door naar het relatiebeeld.", weeks: [
      { week: "Week 9", task: "Werkwijze vastleggen en overdracht voorbereiden" },
      { week: "Week 10", task: "Basis overdragen en relatiebeeld voorbereiden" },
      { week: "Week 11", task: "Data verbinden voor het 360-gradenbeeld" },
      { week: "Week 12", task: "Resultaten evalueren en volgende golf bepalen" },
    ] },
  ],
} as const;