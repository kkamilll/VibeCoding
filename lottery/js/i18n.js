/**
 * i18n.js - Słownik tłumaczeń i obsługa dwujęzyczności (PL / EN)
 */
const TRANSLATIONS = {
  pl: {
    // Nagłówek i Nawigacja
    modeWheel: "Koło Fortuny",
    modeBottle: "Zakręć Butelką",
    modeLottery: "Maszyna Loterii",
    modeCoin: "Orzeł czy Reszka",
    
    // Przyciski aktywacji
    spinCenterBtn: "LOSUJ!",
    btnSpinWheel: "Zakręć kołem",
    btnSpinBottle: "Zakręć butelką",
    btnDrawLottery: "Wylosuj kulę",
    btnFlipCoin: "Rzuć monetą",
    btnShuffle: "Wymieszaj",
    
    // Zakładki
    tabItems: "Elementy",
    tabPresets: "Szablony",
    tabHistory: "Historia",
    tabSettings: "Ustawienia",
    
    // Zakładka 1: Elementy
    inputPlaceholder: "Wpisz nową opcję i naciśnij Enter...",
    btnAdd: "Dodaj",
    btnBulk: "Wklej wiele",
    btnExport: "Eksportuj",
    btnImport: "Importuj",
    btnClearItems: "Wyczyść",
    emptyStateTitle: "Brak elementów do losowania.",
    emptyStateSub: "Wpisz nową opcję powyżej lub wybierz gotowy szablon!",
    
    // Zakładka 2: Szablony
    presetsDesc: "Wybierz gotowy zestaw opcji jednym kliknięciem:",
    presetLunchTitle: "Co na obiad?",
    presetLunchDesc: "Pizza, Burger, Sushi, Kebab, Sałatka...",
    presetYesNoTitle: "Tak czy Nie?",
    presetYesNoDesc: "Tak, Nie, Zdecydowanie Tak, Może jutro...",
    presetChoresTitle: "Kto zmywa naczynia?",
    presetChoresDesc: "Osoba 1, Osoba 2, Osoba 3, Wszyscy razem",
    presetNumbersTitle: "Liczby 1–10",
    presetNumbersDesc: "Losowe numery od 1 do 10",
    presetTruthDareTitle: "Prawda czy Wyzwanie",
    presetTruthDareDesc: "Prawda, Wyzwanie, Pytanie od sąsiada...",
    presetMoviesTitle: "Gatunek filmowy",
    presetMoviesDesc: "Komedia, Horror, Sci-Fi, Akcja, Dramat...",
    
    // Zakładka 3: Historia
    historyTitle: "Wyniki ostatnich losowań",
    btnClearHistory: "Wyczyść historię",
    historyEmptyTitle: "Brak historii losowań",
    historyEmptySub: "Wykonaj losowanie, aby zobaczyć pierwsze wyniki!",
    
    // Zakładka 4: Ustawienia
    labelSpinDuration: "Czas trwania losowania",
    descSpinDuration: "Długość animacji obrotu (3–15 s)",
    labelAutoRemove: "Auto-usuwanie wygranego",
    descAutoRemove: "Automatycznie usuwaj wylosowany element z listy",
    labelSoundEffects: "Efekty dźwiękowe",
    descSoundEffects: "Dźwięki cykania, brzęku monety i fanfary",
    labelTtsEnabled: "Lektor",
    descTtsEnabled: "Czytanie na głos wylosowanego zwycięzcy",
    labelColorPalette: "Motyw kolorów wycinków",
    descColorPalette: "Zestaw barw dla sekcji i elementów",
    paletteVibrant: "Kolorowy",
    paletteRetro: "Retro",
    palettePastel: "Pastelowy",
    paletteGold: "Złoty",
    
    // Modale
    modalBulkTitle: "Lista opcji",
    modalBulkBody: "Wpisz lub wklej elementy (każda nowa linijka to jeden element):",
    bulkPlaceholder: "Ania\nBartek\nCezary\nDariusz...",
    btnCancel: "Anuluj",
    btnSaveBulk: "Zapisz elementy",
    
    winnerTitle: "WYLOSOWANO",
    btnRemoveWinner: "Usuń z listy",
    btnSpinAgain: "Losuj ponownie",
    
    shortcutsTitle: "Skróty klawiszowe",
    shortcutSpin: "losuj w wybranym trybie",
    shortcutClose: "zamknij okno",
    btnClose: "Zamknij",
    
    // Etykiety monety
    coinHeads: "ORZEŁ",
    coinTails: "RESZKA",
    coinHeadsResult: "ORZEŁ 🦅",
    coinTailsResult: "RESZKA 🪙",
    
    // Mowa Lektora
    ttsAnnouncement: "Wylosowano:",

    keySpace: "Spacja",
    emptyCanvas: "Dodaj elementy, aby losować",
    removeItem: "Usuń opcję",
    confirmClear: "Usunąć wszystkie elementy?",
    nothingToExport: "Brak elementów do wyeksportowania.",
    exportName: "elementy_losowania.json",
    fileTooBig: "Plik jest za duży (maks. 512 KB).",
    fileInvalid: "Nie udało się odczytać pliku. Potrzebna jest lista w formacie JSON albo TXT.",
    limitReached: "Lista może mieć najwyżej 200 elementów."
  },
  en: {
    // Header & Nav
    modeWheel: "Wheel of Fortune",
    modeBottle: "Spin the Bottle",
    modeLottery: "Lottery Machine",
    modeCoin: "Heads or Tails",
    
    // Activation Buttons
    spinCenterBtn: "SPIN!",
    btnSpinWheel: "Spin the wheel",
    btnSpinBottle: "Spin the bottle",
    btnDrawLottery: "Draw a ball",
    btnFlipCoin: "Flip the coin",
    btnShuffle: "Shuffle",
    
    // Tabs
    tabItems: "Items",
    tabPresets: "Presets",
    tabHistory: "History",
    tabSettings: "Settings",
    
    // Tab 1: Items
    inputPlaceholder: "Type a new option and press Enter...",
    btnAdd: "Add",
    btnBulk: "Bulk Edit",
    btnExport: "Export",
    btnImport: "Import",
    btnClearItems: "Clear",
    emptyStateTitle: "No items to draw.",
    emptyStateSub: "Type a new option above or select a ready preset!",
    
    // Tab 2: Presets
    presetsDesc: "Choose a ready preset option set with one click:",
    presetLunchTitle: "What's for Lunch?",
    presetLunchDesc: "Pizza, Burger, Sushi, Kebab, Salad...",
    presetYesNoTitle: "Yes or No?",
    presetYesNoDesc: "Yes, No, Definitely Yes, Maybe Tomorrow...",
    presetChoresTitle: "Who does the dishes?",
    presetChoresDesc: "Person 1, Person 2, Person 3, Everyone together",
    presetNumbersTitle: "Numbers 1–10",
    presetNumbersDesc: "Random numbers from 1 to 10",
    presetTruthDareTitle: "Truth or Dare",
    presetTruthDareDesc: "Truth, Dare, Neighbor Question...",
    presetMoviesTitle: "Movie Genre",
    presetMoviesDesc: "Comedy, Horror, Sci-Fi, Action, Drama...",
    
    // Tab 3: History
    historyTitle: "Recent Draw Results",
    btnClearHistory: "Clear History",
    historyEmptyTitle: "No draw history",
    historyEmptySub: "Make a spin to see your first results!",
    
    // Tab 4: Settings
    labelSpinDuration: "Spin Duration",
    descSpinDuration: "Rotation animation length (3–15 s)",
    labelAutoRemove: "Auto-remove winner",
    descAutoRemove: "Automatically remove drawn item from the list",
    labelSoundEffects: "Sound Effects",
    descSoundEffects: "Tick, coin flip, and fanfare sounds",
    labelTtsEnabled: "Voice narrator",
    descTtsEnabled: "Read winner name out loud",
    labelColorPalette: "Slice Color Theme",
    descColorPalette: "Color palette for sections and items",
    paletteVibrant: "Colorful",
    paletteRetro: "Retro",
    palettePastel: "Pastel",
    paletteGold: "Gold",
    
    // Modals
    modalBulkTitle: "Option list",
    modalBulkBody: "Type or paste items (each line is one item):",
    bulkPlaceholder: "Alice\nBob\nCharlie\nDavid...",
    btnCancel: "Cancel",
    btnSaveBulk: "Save Items",
    
    winnerTitle: "WINNER",
    btnRemoveWinner: "Remove from the list",
    btnSpinAgain: "Draw again",
    
    shortcutsTitle: "Keyboard Shortcuts",
    shortcutSpin: "draw in the active mode",
    shortcutClose: "close the window",
    btnClose: "Close",
    
    // Coin Labels
    coinHeads: "HEADS",
    coinTails: "TAILS",
    coinHeadsResult: "HEADS 🦅",
    coinTailsResult: "TAILS 🪙",
    
    // TTS speech
    ttsAnnouncement: "The winner is:",

    keySpace: "Space",
    emptyCanvas: "Add items to start drawing",
    removeItem: "Remove option",
    confirmClear: "Remove all items?",
    nothingToExport: "There are no items to export.",
    exportName: "draw_items.json",
    fileTooBig: "The file is too large (max 512 KB).",
    fileInvalid: "Could not read the file. A JSON or TXT list is needed.",
    limitReached: "The list can hold up to 200 items."
  }
};

const PRESETS = {
  pl: {
    lunch: ['Pizza 🍕', 'Burger 🍔', 'Sushi 🍣', 'Kebab 🥙', 'Sałatka 🥗', 'Tacos 🌮', 'Makaron 🍝', 'Ramen 🍜'],
    yesno: ['Tak! ✅', 'Nie ❌', 'Zdecydowanie tak! 🌟', 'Może jutro ⏳', 'Zapytaj ponownie ❓', 'Zrób to! 🚀'],
    chores: ['Osoba 1 👤', 'Osoba 2 👤', 'Osoba 3 👤', 'Wszyscy razem 🤝'],
    numbers: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    'truth-dare': ['Prawda 🤫', 'Wyzwanie ⚡', 'Prawda 🤫', 'Wyzwanie ⚡', 'Pytanie od sąsiada ❓', 'Podwójne wyzwanie 🔥'],
    movies: ['Komedia 🎭', 'Horror 👻', 'Sci-Fi 🚀', 'Akcja 💥', 'Dramat 🎬', 'Animacja 🎨', 'Dokument 📹']
  },
  en: {
    lunch: ['Pizza 🍕', 'Burger 🍔', 'Sushi 🍣', 'Kebab 🥙', 'Salad 🥗', 'Tacos 🌮', 'Pasta 🍝', 'Ramen 🍜'],
    yesno: ['Yes! ✅', 'No ❌', 'Definitely yes! 🌟', 'Maybe tomorrow ⏳', 'Ask again ❓', 'Do it! 🚀'],
    chores: ['Person 1 👤', 'Person 2 👤', 'Person 3 👤', 'Everyone together 🤝'],
    numbers: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    'truth-dare': ['Truth 🤫', 'Dare ⚡', 'Truth 🤫', 'Dare ⚡', 'Question from a neighbor ❓', 'Double dare 🔥'],
    movies: ['Comedy 🎭', 'Horror 👻', 'Sci-Fi 🚀', 'Action 💥', 'Drama 🎬', 'Animation 🎨', 'Documentary 📹']
  }
};

window.i18n = {
  get lang() { return VibeLang.current; },
  t(key) { return TRANSLATIONS[this.lang][key] || key; },
  presets(lang = this.lang) { return PRESETS[lang]; },
  apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.t(el.dataset.i18nPlaceholder);
    });
  }
};
