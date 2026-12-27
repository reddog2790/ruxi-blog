// Structured content sourced from https://www.ruxandraconstantina.ro/
// Diacritics normalized and typos corrected for modern editorial quality.

window.SITE_DATA = {
  brand: {
    name: "Dr. Ruxandra Constantina",
    role: "Medic Specialist Medicină de Familie & Apifitoterapie",
    motto: "Un om sănătos este un om informat",
    experience: "30+ ani",
    articlesCount: "281",
    portraitUrl:
      "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgn7KAZQi64sdb6wFF1Hee634K4P4vtHxroyJW1TMScSluEGmQNBiSoCzFKpMl4KZd5mqdxm6TCAAoWVQtGFdfbUpQ55R95paKc0IfLrAJ3oJl8cT6Af1tGAJKLSH-DkopwxNMLKtL_0Ays/s400/13051578_10206420250520158_4964057084688389064_n+%25281%2529.jpg",
    cabinetPhone: "0734 410 417",
    cabinetPhoneHref: "tel:+40734410417",
    clinicName: "Centrul Medical Dr. Furtună Dan",
    clinicAddress: "Splaiul Independenței 179, București",
    clinicPhone: "021 9637",
    clinicPhoneHref: "tel:0219637",
    // Opțional: completează adresa cabinetului principal, e-mailul și orarul — se vor afișa automat în Contact
    cabinetAddress: "",
    contactEmail: "",
    clinicSchedule: "",
    cabinetSchedule: "",
    googleFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSc76sUEYypsdXzI9CQN9xaN4x0xz2mni9lCz2BFpst4FXmwEg/viewform",
    googleFormEmbedUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSc76sUEYypsdXzI9CQN9xaN4x0xz2mni9lCz2BFpst4FXmwEg/viewform?embedded=true",
    facebookUrl: "https://www.facebook.com/DrConstantinaRuxandra",
    youtubeUrl: "https://www.youtube.com/channel/UClLlOUuWOV2Im1_a4Dw_rTQ",
    originalSiteUrl: "https://www.ruxandraconstantina.ro/",
  },

  categories: [
    { id: "toate", label: "Toate articolele" },
    { id: "sanatate-verde", label: "Sănătate verde" },
    { id: "farmacia-verde", label: "Farmacia verde" },
    { id: "preventie", label: "Prevenție & Imunitate" },
    { id: "noutati", label: "Noutăți" },
  ],

  services: [
    {
      id: "apifitoterapie",
      tag: "Terapie de bază",
      title: "Apifitoterapie",
      icon: "leaf",
      shortDesc:
        "Protocoale medicale bazate pe plante medicinale și produse apicole, integrate responsabil alături de medicina clasică.",
      duration: "45–60 min",
      format: "Cabinet & Online",
      details: [
        "Evaluare medicală completă a istoricului personal și a medicației curente pentru a evita interacțiunile.",
        "Recomandări individualizate cu extracte standardizate, tincturi, infuzii și produse apicole (propolis, lăptișor de matcă, polen, păstură).",
        "Utilă atât în scop preventiv, pentru susținerea imunității și a energiei, cât și ca terapie complementară în afecțiuni cronice.",
      ],
      idealFor:
        "Susținerea imunității, afecțiuni respiratorii recurente, echilibru digestiv, oboseală cronică și prevenție sezonieră.",
    },
    {
      id: "naturopatie",
      tag: "Abordare holistică",
      title: "Naturopatie",
      icon: "sun",
      shortDesc:
        "Plan personalizat de stil de viață, nutriție echilibrată, detoxifiere blândă și stimularea capacității de autoreglare.",
      duration: "60 min",
      format: "Cabinet & Online",
      details: [
        "Analiza factorilor de stil de viață: alimentație, somn, stres cotidian, hidratare și ritm de mișcare.",
        "Plan realist de echilibrare a homeostaziei organismului prin cure sezoniere de detoxifiere și obiceiuri sustenabile.",
        "Educație medicală practică pentru menținerea sănătății fizice, psihice și emoționale pe termen lung.",
      ],
      idealFor:
        "Stres și epuizare, tulburări de somn, cure de detoxifiere de primăvară/toamnă, optimizarea stilului de viață.",
    },
    {
      id: "gemoterapie",
      tag: "Extracte tinere",
      title: "Gemoterapie",
      icon: "sprout",
      shortDesc:
        "Extracte hidro-glicero-alcoolice din muguri și mlădițe tinere, cu acțiune blândă și profundă la nivel tisular.",
      duration: "30–45 min",
      format: "Cabinet & Online",
      details: [
        "Utilizează țesuturi vegetale embrionare (muguri, mlădițe, radicele) bogate în enzime, vitamine și fitohormoni naturali.",
        "Profil ridicat de siguranță — potrivită atât pentru copii și femei însărcinate (la indicația medicului), cât și pentru vârstnici.",
        "Scheme terapeutice structurate de regulă pe cure de 1–3 luni (sau până la 6 luni în afecțiuni cronice).",
      ],
      idealFor:
        "Drenaj organic, alergii sezoniere, suport osteoarticular, imunitatea copiilor și echilibru endocrin blând.",
    },
    {
      id: "biorezonanta",
      tag: "Evaluare neinvazivă",
      title: "Biorezonanță",
      icon: "wave",
      shortDesc:
        "Evaluare energetică neinvazivă și nedureroasă pentru identificarea dezechilibrelor, deficitelor și factorilor de stres.",
      duration: "60 min",
      format: "Cabinet București",
      details: [
        "Screening preventiv al încărcării cu toxine, metale grele și stres electromagnetic.",
        "Indicii orientative privind eventualele deficite de vitamine, minerale, antioxidanți, gradul de hidratare și echilibrul acido-bazic.",
        "Rezultatele sunt interpretate întotdeauna în context clinic medical și nu înlocuiesc analizele de laborator clasice.",
      ],
      idealFor:
        "Screening preventiv periodic, oboseală inexplicabilă, evaluarea echilibrului general al organelor și sistemelor.",
    },
    {
      id: "iridologie",
      tag: "Evaluare constituțională",
      title: "Iridologie",
      icon: "eye",
      shortDesc:
        "Analiza structurii și pigmentației irisului pentru a observa predispozițiile constituționale și capacitatea de recuperare.",
      duration: "45 min",
      format: "Cabinet București",
      details: [
        "Metodă complementară neinvazivă de observare a constituției organice și a zonelor de vulnerabilitate.",
        "Oferă indicii despre nivelul de încărcare toxică, circulația periferică și reacțiile de stres psiho-emoțional.",
        "Ghidează prioritizarea măsurilor de prevenție și a investigațiilor medicale recomandate.",
      ],
      idealFor:
        "Prevenție personalizată, înțelegerea predispozițiilor familiale și optimizarea planurilor de sănătate.",
    },
    {
      id: "reflexoterapie",
      tag: "Echilibrare corporală",
      title: "Reflexoterapie & Polarizată",
      icon: "hand",
      shortDesc:
        "Stimularea punctelor reflexe pentru echilibrare energetică, drenaj limfatic și îmbunătățirea circulației sanguine.",
      duration: "45–50 min",
      format: "Cabinet București",
      details: [
        "Susține eliminarea toxinelor, relaxarea sistemului nervos și ameliorarea tensiunilor musculare.",
        "Varianta de reflexoterapie polarizată combină stimularea punctelor reflexe cu principiile de echilibrare energetică.",
        "Recomandată în serii de 10–12 ședințe (2–3 ședințe pe săptămână) pentru beneficii cumulative.",
      ],
      idealFor:
        "Circulație periferică deficitară, stres acumulat, retenție hidrică, dureri articulare și recuperare.",
    },
  ],

  articles: [
    {
      id: "medicina-pusa-in-slujba-oamenilor",
      featured: true,
      title: "Medicina pusă în slujba oamenilor",
      category: "sanatate-verde",
      categoryLabel: "Sănătate verde",
      date: "19 ianuarie 2026",
      readTime: "4 min citire",
      image: "assets/post-integrative.jpg",
      tags: ["Medicină integrativă", "Apifitoterapie", "Prevenție", "Medicină de familie"],
      excerpt:
        "Medicina modernă înseamnă o conviețuire armonioasă între medicina clasică și medicina naturistă, punând întotdeauna pacientul și siguranța lui pe primul loc.",
      originalUrl:
        "https://www.ruxandraconstantina.ro/2026/01/medicina-pusa-in-slujba-oamenilor.html",
      nativeUrl: "articol/2026-01-medicina-pusa-in-slujba-oamenilor.html",
      paragraphs: [
        "Medicina modernă înseamnă o conviețuire echilibrată între medicina clasică și medicina naturistă — utilizarea celor mai bune medicamente și suplimente naturale, cu beneficii documentate și sigure pentru sănătatea pacientului.",
        "Condiția de bază este ca medicina, fie ea alopată sau naturistă, să fie practicată doar de medici adevărați, cu pregătire solidă în domeniu, care cunosc atât indicațiile, cât și limitele fiecărei terapii.",
        "Cu o experiență de peste 30 de ani și dublă specializare în medicină de familie și apifitoterapie (tratamente cu plante medicinale și produse apicole), pun accentul pe pacient, pe prevenție și pe promovarea unui stil de viață sănătos care să permită menținerea stării de sănătate până la vârste înaintate.",
        "În cadrul Centrului Medical Dr. Furtună Dan (Splaiul Independenței 179, București), pacienții pot beneficia de servicii de medicină de familie, analize gratuite și bilete de trimitere către toate specialitățile clinicii. Înscrieri și programări la 021 9637.",
      ],
      takeaways: [
        "Îmbinarea corectă între tratamentul alopat și apifitoterapie reduce riscurile și crește eficiența prevenirii.",
        "Suplimentele naturale trebuie recomandate individualizat, ținând cont de diagnosticele și medicația fiecărui pacient.",
        "Servicii de medicină de familie (analize gratuite și bilete de trimitere) disponibile la Centrul Medical Dr. Furtună Dan.",
      ],
    },
    {
      id: "cum-ne-ajutam-organismul-ger",
      featured: false,
      title: "Cum ne ajutăm organismul să facă față gerului?",
      category: "preventie",
      categoryLabel: "Prevenție & Imunitate",
      date: "18 ianuarie 2026",
      readTime: "4 min citire",
      image: "assets/post-winter-cold.jpg",
      tags: ["Ger", "Iarnă", "Imunitate", "Adaptare"],
      excerpt:
        "Iernile cu temperaturi foarte scăzute pun la încercare capacitatea noastră de adaptare. Iată cum ne putem pregăti corpul corect pentru frig.",
      originalUrl:
        "https://www.ruxandraconstantina.ro/2026/01/cum-ne-ajutam-organismul-sa-faca-fata.html",
      nativeUrl: "articol/2026-01-cum-ne-ajutam-organismul-sa-faca-fata.html",
      paragraphs: [
        "Dacă până acum eram ușor nemulțumiți că nu mai avem ierni ca altădată, iată că sezonul rece a adus nu doar zăpadă, ci și perioade lungi cu temperaturi foarte scăzute.",
        "Adevărul este că organismul nostru s-a dezobișnuit să se adapteze la condiții extreme: circulăm mult cu mașina, petrecem majoritatea timpului în spații încălzite artificial și facem tot mai puțină mișcare în aer liber.",
        "Adaptarea corectă la ger începe cu vestimentație în straturi din fibre naturale, protecția extremităților, o alimentație caldă bogată în nutrienți și antioxidanți, precum și susținerea imunității cu produse apicole și plante adaptogene recomandate personalizat.",
        "Hidratarea rămâne esențială chiar și când nu simțim senzația de sete: ceaiurile calde din măceșe, tei, cimbru și ghimbir susțin circulația periferică și confortul respirator.",
      ],
      takeaways: [
        "Îmbracă-te în straturi naturale care păstrează căldura fără a bloca respirația pielii.",
        "Nu neglija hidratarea: optează pentru ceaiuri calde din plante și supe nutritive.",
        "Sprijină capacitatea de adaptare a organismului prin somn suficient și mișcare moderată.",
      ],
    },
    {
      id: "imunitate-de-iarna",
      featured: false,
      title: "Imunitate de iarnă: cum prevenim virozele de sezon",
      category: "preventie",
      categoryLabel: "Prevenție & Imunitate",
      date: "16 ianuarie 2026",
      readTime: "5 min citire",
      image: "assets/post-winter-immunity.jpg",
      tags: ["Apifitoterapie", "Iarnă", "Igienă", "Viroze"],
      excerpt:
        "Variațiile de temperatură, zilele scurte și spațiile închise aglomerate favorizează virozele. Strategii naturale și măsuri simple de prevenție pentru toate vârstele.",
      originalUrl:
        "https://www.ruxandraconstantina.ro/2026/01/imunitate-de-iarna.html",
      nativeUrl: "articol/2026-01-imunitate-de-iarna.html",
      paragraphs: [
        "Iarna este un anotimp provocator pentru sănătatea și imunitatea noastră: variații bruște de temperatură, zile mai scurte, lipsa soarelui și petrecerea multor ore în spații închise și aglomerate.",
        "Toate grupele de vârstă pot fi afectate de virozele de sezon, însă o atenție sporită trebuie acordată copiilor aflați în colectivități, vârstnicilor și persoanelor cu afecțiuni cronice.",
        "Prevenția eficientă combină igiena riguroasă (spălarea mâinilor, aerisirea frecventă a încăperilor), o dietă echilibrată bogată în vitamine și o cură preventivă cu propolis, echinacea, vitamina C naturală din măceșe sau cătină și gemoderivate adaptate.",
      ],
      takeaways: [
        "Aerisește des încăperile și menține o igienă atentă a mâinilor și a mucoasei nazale.",
        "Integrează surse naturale de vitamina C și antioxidanți (măceșe, cătină, citrice).",
        "Cere sfatul medicului pentru schemele cu propolis și extracte vegetale, mai ales la copii.",
      ],
    },
    {
      id: "trusa-verde-pentru-vacante",
      featured: false,
      title: "Trusa verde pentru vacanțe liniștite",
      category: "farmacia-verde",
      categoryLabel: "Farmacia verde",
      date: "14 iunie 2023",
      readTime: "4 min citire",
      image: "assets/post-summer-kit.jpg",
      tags: ["Propolis", "Uleiuri esențiale", "Vacanță", "Rău de mișcare"],
      excerpt:
        "Pentru un concediu fără griji majore, o mică trusă cu remedii naturale utile îți poate salva călătoria — de la răul de mișcare până la micile iritații solare.",
      originalUrl:
        "https://www.ruxandraconstantina.ro/2023/06/trusa-verde-pentru-vacante.html",
      nativeUrl: "articol/2023-06-trusa-verde-pentru-vacante.html",
      paragraphs: [
        "Vremea concediilor, a relaxării și a odihnei binemeritate devine mult mai liniștită atunci când avem la îndemână o mică trusă cu remedii utile, adaptată atât adulților, cât și copiilor.",
        "În primul rând, călătoria cu mașina sau avionul poate fi dificilă pentru cei cu rău de mișcare — extractele din ghimbir și uleiul esențial de mentă pot oferi sprijin rapid și plăcut.",
        "Din trusa verde nu ar trebui să lipsească spray-ul cu propolis pentru gât sau mici zgârieturi, uleiul esențial de lavandă (util pentru înțepături de insecte, arsuri solare ușoare și relaxare), precum și produse blânde pentru susținerea digestiei.",
      ],
      takeaways: [
        "Ghimbirul și menta sunt aliați de încredere împotriva răului de mișcare.",
        "Propolisul și lavanda acoperă rapid micile neplăceri ale pielii și ale gâtului.",
        "Păstrează uleiurile esențiale ferite de căldură excesivă și respectă diluția recomandată.",
      ],
    },
    {
      id: "cele-mai-hidratante-bauturi-de-vara",
      featured: false,
      title: "Cele mai hidratante băuturi de vară",
      category: "farmacia-verde",
      categoryLabel: "Farmacia verde",
      date: "9 iunie 2023",
      readTime: "3 min citire",
      image: "assets/post-hydration.jpg",
      tags: ["Hidratare", "Ceaiuri", "Suc natural", "Vară"],
      excerpt:
        "În zilele caniculare, organismul pierde mai multe lichide și minerale. Descoperă cele mai bune alternative naturale pentru o hidratare corectă.",
      originalUrl:
        "https://www.ruxandraconstantina.ro/2023/06/cele-mai-hidratante-bauturi-de-vara.html",
      nativeUrl: "articol/2023-06-cele-mai-hidratante-bauturi-de-vara.html",
      paragraphs: [
        "Odată cu venirea anotimpului cald, organismul uman are nevoie de o hidratare suplimentară, care să refacă pierderile accentuate prin transpirație — un mecanism firesc de adaptare împotriva temperaturilor crescute.",
        "Cele mai bune lichide pentru zilele caniculare sunt apa plată (simplă sau infuzată cu lămâie, castravete și mentă), sucurile naturale preparate în casă (limonada clasică cu puțină miere, socata ușor fermentată) și ceaiurile din plante consumate la temperatura camerei.",
        "Evită băuturile excesiv îndulcite sau foarte reci, care pot crea disconfort digestiv și nu potolesc real setea celulară.",
      ],
      takeaways: [
        "Bea apă constant pe parcursul zilei, nu doar când apare senzația intensă de sete.",
        "Apa infuzată cu lămâie, mentă sau castravete reface plăcut electroliții.",
        "Alege socata naturală și ceaiurile ușoare în locul sucurilor carbogazoase comerciale.",
      ],
    },
    {
      id: "silvoterapia-trup-si-suflet",
      featured: false,
      title: "Silvoterapia, terapia pentru trup și suflet",
      category: "sanatate-verde",
      categoryLabel: "Sănătate verde",
      date: "30 iunie 2022",
      readTime: "4 min citire",
      image: "assets/post-silvotherapy.jpg",
      tags: ["Silvoterapie", "Naturopatie", "Stres", "Regenerare"],
      excerpt:
        "Conexiunea conștientă cu pădurea ne ajută să reducem stresul cotidian, să ne refacem rezervele de energie și să susținem imunitatea naturală.",
      originalUrl:
        "https://www.ruxandraconstantina.ro/2022/06/silvoterapia-terapia-pentru-trup-si.html",
      nativeUrl: "articol/2022-06-silvoterapia-terapia-pentru-trup-si.html",
      paragraphs: [
        "Natura ne-a ajutat și ne va ajuta mereu să ne regăsim liniștea interioară, să ne refacem forțele epuizate de stresul cotidian și să ne energizăm.",
        "Silvoterapia, ca parte integrantă a naturopatiei, reprezintă o metodă naturală de prevenire și ameliorare a diverselor dezechilibre, prin simpla petrecere conștientă a timpului în pădure și inhalarea fitoncidelor eliberate de arbori.",
        "Chiar și o plimbare liniștită de 30–40 de minute printre copaci contribuie la scăderea cortizolului, reglarea tensiunii arteriale și îmbunătățirea calității somnului.",
      ],
      takeaways: [
        "Aerul de pădure conține fitoncide naturale care susțin aparatul respirator și imunitatea.",
        "Plimbările fără telefon reduc nivelul hormonilor de stres și îmbunătățesc dispoziția.",
        "Transformă ieșirea săptămânală în natură într-un obicei constant de prevenție.",
      ],
    },
    {
      id: "remedii-naturiste-hipertensiune",
      featured: false,
      title: "Remedii naturiste în hipertensiunea arterială (HTA)",
      category: "farmacia-verde",
      categoryLabel: "Farmacia verde",
      date: "Articol popular",
      readTime: "5 min citire",
      image: "assets/hero-apothecary.jpg",
      tags: ["Cardiovascular", "HTA", "Prevenție", "Plante medicinale"],
      excerpt:
        "Hipertensiunea arterială (valori peste 140/90 mmHg) necesită monitorizare medicală atentă, susținută complementar prin stil de viață și fitoterapie sigură.",
      originalUrl: "https://www.ruxandraconstantina.ro/2017/07/bolile-cardiovasculare-hipertensiunea.html",
      nativeUrl: "articol/2017-07-bolile-cardiovasculare-hipertensiunea.html",
      paragraphs: [
        "Hipertensiunea arterială reprezintă creșterea valorilor tensiunii arteriale la adult peste 140/90 mmHg și este una dintre cele mai frecvente afecțiuni cardiovasculare.",
        "Abordarea corectă presupune întotdeauna monitorizarea medicală de specialitate și respectarea tratamentului prescris. Complementar, modificările de stil de viață — reducerea sării, mișcarea regulată, managementul stresului — au un impact major.",
        "În apifitoterapie și gemoterapie există plante cu tradiție în susținerea echilibrului cardiovascular (păducel, talpa-gâștei, frunze de măslin, mlădițe de măslin), însă administrarea lor se stabilește exclusiv de medic pentru a evita suprapunerea nedorită cu medicația antihipertensivă.",
      ],
      takeaways: [
        "Nu întrerupe niciodată tratamentul antihipertensiv prescris fără acordul medicului.",
        "Reducerea sodiului, somnul regulat și plimbările zilnice sprijină valorile optime.",
        "Fitoterapia cardiovasculară se personalizează strict în funcție de medicația existentă.",
      ],
    },
    {
      id: "tratament-naturist-diabet",
      featured: false,
      title: "Sprijin naturist și stil de viață în diabetul zaharat",
      category: "sanatate-verde",
      categoryLabel: "Sănătate verde",
      date: "Articol popular",
      readTime: "5 min citire",
      image: "assets/post-integrative.jpg",
      tags: ["Diabet", "Metabolism", "Nutriție", "Monitorizare"],
      excerpt:
        "Diabetul zaharat este o afecțiune cronică caracterizată prin hiperglicemie. Cum pot completa nutriția și plantele medicinale îngrijirea medicală standard.",
      originalUrl: "https://www.ruxandraconstantina.ro/2013/02/tratament-naturist-pentru-diabet.html",
      nativeUrl: "articol/2013-02-tratament-naturist-pentru-diabet.html",
      paragraphs: [
        "Diabetul zaharat este o afecțiune cronică caracterizată prin niveluri ridicate ale glucozei în sânge (hiperglicemie), reprezentând o provocare majoră de sănătate publică.",
        "Pilonii managementului rămân monitorizarea medicală constantă, dieta cu indice glicemic echilibrat, activitatea fizică zilnică și respectarea tratamentului recomandat de medicul diabetolog.",
        "Complementar, anumite extracte vegetale și gemoderivate (afin, dud, scorțișoară, nuc) pot susține sensibilitatea la insulină și sănătatea vasculară, integrate întotdeauna într-un plan medical supravegheat.",
      ],
      takeaways: [
        "Controlul glicemiei se bazează pe alimentație echilibrată, mișcare și monitorizare periodică.",
        "Plantele medicinale au rol adjuvant, nu înlocuitor al medicației antidiabetice.",
        "Evaluarea integrativă previne interacțiunile și sprijină protecția vaselor de sânge.",
      ],
    },
    {
      id: "detox-de-primavara",
      featured: false,
      title: "Pași corecți pentru o cură de detoxifiere",
      category: "sanatate-verde",
      categoryLabel: "Sănătate verde",
      date: "Articol popular",
      readTime: "4 min citire",
      image: "assets/post-hydration.jpg",
      tags: ["Detoxifiere", "Nutriție", "Gemoterapie", "Energie"],
      excerpt:
        "După perioadele cu mese bogate și hipercalorice, organismul are nevoie de o resetare blândă, fără restricții extreme.",
      originalUrl: "https://www.ruxandraconstantina.ro/2022/04/pasi-pentru-detox-de-primavara.html",
      nativeUrl: "articol/2022-04-pasi-pentru-detox-de-primavara.html",
      paragraphs: [
        "După perioadele festive cu alimente gustoase, dar hipercalorice, bogate în proteine și grăsimi animale, o cură blândă de susținere a organelor de drenaj ajută la recăpătarea tonusului și vitalității.",
        "Detoxifierea sănătoasă nu înseamnă înfometare sau diete drastice, ci prioritizarea legumelor de sezon, verdețurilor, hidratării corespunzătoare, somnului odihnitor și susținerii blânde a ficatului și rinichilor.",
        "Sub îndrumarea medicului, curele cu extracte gemoterapice (seva de mesteacăn, rozmarin, ienupăr) pot completa armonios această perioadă de regenerare.",
      ],
      takeaways: [
        "Evită curele extreme; mizează pe mese ușoare, bogate în fibre și verdețuri proaspete.",
        "Crește aportul de apă și ceaiuri depurative blânde pe parcursul zilei.",
        "Personalizează schema de drenaj în funcție de istoricul tău hepatic, renal și digestiv.",
      ],
    },
  ],

  popularTopics: [
    {
      title: "Hipertensiune arterială (HTA)",
      desc: "Remedii complementare și prevenție cardiovasculară",
      url: "articol/2017-07-bolile-cardiovasculare-hipertensiunea.html",
      internal: true,
    },
    {
      title: "Diabet zaharat",
      desc: "Nutriție echilibrată și monitorizare medicală integrată",
      url: "articol/2013-02-tratament-naturist-pentru-diabet.html",
      internal: true,
    },
    {
      title: "Infecția cu Helicobacter pylori",
      desc: "Rolul terapiilor naturale alături de tratamentul standard",
      url: "articol/2017-06-infectia-cu-helicobacter.html",
      internal: true,
    },
    {
      title: "Silvoterapia",
      desc: "Terapia naturii pentru reducerea stresului și regenerare",
      url: "articol/2022-06-silvoterapia-terapia-pentru-trup-si.html",
      internal: true,
    },
    {
      title: "Detoxifiere de primăvară",
      desc: "Pași siguri și blânzi pentru revitalizarea organismului",
      url: "articol/2022-04-pasi-pentru-detox-de-primavara.html",
      internal: true,
    },
  ],

  episodes: [
    {
      category: "Nutriție",
      title: "Să mâncăm sănătos. Sistemul Nutri-Score",
      desc: "Cum citim corect etichetele alimentare și cum alegem produse nutritive pentru întreaga familie.",
    },
    {
      category: "Naturopatie",
      title: "Postul, vindecare pentru trup și suflet",
      desc: "Beneficiile și regulile unui post alimentar echilibrat pentru regenerare și claritate mentală.",
    },
    {
      category: "Detoxifiere",
      title: "Cum facem corect o cură de detoxifiere?",
      desc: "Mituri versus realitate medicală: ce funcționează cu adevărat pentru susținerea ficatului și digestiei.",
    },
    {
      category: "Aromoterapie",
      title: "Aromoterapia în slujba sănătății tale",
      desc: "Folosirea sigură a uleiurilor esențiale în sezonul rece, pentru relaxare și respirație ușoară.",
    },
    {
      category: "Diagnostic complementar",
      title: "Iridologia — știința diagnosticului în iris",
      desc: "Ce informații constituționale poate oferi analiza irisului în completarea consultului medical.",
    },
    {
      category: "Imunitate",
      title: "Imunitatea de toamnă și durerile osteoarticulare",
      desc: "Strategii naturale de pregătire a organismului și soluții blânde pentru sănătatea articulațiilor.",
    },
  ],

  archiveStats: [
    { year: "2026", count: 3 },
    { year: "2023", count: 2 },
    { year: "2022", count: 8 },
    { year: "2021", count: 17 },
    { year: "2020", count: 6 },
    { year: "2019", count: 19 },
    { year: "2018", count: 36 },
    { year: "2017", count: 53 },
    { year: "2016", count: 36 },
    { year: "2015", count: 30 },
    { year: "2014", count: 9 },
    { year: "2013", count: 62 },
  ],

  partners: [
    {
      name: "Asociația Prietenii lui Adrian",
      url: "http://aspla.ro",
    },
    {
      name: "Mămica Urbană",
      url: "http://mamicaurbana.ro",
    },
    {
      name: "Trăiește Sănătos cu Simona",
      url: "http://traiestesanatoscusimona.ro/",
    },
  ],
};
