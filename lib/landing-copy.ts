import type { Lang } from "./types";

const en = {
  nav: { how: "How it works", checks: "What we check", sample: "Sample report", cta: "Check my company", sampleShort: "Sample" },
  labels: { scroll: "Scroll", why: "Why CLRRD", globe: "Coverage", industries: "Industries", routes: "Example routes", sources: "Sources", pipeline: "Under the hood", steps: "How it works" },
  hero: {
    l1: "Cross-border legal",
    l2: "clearance.",
    l3: "One check.",
    sub: "Enter your website. Get the laws, website fixes, latest news and an action plan for any country, in about a minute.",
    placeholder: "yourcompany.lt",
    cta: "Check my company",
    invalid: "Please enter a valid website address, e.g. yourcompany.lt",
    micro: "No sign-up · Free · Any country",
  },
  reveal: { pre: "Use CLRRD to", words: ["Scan", "Map", "Watch", "Plan"] },
  showcase: [
    {
      word: "Scan",
      h: "Scan your website against local rules",
      p: "We read your homepage, privacy policy, terms, cookie policy and imprint, detect trackers and consent tools, and flag what breaks the rules in your destination.",
      cta: "Scan my site",
    },
    {
      word: "Map",
      h: "Map every law that applies to your move",
      p: "Company setup, tax and VAT, privacy, consumer law, licences and employment, rated red, amber or green for your business with live sources.",
      cta: "See a law map",
    },
    {
      word: "Watch",
      h: "Catch the news before it catches you",
      p: "Live web search pulls the last 12 months of regulatory changes, enforcement and market news for your destination and your industry.",
      cta: "See news alerts",
    },
    {
      word: "Plan",
      h: "Plan your launch step by step",
      p: "A prioritised action plan (what to register, where and when) plus a clearance score and a PDF to share with your lawyer.",
      cta: "See an action plan",
    },
  ],
  why: {
    title: "Going abroad that costs less to figure out",
    sub: "No lawyer hours just to scope the problem. One check covers the law, your website and the news, in your language.",
    items: [
      ["Any country, not a shortlist", "Pick from 190+ countries, or let the AI suggest the best fit for your business."],
      ["Pre-filled from your website", "Our AI reads your site and answers most of the questions for you. You just confirm."],
      ["Live sources, not stale templates", "Law research and news run on live web search, preferring official registries and regulators."],
      ["Your website, checked line by line", "Trackers without consent, a missing imprint, no withdrawal form: found with evidence and a fix."],
      ["A plan you can act on today", "Ordered steps with timeframes and priorities, from registrations to translations."],
      ["English and Lithuanian", "Use CLRRD and get your report in either language."],
    ],
    collage: { score: "Clearance score", noLawyer: "No lawyer\nhours", plan: "Action plan", news: "News alert", photo: "Founder at work" },
  },
  globe: {
    from: "Lithuania",
    title: "Check any of 190+ countries",
    sub: "From Latvia to the United States: the same check, tailored to local law and your business.",
    countries: ["Germany", "Poland", "United States", "Latvia", "Netherlands", "Sweden", "United Kingdom", "Estonia"],
  },
  stats: [
    ["190+", "countries"],
    ["9", "law areas"],
    ["5", "pages scanned"],
    ["~60s", "to your report"],
    ["2", "languages"],
    ["0", "sign-ups"],
  ],
  tiles: {
    title: "Built for Lithuanian companies going global",
    sub: "Whether you run an e-shop, a SaaS team, a fintech or a factory, one check shows what stands between you and a new market.",
  },
  industries: {
    title: "Made for your industry",
    items: [
      ["E-commerce", "Sell to consumers abroad: VAT/OSS, packaging, withdrawal rights and imprint duties.", "Consumer · Tax · E-commerce"],
      ["SaaS & software", "Privacy, data transfers, terms and B2B contracts for every new market.", "Privacy · Contracts · Tax"],
      ["Fintech", "Licensing, AML and passporting questions before you onboard a single customer.", "Licences · Privacy · Company setup"],
      ["Manufacturing", "Product safety, CE marking, customs and trade rules for physical goods.", "Trade · Product safety · Tax"],
      ["Food & beverage", "Labelling, food-safety registration and distance-selling rules.", "Licences · Consumer · Trade"],
      ["Professional services", "Branch or subsidiary, posted workers and local tax registration.", "Company setup · Employment · Tax"],
    ],
  },
  routes: {
    title: "Example routes",
    sub: "Typical findings for common moves. Run your own check to see what applies to your company.",
    cta: "Run this check",
    sampleCta: "Open sample report",
    items: [
      ["LT → DE", "E-shop to Germany", "Register packaging in LUCID before the first parcel, publish an Impressum, and put trackers behind consent."],
      ["LT → PL", "SaaS to Poland", "Polish-language consumer information, a GDPR-ready privacy notice, and OSS VAT once EU-wide B2C sales pass €10,000."],
      ["LT → GB", "Fintech to the UK", "No EU passporting after Brexit: expect FCA authorisation before offering regulated payment services."],
      ["LT → US", "Software to the US", "State privacy laws such as the CCPA, plus sales-tax nexus rules that differ from state to state."],
    ],
  },
  sources: {
    title: "Grounded in official sources",
    left: "Every report shows where it came from. Our AI prefers official registries, regulators and law databases, and links every source it used.",
    link: "See a sample report",
    items: [
      ["EU law", "EUR-Lex & the European Commission", "EU", "Regulations and directives that apply across the single market, from GDPR to the VAT e-commerce package."],
      ["National law", "Official gazettes & government portals", "Destination", "Local implementation: company registries, tax authorities, consumer and packaging rules."],
      ["Regulators", "Data-protection & financial supervisors", "Enforcement", "Guidance and enforcement from the authorities that actually police your market."],
      ["News", "The last 12 months", "Live search", "Regulatory changes, sanctions and market news that could affect your move."],
    ],
  },
  pipeline: {
    title: "From website to action plan in one minute",
    p: "Six AI steps, two of them with live web search. Scan, research, audit and summarise, then a score you can explain and a PDF you can share.",
    cta: "Run a check",
    footer: "Next.js · OpenAI · live web search",
  },
  privacy: {
    word: "Privacy",
    line2: "by default",
    p: "No sign-up, no database. We only read the public pages of your website, and your report stays in your own browser.",
    cards: [
      ["No sign-up", "Start with a URL. No account, no email, no card."],
      ["Public pages only", "We read what any visitor can see: your homepage, policies and imprint."],
      ["Stays in your browser", "Reports are saved on your device, not in a database of ours."],
    ],
    photo: "Founder at work",
  },
  steps: {
    title: "Cleared in four steps",
    sub: "What happens between your URL and your action plan.",
    items: [
      ["Enter your website", "Paste your URL. We scan the homepage and legal pages in seconds."],
      ["Confirm 7 answers", "AI pre-fills your industry, customers and data use. You pick the country."],
      ["AI researches live", "Laws, news and a website audit run in parallel on live sources."],
      ["Get your clearance", "A score, law map, fixes and an action plan, ready as a PDF."],
    ],
    card: { scanning: "Scanning…", industry: "Industry", customers: "Customers", country: "Country", ecommerce: "E-commerce", score: "Score" },
  },
  final: {
    l1: "Get cleared",
    l2: "for take-off",
    p: "Tell us your website and where you want to go. We'll show you what stands in the way.",
    or: "Or start with",
    chips: ["Sample report", "How it works", "What we check"],
  },
  footer: {
    product: "Product",
    routes: "Popular routes",
    project: "Project",
    projectItems: ["Built in Vilnius", "Powered by OpenAI", "Made with Next.js"],
    rights: "© 2026 CLRRD. Hackathon project.",
    disclaimer:
      "CLRRD gives AI-generated guidance, not legal advice. Always confirm important decisions with a qualified lawyer or tax adviser in your destination country.",
  },
};

export type LandingCopy = typeof en;

const lt: LandingCopy = {
  nav: { how: "Kaip veikia", checks: "Ką tikriname", sample: "Pavyzdys", cta: "Tikrinti įmonę", sampleShort: "Pavyzdys" },
  labels: { scroll: "Slinkite", why: "Kodėl CLRRD", globe: "Aprėptis", industries: "Sritys", routes: "Maršrutai", sources: "Šaltiniai", pipeline: "Kaip veikia viduje", steps: "Kaip veikia" },
  hero: {
    l1: "Teisinė patikra",
    l2: "plėtrai užsienyje.",
    l3: "Vienas patikrinimas.",
    sub: "Įveskite svetainę ir gaukite įstatymus, svetainės pataisymus, naujienas ir veiksmų planą bet kuriai šaliai maždaug per minutę.",
    placeholder: "jusuimone.lt",
    cta: "Tikrinti įmonę",
    invalid: "Įveskite teisingą svetainės adresą, pvz. jusuimone.lt",
    micro: "Be registracijos · Nemokamai · Bet kuri šalis",
  },
  reveal: { pre: "CLRRD padeda", words: ["Skenuoti", "Žinoti", "Sekti", "Planuoti"] },
  showcase: [
    {
      word: "Skenuoti",
      h: "Patikrinkite svetainę pagal vietines taisykles",
      p: "Perskaitome pagrindinį puslapį, privatumo politiką, taisykles, slapukų politiką ir rekvizitus, aptinkame sekiklius bei sutikimo įrankius ir parodome, kas pažeidžia tikslinės šalies taisykles.",
      cta: "Skenuoti svetainę",
    },
    {
      word: "Žinoti",
      h: "Visi jūsų plėtrai taikomi įstatymai viename žemėlapyje",
      p: "Įmonės steigimas, mokesčiai ir PVM, privatumas, vartotojų teisės, licencijos ir įdarbinimas, įvertinti raudonai, geltonai ar žaliai pagal jūsų verslą, su šaltiniais.",
      cta: "Teisės žemėlapis",
    },
    {
      word: "Sekti",
      h: "Sužinokite naujienas anksčiau, nei jos paveiks jus",
      p: "Paieška internete surenka paskutinių 12 mėnesių reguliavimo pokyčius, priežiūros veiksmus ir rinkos naujienas jūsų šaliai bei sričiai.",
      cta: "Naujienų įspėjimai",
    },
    {
      word: "Planuoti",
      h: "Planuokite paleidimą žingsnis po žingsnio",
      p: "Prioritetinis veiksmų planas (ką registruoti, kur ir kada), pasirengimo balas ir PDF, kurį galite perduoti teisininkui.",
      cta: "Veiksmų planas",
    },
  ],
  why: {
    title: "Plėtra į užsienį, kurią suprasti kainuoja mažiau",
    sub: "Jokių teisininko valandų vien problemai įvertinti. Vienas patikrinimas apima įstatymus, jūsų svetainę ir naujienas jūsų kalba.",
    items: [
      ["Bet kuri šalis, ne trumpas sąrašas", "Rinkitės iš 190+ šalių arba leiskite DI pasiūlyti tinkamiausią jūsų verslui."],
      ["Užpildyta iš jūsų svetainės", "Mūsų DI perskaito svetainę ir atsako į daugumą klausimų už jus. Jūs tik patvirtinate."],
      ["Gyvi šaltiniai, ne pasenę šablonai", "Įstatymų tyrimas ir naujienos remiasi paieška internete, pirmenybė oficialiems registrams ir reguliuotojams."],
      ["Svetainė patikrinta eilutė po eilutės", "Sekikliai be sutikimo, trūkstami rekvizitai, nėra atsisakymo formos: su įrodymais ir sprendimu."],
      ["Planas, kurį galite vykdyti šiandien", "Eiliški žingsniai su terminais ir prioritetais, nuo registracijų iki vertimų."],
      ["Anglų ir lietuvių kalbomis", "Naudokite CLRRD ir gaukite ataskaitą bet kuria iš šių kalbų."],
    ],
    collage: { score: "Pasirengimo balas", noLawyer: "Be teisininko\nvalandų", plan: "Veiksmų planas", news: "Naujiena", photo: "Įkūrėjas darbe" },
  },
  globe: {
    from: "Lietuva",
    title: "Patikrinkite bet kurią iš 190+ šalių",
    sub: "Nuo Latvijos iki Jungtinių Valstijų: tas pats patikrinimas, pritaikytas vietos teisei ir jūsų verslui.",
    countries: ["Vokietija", "Lenkija", "JAV", "Latvija", "Nyderlandai", "Švedija", "Jungtinė Karalystė", "Estija"],
  },
  stats: [
    ["190+", "šalių"],
    ["9", "teisės sritys"],
    ["5", "puslapiai skenuojami"],
    ["~60 s", "iki ataskaitos"],
    ["2", "kalbos"],
    ["0", "registracijų"],
  ],
  tiles: {
    title: "Sukurta Lietuvos įmonėms, žengiančioms į pasaulį",
    sub: "Nesvarbu, ar turite e. parduotuvę, SaaS komandą, fintech ar gamyklą: vienas patikrinimas parodo, kas skiria jus nuo naujos rinkos.",
  },
  industries: {
    title: "Pritaikyta jūsų sričiai",
    items: [
      ["E. prekyba", "Prekyba vartotojams užsienyje: PVM/OSS, pakuotės, atsisakymo teisė ir rekvizitų pareigos.", "Vartotojai · Mokesčiai · E. prekyba"],
      ["SaaS ir programinė įranga", "Privatumas, duomenų perdavimas, taisyklės ir B2B sutartys kiekvienai rinkai.", "Privatumas · Sutartys · Mokesčiai"],
      ["Fintech", "Licencijos, pinigų plovimo prevencija ir paslaugų teikimas kitose šalyse dar prieš pirmąjį klientą.", "Licencijos · Privatumas · Steigimas"],
      ["Gamyba", "Produktų sauga, CE ženklinimas, muitai ir prekybos taisyklės fizinėms prekėms.", "Prekyba · Produktų sauga · Mokesčiai"],
      ["Maistas ir gėrimai", "Ženklinimas, maisto saugos registracija ir nuotolinės prekybos taisyklės.", "Licencijos · Vartotojai · Prekyba"],
      ["Profesionalios paslaugos", "Filialas ar dukterinė įmonė, komandiruoti darbuotojai ir vietinė mokesčių registracija.", "Steigimas · Įdarbinimas · Mokesčiai"],
    ],
  },
  routes: {
    title: "Maršrutų pavyzdžiai",
    sub: "Tipiniai radiniai dažnoms kryptims. Atlikite savo patikrinimą, kad pamatytumėte, kas taikoma jūsų įmonei.",
    cta: "Tikrinti šią kryptį",
    sampleCta: "Atidaryti pavyzdį",
    items: [
      ["LT → DE", "E. parduotuvė į Vokietiją", "Užregistruokite pakuotes LUCID prieš pirmą siuntą, paskelbkite Impressum ir sekiklius paleiskite tik gavę sutikimą."],
      ["LT → PL", "SaaS į Lenkiją", "Vartotojų informacija lenkų kalba, BDAR atitinkanti privatumo politika ir OSS PVM, kai B2C pardavimai ES viršija 10 000 €."],
      ["LT → GB", "Fintech į JK", "Po Brexit nėra ES paslaugų teikimo teisės: tikėtina, kad prieš teikiant mokėjimo paslaugas reikės FCA leidimo."],
      ["LT → US", "Programinė įranga į JAV", "Valstijų privatumo įstatymai, pvz. CCPA, ir kiekvienoje valstijoje skirtingos pardavimo mokesčio taisyklės."],
    ],
  },
  sources: {
    title: "Paremta oficialiais šaltiniais",
    left: "Kiekviena ataskaita parodo, iš kur ji kilo. Mūsų DI teikia pirmenybę oficialiems registrams, reguliuotojams ir teisės duomenų bazėms bei nurodo visus šaltinius.",
    link: "Peržiūrėti pavyzdį",
    items: [
      ["ES teisė", "EUR-Lex ir Europos Komisija", "ES", "Bendrojoje rinkoje taikomi reglamentai ir direktyvos, nuo BDAR iki PVM e. prekybos paketo."],
      ["Nacionalinė teisė", "Oficialūs leidiniai ir valdžios portalai", "Tikslinė šalis", "Vietinis įgyvendinimas: įmonių registrai, mokesčių institucijos, vartotojų ir pakuočių taisyklės."],
      ["Reguliuotojai", "Duomenų apsaugos ir finansų priežiūra", "Priežiūra", "Gairės ir veiksmai institucijų, kurios iš tikrųjų prižiūri jūsų rinką."],
      ["Naujienos", "Paskutiniai 12 mėnesių", "Paieška", "Reguliavimo pokyčiai, sankcijos ir rinkos naujienos, galinčios paveikti jūsų plėtrą."],
    ],
  },
  pipeline: {
    title: "Nuo svetainės iki veiksmų plano per minutę",
    p: "Šeši DI žingsniai, du iš jų su paieška internete. Skenavimas, tyrimas, auditas ir apibendrinimas, tada paaiškinamas balas ir PDF, kuriuo galite dalintis.",
    cta: "Atlikti patikrinimą",
    footer: "Next.js · OpenAI · paieška internete",
  },
  privacy: {
    word: "Privatumas",
    line2: "pirmiausia",
    p: "Jokios registracijos, jokios duomenų bazės. Skaitome tik viešus jūsų svetainės puslapius, o ataskaita lieka jūsų naršyklėje.",
    cards: [
      ["Be registracijos", "Pradėkite nuo adreso. Jokios paskyros, el. pašto ar kortelės."],
      ["Tik vieši puslapiai", "Skaitome tai, ką mato bet kuris lankytojas: pagrindinį puslapį, politikas ir rekvizitus."],
      ["Lieka jūsų naršyklėje", "Ataskaitos saugomos jūsų įrenginyje, ne mūsų duomenų bazėje."],
    ],
    photo: "Įkūrėjas darbe",
  },
  steps: {
    title: "Keturi žingsniai iki leidimo",
    sub: "Kas vyksta nuo jūsų adreso iki veiksmų plano.",
    items: [
      ["Įveskite svetainę", "Įklijuokite adresą. Pagrindinį ir teisinius puslapius nuskenuojame per kelias sekundes."],
      ["Patvirtinkite 7 atsakymus", "DI užpildo sritį, klientus ir duomenų naudojimą. Jūs pasirenkate šalį."],
      ["DI tyrinėja realiu laiku", "Įstatymai, naujienos ir svetainės auditas vyksta lygiagrečiai, su gyvais šaltiniais."],
      ["Gaukite leidimą", "Balas, teisės žemėlapis, pataisymai ir veiksmų planas, paruošti kaip PDF."],
    ],
    card: { scanning: "Skenuojama…", industry: "Sritis", customers: "Klientai", country: "Šalis", ecommerce: "E. prekyba", score: "Balas" },
  },
  final: {
    l1: "Pasiruoškite",
    l2: "kilti",
    p: "Nurodykite svetainę ir kur norite plėstis. Parodysime, kas stovi kelyje.",
    or: "Arba pradėkite nuo",
    chips: ["Ataskaitos pavyzdys", "Kaip veikia", "Ką tikriname"],
  },
  footer: {
    product: "Produktas",
    routes: "Populiarios kryptys",
    project: "Projektas",
    projectItems: ["Sukurta Vilniuje", "Veikia su OpenAI", "Sukurta su Next.js"],
    rights: "© 2026 CLRRD. Hakatono projektas.",
    disclaimer:
      "CLRRD pateikia dirbtinio intelekto sugeneruotas gaires, o ne teisinę konsultaciją. Svarbius sprendimus visada pasitikrinkite su kvalifikuotu teisininku ar mokesčių konsultantu tikslinėje šalyje.",
  },
};

export const LANDING: Record<Lang, LandingCopy> = { en, lt };
