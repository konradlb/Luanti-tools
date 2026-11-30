import { ENCHANT_DB } from "./data.js";

/**
 * Normalizes strings for accent-insensitive Polish/English search
 * (e.g. "ostrosc" -> matches "Ostrość", "trojzab" -> matches "Trójząb").
 */
function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toRoman(num) {
  const map = ["", "I", "II", "III", "IV", "V"];
  return map[num] || String(num);
}

function formatLevelRange(maxLevel) {
  return maxLevel > 1 ? `I–${toRoman(maxLevel)}` : "I";
}

function renderItemSvg(item) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${item.iconPath}</svg>`;
}

// Build fast lookup maps and guarantee symmetric conflict relations
const itemById = new Map(ENCHANT_DB.items.map((item) => [item.id, item]));
const enchantById = new Map(ENCHANT_DB.enchantments.map((enc) => [enc.id, enc]));
const categoryById = new Map(ENCHANT_DB.categories.map((cat) => [cat.id, cat]));

const conflictMap = new Map();
for (const enc of ENCHANT_DB.enchantments) {
  if (!conflictMap.has(enc.id)) {
    conflictMap.set(enc.id, new Set());
  }
  for (const targetId of enc.conflicts || []) {
    conflictMap.get(enc.id).add(targetId);
    if (!conflictMap.has(targetId)) {
      conflictMap.set(targetId, new Set());
    }
    conflictMap.get(targetId).add(enc.id);
  }
}

// Precompute searchable text per item and enchantment
const itemSearchIndex = new Map();
for (const item of ENCHANT_DB.items) {
  const base = [item.namePl, item.nameEn, ...(item.aliases || [])].join(" ");
  itemSearchIndex.set(item.id, normalizeText(base));
}

const enchantSearchIndex = new Map();
for (const enc of ENCHANT_DB.enchantments) {
  const itemNames = enc.items
    .map((id) => itemById.get(id))
    .filter(Boolean)
    .map((it) => `${it.namePl} ${it.nameEn}`)
    .join(" ");
  const text = `${enc.namePl} ${enc.nameEn} ${enc.description} ${itemNames}`;
  enchantSearchIndex.set(enc.id, normalizeText(text));
}

function getEnchantsForItem(itemId) {
  return ENCHANT_DB.enchantments.filter((enc) => enc.items.includes(itemId));
}

function getConflicts(enchantId) {
  return Array.from(conflictMap.get(enchantId) || [])
    .map((id) => enchantById.get(id))
    .filter(Boolean);
}

// Application State
const state = {
  mode: "items", // "items" | "enchantments"
  searchQuery: "",
  selectedItemId: "sword",
  selectedEnchantId: "sharpness",
  enchantCategory: "all",
  itemWorkbenchFilter: "all", // "all" | "compatible" | "no-curses"
  selectedSetByItem: new Map(),
  copiedTimeoutId: null,
  justCopied: false,
};

function getSelectedSet(itemId) {
  if (!state.selectedSetByItem.has(itemId)) {
    state.selectedSetByItem.set(itemId, new Set());
  }
  return state.selectedSetByItem.get(itemId);
}

// DOM References
const workspaceEl = document.getElementById("workspace");
const searchInputEl = document.getElementById("global-search");
const searchClearEl = document.getElementById("search-clear");
const footerStatsEl = document.getElementById("footer-stats");
const modeTabEls = document.querySelectorAll(".mode-tab");
const brandResetEl = document.getElementById("brand-reset");

function renderFooterStats() {
  if (!footerStatsEl) return;
  footerStatsEl.textContent = `${ENCHANT_DB.items.length} przedmiotów · ${ENCHANT_DB.enchantments.length} zaklęć`;
}

function updateTopBarUI() {
  modeTabEls.forEach((btn) => {
    const isActive = btn.dataset.mode === state.mode;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  if (searchClearEl) {
    searchClearEl.hidden = state.searchQuery.length === 0;
  }
}

function renderRarityAndSourceMeta(enc, itemId = null) {
  const parts = [];
  const cat = categoryById.get(enc.category);
  if (cat) {
    parts.push(`<span>${escapeHtml(cat.label)}</span>`);
  }
  if (enc.rarity === "treasure") {
    parts.push(`<span class="meta-treasure">Skarb (księga / handel / łup)</span>`);
  } else if (enc.rarity === "curse") {
    parts.push(`<span class="meta-curse">Klątwa</span>`);
  }
  if (itemId && Array.isArray(enc.anvilOnlyItems) && enc.anvilOnlyItems.includes(itemId)) {
    parts.push(`<span class="meta-anvil">Tylko kowadło / księga</span>`);
  }
  return parts.join('<span aria-hidden="true">·</span>');
}

// ============================================================================
// MODE 1: Wybierz przedmiot + Conflict Checker
// ============================================================================

function renderItemsMode() {
  const q = normalizeText(state.searchQuery.trim());

  // Determine which items match search (directly or via their enchantments)
  const matchingItems = ENCHANT_DB.items.filter((item) => {
    if (!q) return true;
    if ((itemSearchIndex.get(item.id) || "").includes(q)) return true;
    const itemEnchants = getEnchantsForItem(item.id);
    return itemEnchants.some((enc) =>
      normalizeText(`${enc.namePl} ${enc.nameEn}`).includes(q)
    );
  });

  // Resolve active item (fallback to first matching item if current is filtered out)
  let activeItem = itemById.get(state.selectedItemId);
  if (matchingItems.length > 0 && !matchingItems.some((it) => it.id === state.selectedItemId)) {
    activeItem = matchingItems[0];
  } else if (matchingItems.length === 0) {
    activeItem = null;
  }

  // Left Panel: Item Tiles grouped logically
  const groupsHtml = ENCHANT_DB.itemGroups
    .map((group) => {
      const groupItems = matchingItems.filter((it) => it.group === group.id);
      if (groupItems.length === 0) return "";
      const tilesHtml = groupItems
        .map((item) => {
          const isSelected = activeItem && activeItem.id === item.id;
          const itemMatchesDirect = q && (itemSearchIndex.get(item.id) || "").includes(q);
          const enchantMatchOnly = q && !itemMatchesDirect;
          const classes = [
            "item-tile",
            isSelected ? "is-selected" : "",
            enchantMatchOnly ? "is-highlighted" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return `
            <button
              type="button"
              class="${classes}"
              data-action="select-item"
              data-item-id="${escapeHtml(item.id)}"
              aria-pressed="${String(Boolean(isSelected))}"
            >
              <span class="item-tile-icon">${renderItemSvg(item)}</span>
              <span class="item-tile-name">${escapeHtml(item.namePl)}</span>
              <span class="item-tile-en">${escapeHtml(item.nameEn)}</span>
            </button>
          `;
        })
        .join("");

      return `
        <div class="item-group">
          <h3 class="item-group-label">${escapeHtml(group.label)}</h3>
          <div class="item-grid">${tilesHtml}</div>
        </div>
      `;
    })
    .join("");

  const leftPanelHtml = `
    <section class="panel" aria-label="Lista przedmiotów">
      <div class="panel-header">
        <h2 class="panel-title">Wybierz przedmiot</h2>
        <span class="panel-count tabular">${matchingItems.length}/${ENCHANT_DB.items.length}</span>
      </div>
      ${
        matchingItems.length > 0
          ? `<div class="item-groups">${groupsHtml}</div>`
          : `<div class="empty-state">
               <p>Brak przedmiotów pasujących do „${escapeHtml(state.searchQuery)}”.</p>
               <button type="button" class="btn" data-action="clear-search">Wyczyść szukanie</button>
             </div>`
      }
    </section>
  `;

  // Right Panel: Item Workbench & Conflict Checker
  let rightPanelHtml = "";
  if (!activeItem) {
    rightPanelHtml = `
      <section class="panel" aria-label="Szczegóły zaklęć przedmiotu">
        <div class="empty-state">
          <p>Wybierz przedmiot z listy obok, aby zobaczyć pasujące zaklęcia i sprawdzić konflikty.</p>
        </div>
      </section>
    `;
  } else {
    const allItemEnchants = getEnchantsForItem(activeItem.id);
    const selectedSet = getSelectedSet(activeItem.id);

    // Filter enchants for workbench view
    const visibleEnchants = allItemEnchants.filter((enc) => {
      if (state.itemWorkbenchFilter === "no-curses" && enc.rarity === "curse") {
        return false;
      }
      if (state.itemWorkbenchFilter === "compatible") {
        const isChecked = selectedSet.has(enc.id);
        if (!isChecked) {
          const conflictingActive = getConflicts(enc.id).some((c) => selectedSet.has(c.id));
          if (conflictingActive) return false;
        }
      }
      return true;
    });

    const selectedEnchantsList = allItemEnchants.filter((enc) => selectedSet.has(enc.id));
    const hasSelection = selectedEnchantsList.length > 0;

    const summaryText = selectedEnchantsList
      .map((enc) => `${enc.namePl} ${toRoman(enc.maxLevel)}`)
      .join(" · ");

    const enchantsHtml = visibleEnchants
      .map((enc) => {
        const isChecked = selectedSet.has(enc.id);
        const allConflicts = getConflicts(enc.id);
        const activeConflicts = !isChecked
          ? allConflicts.filter((c) => selectedSet.has(c.id))
          : [];
        const isConflicted = activeConflicts.length > 0;
        const isSearchMatch =
          q && normalizeText(`${enc.namePl} ${enc.nameEn}`).includes(q);

        const rowClasses = [
          "enchant-row",
          isChecked ? "is-checked" : "",
          isConflicted ? "is-conflicted" : "",
          isSearchMatch ? "is-search-match" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const checkIcon = isChecked
          ? `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>`
          : "";

        const conflictAlertHtml = isConflicted
          ? `<p class="enchant-conflict-alert" role="status">
               <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L1 21h22L12 2zm1 14h-2v2h2v-2zm0-6h-2v4h2v-4z" fill="currentColor"/></svg>
               <span>Konflikt z wybranym zaklęciem: ${activeConflicts
                 .map((c) => `${escapeHtml(c.namePl)} (${escapeHtml(c.nameEn)})`)
                 .join(", ")}</span>
             </p>`
          : allConflicts.length > 0
            ? `<p class="enchant-conflicts-note">Wyklucza się z: ${allConflicts
                .map((c) => `${escapeHtml(c.namePl)} (${escapeHtml(c.nameEn)})`)
                .join(", ")}</p>`
            : "";

        return `
          <article class="${rowClasses}">
            <button
              type="button"
              class="enchant-check-btn ${isChecked ? "is-checked" : ""}"
              data-action="toggle-enchant"
              data-item-id="${escapeHtml(activeItem.id)}"
              data-enchant-id="${escapeHtml(enc.id)}"
              aria-pressed="${String(isChecked)}"
              aria-label="${
                isChecked
                  ? `Usuń ${escapeHtml(enc.namePl)} z zestawu`
                  : `Dodaj ${escapeHtml(enc.namePl)} do zestawu`
              }"
              ${isConflicted ? "disabled" : ""}
            >
              ${checkIcon}
            </button>

            <div class="enchant-body">
              <div class="enchant-top">
                <h3 class="enchant-name">${escapeHtml(enc.namePl)} (${escapeHtml(enc.nameEn)})</h3>
                <div class="enchant-meta">${renderRarityAndSourceMeta(enc, activeItem.id)}</div>
              </div>
              <p class="enchant-desc">${escapeHtml(enc.description)}</p>
              ${conflictAlertHtml}
            </div>

            <div class="enchant-level-col">
              <span class="enchant-level" title="Maksymalny poziom">Maks. ${escapeHtml(
                formatLevelRange(enc.maxLevel)
              )}</span>
              <button
                type="button"
                class="enchant-inspect-link"
                data-action="inspect-enchant"
                data-enchant-id="${escapeHtml(enc.id)}"
              >
                Gdzie pasuje?
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    rightPanelHtml = `
      <section class="panel" aria-label="Zaklęcia dla przedmiotu ${escapeHtml(activeItem.namePl)}">
        <div class="detail-header">
          <div class="detail-identity">
            <div class="detail-icon-box">${renderItemSvg(activeItem)}</div>
            <div>
              <h1 class="detail-title">${escapeHtml(activeItem.namePl)} (${escapeHtml(
                activeItem.nameEn
              )})</h1>
              <p class="detail-subtitle">
                <span class="tabular">${allItemEnchants.length} pasujących zaklęć</span>
                <span aria-hidden="true">·</span>
                <span>Symulator zestawu i konfliktów</span>
              </p>
            </div>
          </div>

          <div class="detail-actions">
            <button
              type="button"
              class="btn btn-primary"
              data-action="copy-build"
              data-item-id="${escapeHtml(activeItem.id)}"
              ${hasSelection ? "" : "disabled"}
            >
              ${state.justCopied ? "Skopiowano!" : "Kopiuj zestaw"}
            </button>
            <button
              type="button"
              class="btn"
              data-action="clear-build"
              data-item-id="${escapeHtml(activeItem.id)}"
              ${hasSelection ? "" : "disabled"}
            >
              Wyczyść
            </button>
          </div>
        </div>

        <div class="build-summary ${hasSelection ? "has-selection" : ""}" aria-live="polite">
          <div class="build-summary-head">
            <span class="build-summary-label">
              ${
                hasSelection
                  ? `Twój zestaw (${selectedEnchantsList.length} wybranych)`
                  : "Twój zestaw zaklęć"
              }
            </span>
          </div>
          ${
            hasSelection
              ? `<p class="build-summary-list">${escapeHtml(summaryText)}</p>`
              : `<p class="build-summary-empty">Zaznacz zaklęcia poniżej, aby zbudować idealny zestaw — wykluczające się zaklęcia zostaną automatycznie zablokowane.</p>`
          }
        </div>

        <div class="workbench-controls">
          <div class="filter-group" role="group" aria-label="Filtr listy zaklęć przedmiotu">
            <button
              type="button"
              class="filter-btn ${state.itemWorkbenchFilter === "all" ? "is-active" : ""}"
              data-action="set-workbench-filter"
              data-filter="all"
            >
              Wszystkie (${allItemEnchants.length})
            </button>
            <button
              type="button"
              class="filter-btn ${state.itemWorkbenchFilter === "compatible" ? "is-active" : ""}"
              data-action="set-workbench-filter"
              data-filter="compatible"
            >
              Bez konfliktów
            </button>
            <button
              type="button"
              class="filter-btn ${state.itemWorkbenchFilter === "no-curses" ? "is-active" : ""}"
              data-action="set-workbench-filter"
              data-filter="no-curses"
            >
              Bez klątw
            </button>
          </div>
        </div>

        <div class="enchant-list">
          ${
            visibleEnchants.length > 0
              ? enchantsHtml
              : `<div class="empty-state"><p>Brak zaklęć spełniających wybrane kryteria filtra.</p></div>`
          }
        </div>
      </section>
    `;
  }

  workspaceEl.innerHTML = `<div class="split-layout">${leftPanelHtml}${rightPanelHtml}</div>`;
}

// ============================================================================
// MODE 2: Wybierz zaklęcie (Directory & Item Compatibility Inspector)
// ============================================================================

function renderEnchantmentsMode() {
  const q = normalizeText(state.searchQuery.trim());

  const filteredEnchants = ENCHANT_DB.enchantments.filter((enc) => {
    if (state.enchantCategory !== "all" && enc.category !== state.enchantCategory) {
      return false;
    }
    if (!q) return true;
    return (enchantSearchIndex.get(enc.id) || "").includes(q);
  });

  let activeEnchant = enchantById.get(state.selectedEnchantId);
  if (
    filteredEnchants.length > 0 &&
    !filteredEnchants.some((e) => e.id === state.selectedEnchantId)
  ) {
    activeEnchant = filteredEnchants[0];
  } else if (filteredEnchants.length === 0) {
    activeEnchant = null;
  }

  const categoryButtonsHtml = ENCHANT_DB.categories
    .map(
      (cat) => `
        <button
          type="button"
          class="cat-btn ${state.enchantCategory === cat.id ? "is-active" : ""}"
          data-action="set-category"
          data-category="${escapeHtml(cat.id)}"
        >
          ${escapeHtml(cat.label)}
        </button>
      `
    )
    .join("");

  const directoryHtml = filteredEnchants
    .map((enc) => {
      const isSelected = activeEnchant && activeEnchant.id === enc.id;
      return `
        <button
          type="button"
          class="enchant-dir-item ${isSelected ? "is-selected" : ""}"
          data-action="select-enchant"
          data-enchant-id="${escapeHtml(enc.id)}"
          aria-pressed="${String(Boolean(isSelected))}"
        >
          <span class="enchant-dir-names">
            <span class="enchant-dir-pl">${escapeHtml(enc.namePl)}</span>
            <span class="enchant-dir-en">${escapeHtml(enc.nameEn)}</span>
          </span>
          <span class="enchant-dir-lvl">${escapeHtml(formatLevelRange(enc.maxLevel))}</span>
        </button>
      `;
    })
    .join("");

  const leftPanelHtml = `
    <section class="panel" aria-label="Katalog zaklęć">
      <div class="panel-header">
        <h2 class="panel-title">Wybierz zaklęcie</h2>
        <span class="panel-count tabular">${filteredEnchants.length}/${ENCHANT_DB.enchantments.length}</span>
      </div>
      <div class="category-bar" role="group" aria-label="Filtr kategorii zaklęć">
        ${categoryButtonsHtml}
      </div>
      ${
        filteredEnchants.length > 0
          ? `<div class="enchant-directory-list">${directoryHtml}</div>`
          : `<div class="empty-state">
               <p>Brak zaklęć pasujących do kryteriów wyszukiwania.</p>
               <button type="button" class="btn" data-action="reset-enchant-filters">Resetuj filtry</button>
             </div>`
      }
    </section>
  `;

  let rightPanelHtml = "";
  if (!activeEnchant) {
    rightPanelHtml = `
      <section class="panel" aria-label="Szczegóły zaklęcia">
        <div class="empty-state">
          <p>Wybierz zaklęcie z listy, aby sprawdzić kompatybilne przedmioty i wykluczenia.</p>
        </div>
      </section>
    `;
  } else {
    const compatibleItems = activeEnchant.items
      .map((id) => itemById.get(id))
      .filter(Boolean);
    const anvilOnlySet = new Set(activeEnchant.anvilOnlyItems || []);
    const conflicts = getConflicts(activeEnchant.id);

    const itemsGridHtml = compatibleItems
      .map((item) => {
        const isAnvilOnly = anvilOnlySet.has(item.id);
        return `
          <button
            type="button"
            class="compatible-item-card ${isAnvilOnly ? "is-anvil-only" : ""}"
            data-action="jump-to-item"
            data-item-id="${escapeHtml(item.id)}"
            data-enchant-id="${escapeHtml(activeEnchant.id)}"
            title="Otwórz przedmiot w symulatorze konfliktów"
          >
            ${renderItemSvg(item)}
            <span class="compatible-item-text">
              <span class="compatible-item-pl">${escapeHtml(item.namePl)}</span>
              <span class="compatible-item-note">
                ${escapeHtml(item.nameEn)}${isAnvilOnly ? " · kowadło" : ""}
              </span>
            </span>
          </button>
        `;
      })
      .join("");

    const conflictsHtml =
      conflicts.length > 0
        ? `<div class="conflict-cards-list">
             ${conflicts
               .map(
                 (c) => `
                   <button
                     type="button"
                     class="conflict-link-card"
                     data-action="select-enchant"
                     data-enchant-id="${escapeHtml(c.id)}"
                   >
                     <span class="conflict-link-name">${escapeHtml(c.namePl)} (${escapeHtml(
                       c.nameEn
                     )})</span>
                     <span class="conflict-link-hint">Maks. ${escapeHtml(
                       formatLevelRange(c.maxLevel)
                     )} · Kliknij, aby podejrzeć</span>
                   </button>
                 `
               )
               .join("")}
           </div>`
        : `<p class="build-summary-empty">Brak konfliktów — to zaklęcie można łączyć ze wszystkimi innymi zaklęciami dostępnymi dla poniższych przedmiotów.</p>`;

    rightPanelHtml = `
      <section class="panel" aria-label="Inspektor zaklęcia ${escapeHtml(activeEnchant.namePl)}">
        <div class="detail-header">
          <div>
            <h1 class="detail-title">${escapeHtml(activeEnchant.namePl)} (${escapeHtml(
              activeEnchant.nameEn
            )})</h1>
            <p class="detail-subtitle">
              <span class="enchant-level">Maks. poziom: ${escapeHtml(
                formatLevelRange(activeEnchant.maxLevel)
              )}</span>
              <span aria-hidden="true">·</span>
              ${renderRarityAndSourceMeta(activeEnchant)}
            </p>
          </div>
        </div>

        <p class="enchant-desc" style="margin-top: 16px; font-size: 1rem;">
          ${escapeHtml(activeEnchant.description)}
        </p>

        <div class="inspector-section">
          <h2 class="inspector-section-title">
            Pasujące przedmioty (${compatibleItems.length}) — kliknij, aby otworzyć w symulatorze
          </h2>
          <div class="compatible-items-grid">${itemsGridHtml}</div>
        </div>

        <div class="inspector-section">
          <h2 class="inspector-section-title">
            Wykluczające się zaklęcia (${conflicts.length})
          </h2>
          ${conflictsHtml}
        </div>
      </section>
    `;
  }

  workspaceEl.innerHTML = `<div class="split-layout">${leftPanelHtml}${rightPanelHtml}</div>`;
}

// ============================================================================
// Master Render & Event Delegation
// ============================================================================

function render() {
  updateTopBarUI();
  if (state.mode === "items") {
    renderItemsMode();
  } else {
    renderEnchantmentsMode();
  }
}

async function copyBuildToClipboard(itemId) {
  const item = itemById.get(itemId);
  const selectedSet = getSelectedSet(itemId);
  if (!item || selectedSet.size === 0) return;

  const enchants = getEnchantsForItem(itemId)
    .filter((enc) => selectedSet.has(enc.id))
    .map((enc) => `${enc.namePl} ${toRoman(enc.maxLevel)} (${enc.nameEn})`);

  const payload = `${item.namePl} (${item.nameEn}): ${enchants.join(", ")}`;

  try {
    await navigator.clipboard.writeText(payload);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = payload;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  }

  state.justCopied = true;
  if (state.copiedTimeoutId) {
    clearTimeout(state.copiedTimeoutId);
  }
  render();
  state.copiedTimeoutId = setTimeout(() => {
    state.justCopied = false;
    render();
  }, 1800);
}

// Mode tab listeners
modeTabEls.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextMode = btn.dataset.mode;
    if (nextMode && nextMode !== state.mode) {
      state.mode = nextMode;
      render();
    }
  });
});

// Brand click resets search and returns to default mode
if (brandResetEl) {
  brandResetEl.addEventListener("click", (event) => {
    event.preventDefault();
    state.mode = "items";
    state.searchQuery = "";
    if (searchInputEl) searchInputEl.value = "";
    render();
  });
}

// Live search listener
if (searchInputEl) {
  searchInputEl.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    render();
  });
}

if (searchClearEl) {
  searchClearEl.addEventListener("click", () => {
    state.searchQuery = "";
    if (searchInputEl) {
      searchInputEl.value = "";
      searchInputEl.focus();
    }
    render();
  });
}

// Keyboard shortcuts: "/" focuses search, "Escape" clears search
document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    document.activeElement !== searchInputEl &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();
    searchInputEl?.focus();
    searchInputEl?.select();
  } else if (event.key === "Escape") {
    if (state.searchQuery.length > 0) {
      state.searchQuery = "";
      if (searchInputEl) searchInputEl.value = "";
      render();
    } else if (document.activeElement === searchInputEl) {
      searchInputEl.blur();
    }
  }
});

// Delegated workspace click handler
workspaceEl.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;

  switch (action) {
    case "select-item": {
      state.selectedItemId = target.dataset.itemId;
      state.justCopied = false;
      render();
      break;
    }

    case "toggle-enchant": {
      const { itemId, enchantId } = target.dataset;
      if (!itemId || !enchantId) return;
      const set = getSelectedSet(itemId);
      if (set.has(enchantId)) {
        set.delete(enchantId);
      } else {
        const hasConflict = getConflicts(enchantId).some((c) => set.has(c.id));
        if (!hasConflict) {
          set.add(enchantId);
        }
      }
      state.justCopied = false;
      render();
      break;
    }

    case "clear-build": {
      const { itemId } = target.dataset;
      if (itemId) {
        getSelectedSet(itemId).clear();
        state.justCopied = false;
        render();
      }
      break;
    }

    case "copy-build": {
      const { itemId } = target.dataset;
      if (itemId) {
        copyBuildToClipboard(itemId);
      }
      break;
    }

    case "set-workbench-filter": {
      state.itemWorkbenchFilter = target.dataset.filter || "all";
      render();
      break;
    }

    case "inspect-enchant": {
      const { enchantId } = target.dataset;
      if (enchantId) {
        state.mode = "enchantments";
        state.enchantCategory = "all";
        state.selectedEnchantId = enchantId;
        state.searchQuery = "";
        if (searchInputEl) searchInputEl.value = "";
        render();
      }
      break;
    }

    case "set-category": {
      state.enchantCategory = target.dataset.category || "all";
      render();
      break;
    }

    case "select-enchant": {
      const { enchantId } = target.dataset;
      if (enchantId) {
        state.selectedEnchantId = enchantId;
        render();
      }
      break;
    }

    case "jump-to-item": {
      const { itemId, enchantId } = target.dataset;
      if (itemId) {
        state.mode = "items";
        state.selectedItemId = itemId;
        state.searchQuery = "";
        if (searchInputEl) searchInputEl.value = "";
        if (enchantId) {
          const set = getSelectedSet(itemId);
          const hasConflict = getConflicts(enchantId).some((c) => set.has(c.id));
          if (!hasConflict) {
            set.add(enchantId);
          }
        }
        render();
      }
      break;
    }

    case "clear-search": {
      state.searchQuery = "";
      if (searchInputEl) searchInputEl.value = "";
      render();
      break;
    }

    case "reset-enchant-filters": {
      state.enchantCategory = "all";
      state.searchQuery = "";
      if (searchInputEl) searchInputEl.value = "";
      render();
      break;
    }

    default:
      break;
  }
});

// Initial Boot
renderFooterStats();
render();
