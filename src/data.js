/**
 * ============================================================================
 * BAZA DANYCH ZAKLĘĆ LUANTI (MineClone2 / VoxeLibre / Mineclonia)
 * ============================================================================
 *
 * JAK DODAĆ NOWE ZAKLĘCIE LUB PRZEDMIOT W PRZYSZŁOŚCI:
 *
 * 1. Aby dodać nowy przedmiot, dopisz obiekt do tablicy `ENCHANT_DB.items`:
 *    {
 *      id: "mace",                    // Unikalny identyfikator (snake_case)
 *      namePl: "Buzdygan",            // Polska nazwa wyświetlana w UI
 *      nameEn: "Mace",                // Angielska nazwa w nawiasie
 *      group: "combat",               // Grupa: "combat" | "tools" | "armor"
 *      aliases: ["młot", "maczuga"],  // Dodatkowe słowa kluczowe do wyszukiwarki
 *      iconPath: "<path ... />"       // Ścieżka SVG w polu 24x24 (fill="currentColor")
 *    }
 *
 * 2. Aby dodać nowe zaklęcie, dopisz obiekt do tablicy `ENCHANT_DB.enchantments`:
 *    {
 *      id: "density",                 // Unikalny identyfikator (snake_case)
 *      namePl: "Gęstość",             // Nazwa po polsku
 *      nameEn: "Density",             // Oryginalna nazwa po angielsku
 *      maxLevel: 5,                   // Maksymalny poziom (liczba 1-5)
 *      category: "combat",            // Kategoria z `ENCHANT_DB.categories`
 *      rarity: "standard",            // "standard" | "treasure" | "curse"
 *      items: ["mace"],               // Lista ID przedmiotów z `ENCHANT_DB.items`
 *      anvilOnlyItems: [],            // (Opcjonalnie) ID przedmiotów, na które
 *                                     // zaklęcie wchodzi tylko przez Kowadło/Księgę
 *      conflicts: ["breach"],         // Lista ID wykluczających się zaklęć
 *                                     // (aplikacja sama pilnuje symetrii konfliktów)
 *      description: "Zwiększa obrażenia od ataku z powietrza."
 *    }
 *
 * 3. Aby dodać nowy subgame, możesz dodać pole `subgames: ["voxelibre", "mineclonia"]`
 *    do poszczególnych obiektów zaklęć i dodać filtr w `app.js`.
 * ============================================================================
 */

export const ENCHANT_DB = {
  meta: {
    engine: "Luanti",
    subgames: ["MineClone2", "VoxeLibre", "Mineclonia"],
    version: "2026.1",
  },

  categories: [
    { id: "all", label: "Wszystkie" },
    { id: "combat", label: "Walka" },
    { id: "tools", label: "Narzędzia" },
    { id: "ranged", label: "Łuk i kusza" },
    { id: "trident", label: "Trójząb" },
    { id: "armor", label: "Pancerz" },
    { id: "utility", label: "Uniwersalne" },
    { id: "curse", label: "Klątwy" },
  ],

  itemGroups: [
    { id: "combat", label: "Broń i walka" },
    { id: "tools", label: "Narzędzia i sprzęt" },
    { id: "armor", label: "Pancerz i elytra" },
  ],

  items: [
    {
      id: "sword",
      namePl: "Miecz",
      nameEn: "Sword",
      group: "combat",
      aliases: ["ostrze", "broń"],
      iconPath:
        '<path d="M19 3h2v2l-2 2-2 2-2 2-3.5 3.5 2 2-1.4 1.4-2.1-2.1-3.5 3.5L7 21H3v-4l1.5-1.5 3.5-3.5-2.1-2.1L7.3 8.5l2 2L13 7l2-2 2-2 2-2z" fill="currentColor"/>',
    },
    {
      id: "axe",
      namePl: "Siekiera",
      nameEn: "Axe",
      group: "combat",
      aliases: ["topór", "drwal"],
      iconPath:
        '<path d="M14 3h5l2 2v5l-2 2h-3l-2-2-8 8-2-2 8-8-2-2V5l2-2z" fill="currentColor"/>',
    },
    {
      id: "bow",
      namePl: "Łuk",
      nameEn: "Bow",
      group: "combat",
      aliases: ["strzały", "dystans"],
      iconPath:
        '<path d="M17 3h4v4h-2V5.8l-3.2 3.2A8 8 0 0 1 9 20.6l-1.5-1.4A6 6 0 0 0 14.3 10L6 18.3 4.6 17l8.3-8.3A6 6 0 0 0 4.8 14.5L3.4 13A8 8 0 0 1 15 8.2L18.2 5H17V3z" fill="currentColor"/>',
    },
    {
      id: "crossbow",
      namePl: "Kusza",
      nameEn: "Crossbow",
      group: "combat",
      aliases: ["bełty", "fajerwerki"],
      iconPath:
        '<path d="M11 3h2v3h5l2 2-2 2h-5v11h-2V10H6L4 8l2-2h5V3zm-4 9l4-2v2l-4 2v-2zm10 0l-4-2v2l4 2v-2z" fill="currentColor"/>',
    },
    {
      id: "trident",
      namePl: "Trójząb",
      nameEn: "Trident",
      group: "combat",
      aliases: ["włócznia", "woda", "piorun"],
      iconPath:
        '<path d="M11 3h2v6h2V4h2v7h-4v10h-2V11H7V4h2v5h2V3z" fill="currentColor"/>',
    },
    {
      id: "shield",
      namePl: "Tarcza",
      nameEn: "Shield",
      group: "combat",
      aliases: ["obrona", "blok"],
      iconPath:
        '<path d="M5 3h14v9c0 4.5-3 8.1-7 9.5C8 20.1 5 16.5 5 12V3zm2 2v7c0 3.3 2.1 6 5 7.2 2.9-1.2 5-3.9 5-7.2V5H7z" fill="currentColor"/>',
    },
    {
      id: "pickaxe",
      namePl: "Kilof",
      nameEn: "Pickaxe",
      group: "tools",
      aliases: ["górnictwo", "kopanie", "rudy"],
      iconPath:
        '<path d="M5 5h12l2 2v3h-3V8h-3v13h-2V8H8v2H5V5z" fill="currentColor"/>',
    },
    {
      id: "shovel",
      namePl: "Łopata",
      nameEn: "Shovel",
      group: "tools",
      aliases: ["szpadel", "piasek", "ziemia"],
      iconPath:
        '<path d="M14 3h5v5l-2 2-3-1-8 8-2-2 8-8-1-3 3-1z" fill="currentColor"/>',
    },
    {
      id: "hoe",
      namePl: "Motyka",
      nameEn: "Hoe",
      group: "tools",
      aliases: ["farma", "uprawa", "liście"],
      iconPath:
        '<path d="M6 5h12v3h-5v13h-2V8H6V5z" fill="currentColor"/>',
    },
    {
      id: "fishing_rod",
      namePl: "Wędka",
      nameEn: "Fishing Rod",
      group: "tools",
      aliases: ["łowienie", "ryby", "skarb"],
      iconPath:
        '<path d="M18 3h2v6l-2 2v9h-2v-8l-8-8H5V2h4l9 9V3zM6 12h3v4H6v-4z" fill="currentColor"/>',
    },
    {
      id: "shears",
      namePl: "Nożyce",
      nameEn: "Shears",
      group: "tools",
      aliases: ["wełna", "owce", "liście"],
      iconPath:
        '<path d="M6 4l5 6 5-6 2 2-5 6 4 5-2 2-4-5-4 5-2-2 4-5-5-6 2-2z" fill="currentColor"/>',
    },
    {
      id: "flint_and_steel",
      namePl: "Zapalniczka",
      nameEn: "Flint and Steel",
      group: "tools",
      aliases: ["krzesiwo", "ogień", "portal"],
      iconPath:
        '<path d="M7 5h10v4h-3v2h3v8H7v-4h6v-2H7V5zm5-2l2 2h-4l2-2z" fill="currentColor"/>',
    },
    {
      id: "helmet",
      namePl: "Hełm",
      nameEn: "Helmet",
      group: "armor",
      aliases: ["czapka", "żółwia skorupa", "głowa"],
      iconPath:
        '<path d="M6 5h12l2 3v9h-4v-5H8v5H4V8l2-3z" fill="currentColor"/>',
    },
    {
      id: "chestplate",
      namePl: "Napierśnik",
      nameEn: "Chestplate",
      group: "armor",
      aliases: ["zbroja", "klata", "tułów"],
      iconPath:
        '<path d="M4 4h5l3 3 3-3h5v6l-3 1v9H7v-9l-3-1V4z" fill="currentColor"/>',
    },
    {
      id: "leggings",
      namePl: "Nagolenniki",
      nameEn: "Leggings",
      group: "armor",
      aliases: ["spodnie", "nogi"],
      iconPath:
        '<path d="M6 4h12v16h-4v-8h-4v8H6V4z" fill="currentColor"/>',
    },
    {
      id: "boots",
      namePl: "Buty",
      nameEn: "Boots",
      group: "armor",
      aliases: ["stopy", "obuwie"],
      iconPath:
        '<path d="M4 6h5v8h2v6H3v-5h1V6zm11 0h5v9h1v5h-8v-6h2V6z" fill="currentColor"/>',
    },
    {
      id: "elytra",
      namePl: "Elytra",
      nameEn: "Elytra",
      group: "armor",
      aliases: ["skrzydła", "lot", "end"],
      iconPath:
        '<path d="M3 6l8 2v12L5 17 3 6zm18 0l-8 2v12l6-3 2-11z" fill="currentColor"/>',
    },
  ],

  enchantments: [
    // --- WALKA (BROŃ BIAŁA) ---
    {
      id: "sharpness",
      namePl: "Ostrość",
      nameEn: "Sharpness",
      maxLevel: 5,
      category: "combat",
      rarity: "standard",
      items: ["sword", "axe"],
      anvilOnlyItems: ["axe"],
      conflicts: ["smite", "bane_of_arthropods"],
      description:
        "Zwiększa obrażenia zadawane w walce wręcz przeciwko wszystkim mobom oraz innym graczom.",
    },
    {
      id: "smite",
      namePl: "Pogromca nieumarłych",
      nameEn: "Smite",
      maxLevel: 5,
      category: "combat",
      rarity: "standard",
      items: ["sword", "axe"],
      anvilOnlyItems: ["axe"],
      conflicts: ["sharpness", "bane_of_arthropods"],
      description:
        "Znacznie zwiększa obrażenia przeciwko nieumarłym (Zombie, Szkielet, Utopiec, Wither, Piglin Zombie).",
    },
    {
      id: "bane_of_arthropods",
      namePl: "Zmora stawonogów",
      nameEn: "Bane of Arthropods",
      maxLevel: 5,
      category: "combat",
      rarity: "standard",
      items: ["sword", "axe"],
      anvilOnlyItems: ["axe"],
      conflicts: ["sharpness", "smite"],
      description:
        "Zwiększa obrażenia zadawane stawonogom (Pająki, Rybiki cukrowe, Endermity, Pszczoły) oraz nakłada na nie krótkie Spowolnienie.",
    },
    {
      id: "knockback",
      namePl: "Odrzut",
      nameEn: "Knockback",
      maxLevel: 2,
      category: "combat",
      rarity: "standard",
      items: ["sword"],
      conflicts: [],
      description:
        "Zwiększa siłę odepchnięcia trafionego przeciwnika przy każdym ciosie mieczem.",
    },
    {
      id: "fire_aspect",
      namePl: "Zaklęty ogień",
      nameEn: "Fire Aspect",
      maxLevel: 2,
      category: "combat",
      rarity: "standard",
      items: ["sword"],
      conflicts: [],
      description:
        "Podpala trafiony cel, zadając obrażenia od ognia w czasie. Zwierzęta hodowlane upuszczają od razu upieczone mięso.",
    },
    {
      id: "looting",
      namePl: "Grabież",
      nameEn: "Looting",
      maxLevel: 3,
      category: "combat",
      rarity: "standard",
      items: ["sword"],
      conflicts: [],
      description:
        "Zwiększa ilość łupów wypadających z pokonanych mobów oraz podnosi szansę na rzadkie przedmioty.",
    },
    {
      id: "sweeping_edge",
      namePl: "Szerokie ostrze",
      nameEn: "Sweeping Edge",
      maxLevel: 3,
      category: "combat",
      rarity: "standard",
      items: ["sword"],
      conflicts: [],
      description:
        "Zwiększa obrażenia zadawane pobliskim wrogom podczas ataku zamachowego mieczem.",
    },

    // --- NARZĘDZIA ---
    {
      id: "efficiency",
      namePl: "Wydajność",
      nameEn: "Efficiency",
      maxLevel: 5,
      category: "tools",
      rarity: "standard",
      items: ["pickaxe", "shovel", "axe", "hoe", "shears"],
      anvilOnlyItems: ["shears"],
      conflicts: [],
      description:
        "Przyspiesza kopanie i niszczenie bloków pasującym narzędziem. Na siekierze zwiększa też szansę ogłuszenia tarczy.",
    },
    {
      id: "silk_touch",
      namePl: "Jedwabny dotyk",
      nameEn: "Silk Touch",
      maxLevel: 1,
      category: "tools",
      rarity: "standard",
      items: ["pickaxe", "shovel", "axe", "hoe", "shears"],
      anvilOnlyItems: ["shears"],
      conflicts: ["fortune"],
      description:
        "Pozwala wydobywać bloki w ich nienaruszonej formie zamiast surowca (np. rudy, kamień, szkło, lód, blok trawy, pajęczyna).",
    },
    {
      id: "fortune",
      namePl: "Szczęście",
      nameEn: "Fortune",
      maxLevel: 3,
      category: "tools",
      rarity: "standard",
      items: ["pickaxe", "shovel", "axe", "hoe"],
      conflicts: ["silk_touch"],
      description:
        "Zwiększa ilość surowców wypadających z rud i bloków (diamenty, węgiel, kwarc, krzemień, sadzonki, plony).",
    },
    {
      id: "luck_of_the_sea",
      namePl: "Morska fortuna",
      nameEn: "Luck of the Sea",
      maxLevel: 3,
      category: "tools",
      rarity: "standard",
      items: ["fishing_rod"],
      conflicts: [],
      description:
        "Zwiększa szansę na wyłowienie skarbów (zaklętych ksiąg, siodeł, łuków) i ogranicza wyławianie śmieci.",
    },
    {
      id: "lure",
      namePl: "Przynęta",
      nameEn: "Lure",
      maxLevel: 3,
      category: "tools",
      rarity: "standard",
      items: ["fishing_rod"],
      conflicts: [],
      description:
        "Skraca czas oczekiwania na branie ryby lub skarbu podczas łowienia wędką.",
    },

    // --- ŁUK I KUSZA ---
    {
      id: "power",
      namePl: "Moc",
      nameEn: "Power",
      maxLevel: 5,
      category: "ranged",
      rarity: "standard",
      items: ["bow"],
      conflicts: [],
      description:
        "Zwiększa obrażenia zadawane przez strzały wystrzelone z łuku.",
    },
    {
      id: "punch",
      namePl: "Uderzenie",
      nameEn: "Punch",
      maxLevel: 2,
      category: "ranged",
      rarity: "standard",
      items: ["bow"],
      conflicts: [],
      description:
        "Zwiększa odrzut celów trafionych strzałą z łuku.",
    },
    {
      id: "flame",
      namePl: "Płomień",
      nameEn: "Flame",
      maxLevel: 1,
      category: "ranged",
      rarity: "standard",
      items: ["bow"],
      conflicts: [],
      description:
        "Wystrzelone strzały płoną, podpalając trafione cele oraz aktywując bloki TNT z dystansu.",
    },
    {
      id: "infinity",
      namePl: "Nieskończoność",
      nameEn: "Infinity",
      maxLevel: 1,
      category: "ranged",
      rarity: "standard",
      items: ["bow"],
      conflicts: ["mending"],
      description:
        "Pozwala strzelać zwykłymi strzałami bez ich zużywania (wymaga co najmniej jednej strzały w ekwipunku; nie dotyczy strzał z efektami).",
    },
    {
      id: "multishot",
      namePl: "Wielostrzał",
      nameEn: "Multishot",
      maxLevel: 1,
      category: "ranged",
      rarity: "standard",
      items: ["crossbow"],
      conflicts: ["piercing"],
      description:
        "Wystrzeliwuje 3 strzały lub rakiety fajerwerkowe jednocześnie w wachlarzu, zużywając tylko jedną sztukę amunicji.",
    },
    {
      id: "piercing",
      namePl: "Przeszycie",
      nameEn: "Piercing",
      maxLevel: 4,
      category: "ranged",
      rarity: "standard",
      items: ["crossbow"],
      conflicts: ["multishot"],
      description:
        "Strzały przebijają kolejne cele na wylot (do 4 na poziomie IV) i ignorują blokowanie tarczą; strzały można potem podnieść.",
    },
    {
      id: "quick_charge",
      namePl: "Szybkie ładowanie",
      nameEn: "Quick Charge",
      maxLevel: 3,
      category: "ranged",
      rarity: "standard",
      items: ["crossbow"],
      conflicts: [],
      description:
        "Skraca czas naciągania cięciwy kuszy o 0,25 sekundy na każdy poziom zaklęcia.",
    },

    // --- TRÓJZĄB ---
    {
      id: "loyalty",
      namePl: "Lojalność",
      nameEn: "Loyalty",
      maxLevel: 3,
      category: "trident",
      rarity: "standard",
      items: ["trident"],
      conflicts: ["riptide"],
      description:
        "Rzucony trójząb automatycznie wraca do dłoni właściciela po uderzeniu w blok lub cel. Można łączyć z Porażeniem.",
    },
    {
      id: "impaling",
      namePl: "Przebicie",
      nameEn: "Impaling",
      maxLevel: 5,
      category: "trident",
      rarity: "standard",
      items: ["trident"],
      conflicts: [],
      description:
        "Zwiększa obrażenia zadawane stworzeniom wodnym (strażnicy, utopce, kałamarnice, ryby, żółwie).",
    },
    {
      id: "riptide",
      namePl: "Torpeda",
      nameEn: "Riptide",
      maxLevel: 3,
      category: "trident",
      rarity: "standard",
      items: ["trident"],
      conflicts: ["loyalty", "channeling"],
      description:
        "Wystrzeliwuje gracza naprzód wraz z trójzębem podczas rzutu w wodzie lub w deszczu (uniemożliwia zwykły rzut).",
    },
    {
      id: "channeling",
      namePl: "Porażenie",
      nameEn: "Channeling",
      maxLevel: 1,
      category: "trident",
      rarity: "standard",
      items: ["trident"],
      conflicts: ["riptide"],
      description:
        "Przywołuje uderzenie pioruna w cel trafiony rzuconym trójzębem podczas burzy pod gołym niebem. Kompatybilne z Lojalnością.",
    },

    // --- PANCERZ ---
    {
      id: "protection",
      namePl: "Ochrona",
      nameEn: "Protection",
      maxLevel: 4,
      category: "armor",
      rarity: "standard",
      items: ["helmet", "chestplate", "leggings", "boots"],
      conflicts: ["fire_protection", "blast_protection", "projectile_protection"],
      description:
        "Uniwersalnie redukuje większość otrzymywanych obrażeń (walka, upadki, ogień, eksplozje, pociski).",
    },
    {
      id: "fire_protection",
      namePl: "Ochrona przed ogniem",
      nameEn: "Fire Protection",
      maxLevel: 4,
      category: "armor",
      rarity: "standard",
      items: ["helmet", "chestplate", "leggings", "boots"],
      conflicts: ["protection", "blast_protection", "projectile_protection"],
      description:
        "Znacznie zmniejsza obrażenia od ognia, lawy i bloków magmy oraz skraca czas palenia się postaci.",
    },
    {
      id: "blast_protection",
      namePl: "Ochrona przed wybuchami",
      nameEn: "Blast Protection",
      maxLevel: 4,
      category: "armor",
      rarity: "standard",
      items: ["helmet", "chestplate", "leggings", "boots"],
      conflicts: ["protection", "fire_protection", "projectile_protection"],
      description:
        "Redukuje obrażenia od eksplozji (Creepery, TNT, kryształy) oraz zmniejsza odrzut wywołany wybuchem.",
    },
    {
      id: "projectile_protection",
      namePl: "Ochrona przed pociskami",
      nameEn: "Projectile Protection",
      maxLevel: 4,
      category: "armor",
      rarity: "standard",
      items: ["helmet", "chestplate", "leggings", "boots"],
      conflicts: ["protection", "fire_protection", "blast_protection"],
      description:
        "Zmniejsza obrażenia zadawane przez strzały, trójzęby, kule ognia Ghastów i inne pociski dystansowe.",
    },
    {
      id: "feather_falling",
      namePl: "Powolne opadanie",
      nameEn: "Feather Falling",
      maxLevel: 4,
      category: "armor",
      rarity: "standard",
      items: ["boots"],
      conflicts: [],
      description:
        "Drastycznie obniża obrażenia od upadku z wysokości oraz obrażenia przy teleportacji perłą Endu.",
    },
    {
      id: "respiration",
      namePl: "Oddychanie",
      nameEn: "Respiration",
      maxLevel: 3,
      category: "armor",
      rarity: "standard",
      items: ["helmet"],
      conflicts: [],
      description:
        "Wydłuża zapas tlenu pod wodą, spowalnia otrzymywanie obrażeń od tonięcia i poprawia widoczność pod powierzchnią.",
    },
    {
      id: "aqua_affinity",
      namePl: "Wydajność pod wodą",
      nameEn: "Aqua Affinity",
      maxLevel: 1,
      category: "armor",
      rarity: "standard",
      items: ["helmet"],
      conflicts: [],
      description:
        "Usuwa karę do prędkości kopania podczas pełnego zanurzenia pod wodą.",
    },
    {
      id: "thorns",
      namePl: "Ciernie",
      nameEn: "Thorns",
      maxLevel: 3,
      category: "armor",
      rarity: "standard",
      items: ["helmet", "chestplate", "leggings", "boots"],
      anvilOnlyItems: ["helmet", "leggings", "boots"],
      conflicts: [],
      description:
        "Odbija część obrażeń z powrotem w atakującego (zarówno w walce wręcz, jak i dystansowej) kosztem większego zużycia zbroi.",
    },
    {
      id: "depth_strider",
      namePl: "Głębinowy wędrowiec",
      nameEn: "Depth Strider",
      maxLevel: 3,
      category: "armor",
      rarity: "standard",
      items: ["boots"],
      conflicts: ["frost_walker"],
      description:
        "Zwiększa szybkość pływania i chodzenia po dnie pod wodą oraz redukuje znoszenie przez prądy wodne.",
    },
    {
      id: "frost_walker",
      namePl: "Mroźny piechur",
      nameEn: "Frost Walker",
      maxLevel: 2,
      category: "armor",
      rarity: "treasure",
      items: ["boots"],
      conflicts: ["depth_strider"],
      description:
        "Zamienia wodę pod stopami gracza w topniejący lód podczas chodzenia i chroni przed obrażeniami od bloków magmy.",
    },
    {
      id: "soul_speed",
      namePl: "Prędkość dusz",
      nameEn: "Soul Speed",
      maxLevel: 3,
      category: "armor",
      rarity: "treasure",
      items: ["boots"],
      conflicts: [],
      description:
        "Przyspiesza poruszanie się po piasku dusz i glebie dusz kosztem dodatkowego zużycia wytrzymałości butów.",
    },
    {
      id: "swift_sneak",
      namePl: "Szybkie skradanie",
      nameEn: "Swift Sneak",
      maxLevel: 3,
      category: "armor",
      rarity: "treasure",
      items: ["leggings"],
      conflicts: [],
      description:
        "Zwiększa szybkość poruszania się w trakcie kucania (skradania).",
    },

    // --- UNIWERSALNE ---
    {
      id: "unbreaking",
      namePl: "Niezniszczalność",
      nameEn: "Unbreaking",
      maxLevel: 3,
      category: "utility",
      rarity: "standard",
      items: [
        "sword",
        "axe",
        "pickaxe",
        "shovel",
        "hoe",
        "bow",
        "crossbow",
        "trident",
        "fishing_rod",
        "shield",
        "shears",
        "flint_and_steel",
        "helmet",
        "chestplate",
        "leggings",
        "boots",
        "elytra",
      ],
      anvilOnlyItems: ["shield", "shears", "flint_and_steel", "elytra"],
      conflicts: [],
      description:
        "Daje szansę na to, że użycie przedmiotu lub przyjęcie ciosu nie obniży jego wytrzymałości (wydłuża żywotność sprzętu).",
    },
    {
      id: "mending",
      namePl: "Naprawa",
      nameEn: "Mending",
      maxLevel: 1,
      category: "utility",
      rarity: "treasure",
      items: [
        "sword",
        "axe",
        "pickaxe",
        "shovel",
        "hoe",
        "bow",
        "crossbow",
        "trident",
        "fishing_rod",
        "shield",
        "shears",
        "flint_and_steel",
        "helmet",
        "chestplate",
        "leggings",
        "boots",
        "elytra",
      ],
      anvilOnlyItems: [
        "sword",
        "axe",
        "pickaxe",
        "shovel",
        "hoe",
        "bow",
        "crossbow",
        "trident",
        "fishing_rod",
        "shield",
        "shears",
        "flint_and_steel",
        "helmet",
        "chestplate",
        "leggings",
        "boots",
        "elytra",
      ],
      conflicts: ["infinity"],
      description:
        "Odnawia wytrzymałość trzymanego lub założonego przedmiotu przy pomocy zbieranych kul doświadczenia (XP).",
    },

    // --- KLĄTWY ---
    {
      id: "curse_of_binding",
      namePl: "Klątwa uwiązania",
      nameEn: "Curse of Binding",
      maxLevel: 1,
      category: "curse",
      rarity: "curse",
      items: ["helmet", "chestplate", "leggings", "boots", "elytra"],
      anvilOnlyItems: ["helmet", "chestplate", "leggings", "boots", "elytra"],
      conflicts: [],
      description:
        "Uniemożliwia zdjęcie założonego elementu pancerza lub elytry aż do jego całkowitego zużycia albo śmierci postaci.",
    },
    {
      id: "curse_of_vanishing",
      namePl: "Klątwa znikania",
      nameEn: "Curse of Vanishing",
      maxLevel: 1,
      category: "curse",
      rarity: "curse",
      items: [
        "sword",
        "axe",
        "pickaxe",
        "shovel",
        "hoe",
        "bow",
        "crossbow",
        "trident",
        "fishing_rod",
        "shield",
        "shears",
        "flint_and_steel",
        "helmet",
        "chestplate",
        "leggings",
        "boots",
        "elytra",
      ],
      anvilOnlyItems: [
        "sword",
        "axe",
        "pickaxe",
        "shovel",
        "hoe",
        "bow",
        "crossbow",
        "trident",
        "fishing_rod",
        "shield",
        "shears",
        "flint_and_steel",
        "helmet",
        "chestplate",
        "leggings",
        "boots",
        "elytra",
      ],
      conflicts: [],
      description:
        "Powoduje natychmiastowe zniknięcie zaklętego przedmiotu w momencie śmierci gracza zamiast upuszczenia go na ziemię.",
    },
  ],
};
