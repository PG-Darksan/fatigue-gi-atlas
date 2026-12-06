/* ==========================================================================
   疲れにくい身体をつくる食材ガイド＆食材別GI値大辞典 (Fatigue & GI Atlas)
   メイン UI・検索・フィルター・詳細モーダル・クイズ制御
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.FATIGUE_GI_DATA;
  if (!DATA) return;

  const foodsById = new Map(DATA.FOODS_DATA.map((f) => [f.id, f]));
  const catLabelMap = new Map(DATA.FOOD_CATEGORIES.map((c) => [c.id, c.label]));

  // Utilities
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeText(str) {
    // Convert Katakana to Hiragana for frictionless Japanese search
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  }

  function renderStars(score) {
    const filled = "★".repeat(score);
    const empty = "☆".repeat(Math.max(0, 5 - score));
    return `<span class="stars" aria-label="抗疲労おすすめ度 5段階中${score}">${filled}${empty}</span>`;
  }

  function giBadgeHtml(food) {
    if (food.zeroCarb) {
      return `<span class="gi-badge gi-badge-low">低GI · 糖質ほぼ0</span>`;
    }
    if (food.giLevel === "low") {
      return `<span class="gi-badge gi-badge-low">低GI · ${food.gi}</span>`;
    }
    if (food.giLevel === "mid") {
      return `<span class="gi-badge gi-badge-mid">中GI · ${food.gi}</span>`;
    }
    return `<span class="gi-badge gi-badge-high">高GI · ${food.gi}</span>`;
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2600);
  }

  // =========================================================================
  // 1. Theme Toggle & Mobile Navigation
  // =========================================================================
  function initThemeAndNav() {
    const btn = document.getElementById("theme-toggle-btn");
    const moon = document.getElementById("theme-icon-moon");
    const sun = document.getElementById("theme-icon-sun");
    const THEME_KEY = "fatigue_gi_atlas_theme_v1";

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (moon && sun) {
        moon.hidden = theme === "dark";
        sun.hidden = theme !== "dark";
      }
      document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
    }

    let initial = "light";
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") {
        initial = saved;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        initial = "dark";
      }
    } catch (_) {
      // ignore storage restrictions
    }
    applyTheme(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = cur === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          window.localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
      });
    }

    // Mobile drawer
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      drawer.addEventListener("click", (e) => {
        if (e.target.tagName === "A") {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  // =========================================================================
  // 2. Hero Instant GI Quick Search
  // =========================================================================
  function initHeroQuickSearch(openDetailModal) {
    const input = document.getElementById("hero-gi-search");
    const dropdown = document.getElementById("hero-quick-results");
    const goBtn = document.getElementById("hero-search-go-btn");
    if (!input || !dropdown) return;

    function updateDropdown() {
      const q = normalizeText(input.value);
      if (!q) {
        dropdown.hidden = true;
        dropdown.innerHTML = "";
        return;
      }
      const matches = DATA.FOODS_DATA.filter((f) => {
        const hay = normalizeText(`${f.name} ${f.kana} ${f.nutrients.join(" ")}`);
        return hay.includes(q);
      }).slice(0, 6);

      if (matches.length === 0) {
        dropdown.innerHTML = `<div style="padding:12px 16px;font-size:0.84rem;color:var(--ink-muted);">一致する食材が見つかりませんでした（例：玄米、白米、そば、納豆、鶏むね肉）</div>`;
        dropdown.hidden = false;
        return;
      }

      dropdown.innerHTML = matches
        .map(
          (f) => `
            <button type="button" class="hero-quick-item" data-quick-food="${f.id}">
              <div>
                <div class="hero-quick-name">${escapeHtml(f.name)}</div>
                <div class="hero-quick-meta">${escapeHtml(catLabelMap.get(f.category) || "")} ・ GL ${f.gl} ・ ${escapeHtml(f.nutrients.slice(0, 2).join(" / "))}</div>
              </div>
              ${giBadgeHtml(f)}
            </button>
          `
        )
        .join("");
      dropdown.hidden = false;
    }

    input.addEventListener("input", updateDropdown);
    input.addEventListener("focus", updateDropdown);

    dropdown.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick-food]");
      if (!btn) return;
      const id = btn.getAttribute("data-quick-food");
      dropdown.hidden = true;
      openDetailModal(id);
    });

    if (goBtn) {
      goBtn.addEventListener("click", () => {
        const dbInput = document.getElementById("db-search-input");
        if (dbInput) {
          dbInput.value = input.value;
          dbInput.dispatchEvent(new Event("input"));
        }
        dropdown.hidden = true;
        const sec = document.getElementById("gi-database");
        if (sec) sec.scrollIntoView({ behavior: "smooth" });
      });
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (goBtn) goBtn.click();
      } else if (e.key === "Escape") {
        dropdown.hidden = true;
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".hero-search-wrap")) {
        dropdown.hidden = true;
      }
    });
  }

  // =========================================================================
  // 3. Section 1: Fatigue Type Recommender, 8 Nutrients & Synergies
  // =========================================================================
  function initAntiFatigueSection(openDetailModal) {
    const tabsEl = document.getElementById("symptom-tabs");
    const panelEl = document.getElementById("symptom-panel");
    const nutrientsEl = document.getElementById("nutrients-grid");
    const synergyEl = document.getElementById("synergy-list");

    let activeProfileId = DATA.FATIGUE_PROFILES[0].id;

    function renderProfile() {
      const p = DATA.FATIGUE_PROFILES.find((x) => x.id === activeProfileId) || DATA.FATIGUE_PROFILES[0];

      tabsEl.innerHTML = DATA.FATIGUE_PROFILES.map(
        (item) => `
          <button
            type="button"
            role="tab"
            aria-selected="${item.id === p.id}"
            class="symptom-tab ${item.id === p.id ? "is-active" : ""}"
            data-profile-id="${item.id}"
          >
            ${escapeHtml(item.tab)}
          </button>
        `
      ).join("");

      const foods = p.foodIds.map((id) => foodsById.get(id)).filter(Boolean);

      panelEl.innerHTML = `
        <div class="symptom-panel-grid">
          <div>
            <span class="meta-sublabel">疲労のメカニズムと対策</span>
            <h3 class="symptom-title">${escapeHtml(p.title)}</h3>
            <p class="symptom-mechanism">${escapeHtml(p.mechanism)}</p>

            <div class="symptom-meta-block">
              <span class="meta-sublabel">優先して摂りたい栄養素</span>
              <div class="chip-row">
                ${p.priorityNutrients.map((n) => `<span class="tag-chip">${escapeHtml(n)}</span>`).join("")}
              </div>
            </div>

            <div class="symptom-meta-block">
              <span class="meta-sublabel">食べ方のベストタイミング</span>
              <p style="font-size:0.89rem;color:var(--ink-secondary);margin:0;">${escapeHtml(p.timing)}</p>
            </div>

            <div class="symptom-ng-box">
              <strong>避けたいNG習慣：</strong>${escapeHtml(p.ngHabit)}
            </div>
          </div>

          <div>
            <span class="meta-sublabel">このタイプに特に推したい低GI・抗疲労食材（クリックで詳細）</span>
            <div class="rec-foods-list">
              ${foods
                .map(
                  (f) => `
                    <button type="button" class="rec-food-btn" data-open-food="${f.id}">
                      <div class="rec-food-top">
                        <span class="rec-food-name">${escapeHtml(f.name)}</span>
                        ${giBadgeHtml(f)}
                      </div>
                      <span class="rec-food-why">${escapeHtml(f.nutrients.slice(0, 3).join("・"))}</span>
                    </button>
                  `
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
    }

    if (tabsEl && panelEl) {
      renderProfile();
      tabsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-profile-id]");
        if (!btn) return;
        activeProfileId = btn.getAttribute("data-profile-id");
        renderProfile();
      });
      panelEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-open-food]");
        if (!btn) return;
        openDetailModal(btn.getAttribute("data-open-food"));
      });
    }

    if (nutrientsEl) {
      nutrientsEl.innerHTML = DATA.ANTI_FATIGUE_NUTRIENTS.map(
        (n) => `
          <article class="nutrient-card">
            <span class="nutrient-num">NUTRIENT ${escapeHtml(n.num)}</span>
            <h4 class="nutrient-name">${escapeHtml(n.name)}</h4>
            <div style="font-size:0.8rem;font-weight:600;color:var(--brand);margin-top:-4px;">${escapeHtml(n.subtitle)}</div>
            <p class="nutrient-role">${escapeHtml(n.role)}</p>
            <div class="nutrient-foods">
              <strong>代表的な食材</strong>
              ${escapeHtml(n.foods)}
            </div>
          </article>
        `
      ).join("");
    }

    if (synergyEl) {
      synergyEl.innerHTML = DATA.SYNERGY_PAIRS.map(
        (s) => `
          <div class="synergy-item">
            <div class="synergy-pair">${escapeHtml(s.pair)}</div>
            <p class="synergy-desc">${escapeHtml(s.desc)}</p>
          </div>
        `
      ).join("");
    }
  }

  // =========================================================================
  // 4. Section 2: 130-Food GI / GL Searchable Database & Low-GI Swaps
  // =========================================================================
  function initGiDatabase(openDetailModal) {
    const searchInput = document.getElementById("db-search-input");
    const clearBtn = document.getElementById("db-search-clear");
    const sortSelect = document.getElementById("db-sort-select");
    const catRow = document.getElementById("db-cat-pills");
    const giRow = document.getElementById("db-gi-pills");
    const viewCardsBtn = document.getElementById("view-mode-cards");
    const viewTableBtn = document.getElementById("view-mode-table");
    const statusText = document.getElementById("db-result-count");
    const containerEl = document.getElementById("db-results-container");
    const swapsEl = document.getElementById("swaps-grid");

    if (!containerEl) return;

    const state = {
      query: "",
      category: "all",
      giFilter: "all",
      sort: "gi-asc",
      view: "cards"
    };

    // Category filter pills
    if (catRow) {
      catRow.innerHTML = DATA.FOOD_CATEGORIES.map(
        (c) => `
          <button
            type="button"
            class="filter-pill ${c.id === state.category ? "is-active" : ""}"
            data-cat-filter="${c.id}"
          >
            ${escapeHtml(c.label)}
          </button>
        `
      ).join("");
    }

    function getFilteredFoods() {
      const q = normalizeText(state.query);
      let list = DATA.FOODS_DATA.filter((f) => {
        if (state.category !== "all" && f.category !== state.category) return false;
        if (state.giFilter === "low" && f.giLevel !== "low") return false;
        if (state.giFilter === "mid" && f.giLevel !== "mid") return false;
        if (state.giFilter === "high" && f.giLevel !== "high") return false;
        if (state.giFilter === "star5" && f.fatigueScore < 5) return false;
        if (q) {
          const hay = normalizeText(`${f.name} ${f.kana} ${f.nutrients.join(" ")} ${f.advice}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      list = list.slice();
      if (state.sort === "gi-asc") {
        list.sort((a, b) => a.gi - b.gi || a.gl - b.gl);
      } else if (state.sort === "gi-desc") {
        list.sort((a, b) => b.gi - a.gi || b.gl - a.gl);
      } else if (state.sort === "gl-asc") {
        list.sort((a, b) => a.gl - b.gl || a.gi - b.gi);
      } else if (state.sort === "fatigue-desc") {
        list.sort((a, b) => b.fatigueScore - a.fatigueScore || a.gi - b.gi);
      }
      return list;
    }

    function renderDb() {
      const items = getFilteredFoods();
      if (clearBtn) clearBtn.hidden = !state.query;

      if (statusText) {
        statusText.innerHTML = `全 <strong class="tabular">${DATA.FOODS_DATA.length}</strong> 品目中 <strong class="tabular">${items.length}</strong> 品目を表示中（クリックで詳細・献立シミュレーター追加）`;
      }

      if (items.length === 0) {
        containerEl.innerHTML = `
          <div class="db-empty-state">
            <p style="font-weight:700;margin-bottom:6px;">条件に一致する食材がありません</p>
            <p style="font-size:0.86rem;margin-bottom:14px;">検索キーワードやGI区分・カテゴリフィルターを変更してお試しください。</p>
            <button type="button" class="btn btn-secondary btn-sm" id="db-reset-filters-btn">フィルターをすべてリセット</button>
          </div>
        `;
        const resetBtn = document.getElementById("db-reset-filters-btn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            state.query = "";
            state.category = "all";
            state.giFilter = "all";
            if (searchInput) searchInput.value = "";
            syncFilterPillStates();
            renderDb();
          });
        }
        return;
      }

      if (state.view === "cards") {
        containerEl.innerHTML = `
          <div class="food-cards-grid">
            ${items
              .map((f) => {
                const meterPct = f.zeroCarb ? 5 : Math.min(100, Math.max(8, f.gi));
                const giDisplay = f.zeroCarb ? "0" : String(f.gi);
                const giSub = f.zeroCarb ? "糖質ほぼ0" : `GL ${f.gl}`;
                return `
                  <article class="food-card" tabindex="0" role="button" data-food-id="${f.id}" aria-label="${escapeHtml(f.name)}の詳細を開く">
                    <div class="food-card-head">
                      <div>
                        <span class="food-card-cat">${escapeHtml(catLabelMap.get(f.category) || "")}</span>
                        <h3 class="food-card-name">${escapeHtml(f.name)}</h3>
                      </div>
                      <div class="food-gi-display">
                        <span class="food-gi-num tabular ${f.giLevel}">${giDisplay}</span>
                        <span class="food-gi-unit tabular">GI / ${giSub}</span>
                      </div>
                    </div>

                    <div class="gi-meter-track" aria-hidden="true">
                      <div class="gi-meter-fill ${f.giLevel}" style="width:${meterPct}%"></div>
                    </div>

                    <div class="food-metrics-row">
                      <span>目安：${escapeHtml(f.serving)}</span>
                      <span class="tabular">糖質 ${f.carbs}g</span>
                    </div>

                    <p class="food-card-note">${escapeHtml(f.advice)}</p>

                    <div class="food-card-footer">
                      <div class="chip-row">
                        ${f.nutrients.slice(0, 2).map((n) => `<span class="tag-chip">${escapeHtml(n)}</span>`).join("")}
                      </div>
                      ${renderStars(f.fatigueScore)}
                    </div>
                  </article>
                `;
              })
              .join("")}
          </div>
        `;
      } else {
        containerEl.innerHTML = `
          <div class="food-table-wrap">
            <table class="food-table">
              <thead>
                <tr>
                  <th>食材名</th>
                  <th>カテゴリ</th>
                  <th>GI値</th>
                  <th class="table-bar-cell">GIスケール</th>
                  <th>GL値</th>
                  <th>1食目安（糖質）</th>
                  <th>抗疲労度</th>
                  <th>主要栄養素</th>
                </tr>
              </thead>
              <tbody>
                ${items
                  .map((f) => {
                    const meterPct = f.zeroCarb ? 5 : Math.min(100, Math.max(8, f.gi));
                    return `
                      <tr tabindex="0" data-food-id="${f.id}">
                        <td style="font-weight:700;">${escapeHtml(f.name)}</td>
                        <td style="color:var(--ink-muted);font-size:0.8rem;">${escapeHtml(catLabelMap.get(f.category) || "")}</td>
                        <td>${giBadgeHtml(f)}</td>
                        <td class="table-bar-cell">
                          <div class="gi-meter-track">
                            <div class="gi-meter-fill ${f.giLevel}" style="width:${meterPct}%"></div>
                          </div>
                        </td>
                        <td class="tabular" style="font-weight:700;">${f.gl}</td>
                        <td style="font-size:0.81rem;">${escapeHtml(f.serving)} <span class="tabular" style="color:var(--ink-muted);">(${f.carbs}g)</span></td>
                        <td>${renderStars(f.fatigueScore)}</td>
                        <td style="font-size:0.8rem;color:var(--ink-secondary);">${escapeHtml(f.nutrients.slice(0, 2).join("・"))}</td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        `;
      }
    }

    function syncFilterPillStates() {
      if (catRow) {
        catRow.querySelectorAll("[data-cat-filter]").forEach((btn) => {
          btn.classList.toggle("is-active", btn.getAttribute("data-cat-filter") === state.category);
        });
      }
      if (giRow) {
        giRow.querySelectorAll("[data-gi-filter]").forEach((btn) => {
          btn.classList.toggle("is-active", btn.getAttribute("data-gi-filter") === state.giFilter);
        });
      }
    }

    // Bind events
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        renderDb();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.query = "";
        if (searchInput) searchInput.value = "";
        renderDb();
        if (searchInput) searchInput.focus();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        renderDb();
      });
    }
    if (catRow) {
      catRow.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cat-filter]");
        if (!btn) return;
        state.category = btn.getAttribute("data-cat-filter");
        syncFilterPillStates();
        renderDb();
      });
    }
    if (giRow) {
      giRow.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-gi-filter]");
        if (!btn) return;
        state.giFilter = btn.getAttribute("data-gi-filter");
        syncFilterPillStates();
        renderDb();
      });
    }
    if (viewCardsBtn && viewTableBtn) {
      viewCardsBtn.addEventListener("click", () => {
        state.view = "cards";
        viewCardsBtn.classList.add("is-active");
        viewTableBtn.classList.remove("is-active");
        viewCardsBtn.setAttribute("aria-pressed", "true");
        viewTableBtn.setAttribute("aria-pressed", "false");
        renderDb();
      });
      viewTableBtn.addEventListener("click", () => {
        state.view = "table";
        viewTableBtn.classList.add("is-active");
        viewCardsBtn.classList.remove("is-active");
        viewTableBtn.setAttribute("aria-pressed", "true");
        viewCardsBtn.setAttribute("aria-pressed", "false");
        renderDb();
      });
    }

    containerEl.addEventListener("click", (e) => {
      const target = e.target.closest("[data-food-id]");
      if (!target) return;
      openDetailModal(target.getAttribute("data-food-id"));
    });

    containerEl.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target.closest("[data-food-id]");
      if (!target) return;
      e.preventDefault();
      openDetailModal(target.getAttribute("data-food-id"));
    });

    // Render Low-GI Swap Comparisons
    if (swapsEl) {
      swapsEl.innerHTML = DATA.SWAP_COMPARISONS.map(
        (sw) => `
          <article class="swap-card">
            <div class="swap-compare-row">
              <div class="swap-side">
                <span class="swap-label">Before（従来の選択）</span>
                <span class="swap-food-name">${escapeHtml(sw.beforeName)}</span>
                <span class="swap-gi-val tabular" style="color:var(--gi-high);">GI ${sw.beforeGi} / GL ${sw.beforeGl}</span>
              </div>
              <div class="swap-arrow" aria-hidden="true">
                <span>→</span>
                <span class="tabular" style="font-size:0.74rem;">${sw.deltaGi}</span>
              </div>
              <div class="swap-side swap-side-after">
                <span class="swap-label">After（疲れにくい置換）</span>
                <span class="swap-food-name">${escapeHtml(sw.afterName)}</span>
                <span class="swap-gi-val tabular" style="color:var(--gi-low);">GI ${sw.afterGi} / GL ${sw.afterGl}</span>
              </div>
            </div>
            <p class="swap-reason">${escapeHtml(sw.reason)}</p>
          </article>
        `
      ).join("");
    }

    renderDb();
  }

  // =========================================================================
  // 5. Food Detail Modal
  // =========================================================================
  function createDetailModal(getSimulator) {
    const backdrop = document.getElementById("detail-modal");
    const headEl = document.getElementById("modal-head-content");
    const bodyEl = document.getElementById("modal-body-content");
    const closeBtn = document.getElementById("modal-close-btn");

    let lastFocused = null;

    function closeModal() {
      if (!backdrop) return;
      backdrop.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    function openModal(foodId) {
      const food = foodsById.get(foodId);
      if (!food || !backdrop || !headEl || !bodyEl) return;

      lastFocused = document.activeElement;
      const swapFood = food.swapTo ? foodsById.get(food.swapTo) : null;
      const meterPct = food.zeroCarb ? 5 : Math.min(100, Math.max(8, food.gi));

      headEl.innerHTML = `
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            <span class="tag-chip">${escapeHtml(catLabelMap.get(food.category) || "")}</span>
            ${giBadgeHtml(food)}
          </div>
          <h3 id="modal-title" style="font-size:1.35rem;">${escapeHtml(food.name)}</h3>
        </div>
      `;

      bodyEl.innerHTML = `
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--ink-muted);margin-bottom:5px;">
            <span>国際GI値スケール（ブドウ糖=100）</span>
            <span class="tabular">${food.zeroCarb ? "GI 0（糖質ほぼ0）" : `GI ${food.gi} / 100`}</span>
          </div>
          <div class="gi-meter-track" style="height:10px;">
            <div class="gi-meter-fill ${food.giLevel}" style="width:${meterPct}%"></div>
          </div>
        </div>

        <div class="modal-metrics">
          <div class="modal-metric-box">
            <span class="modal-metric-label">GI値（国際基準）</span>
            <span class="modal-metric-val tabular" style="color:var(--gi-${food.giLevel});">${food.zeroCarb ? "0" : food.gi}</span>
          </div>
          <div class="modal-metric-box">
            <span class="modal-metric-label">GL値（1食負荷）</span>
            <span class="modal-metric-val tabular">${food.gl}</span>
          </div>
          <div class="modal-metric-box">
            <span class="modal-metric-label">1食目安 / 糖質</span>
            <span class="modal-metric-val tabular" style="font-size:1.1rem;">${food.carbs}g</span>
            <span style="display:block;font-size:0.71rem;color:var(--ink-muted);margin-top:2px;">${escapeHtml(food.serving)}</span>
          </div>
        </div>

        <div>
          <span class="meta-sublabel">抗疲労おすすめ度 & 主要栄養素</span>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px;">
            ${renderStars(food.fatigueScore)}
            ${food.nutrients.map((n) => `<span class="tag-chip">${escapeHtml(n)}</span>`).join("")}
          </div>
        </div>

        <div class="modal-advice-box">
          <strong style="display:block;color:var(--ink);margin-bottom:4px;">疲れにくくなる食べ方・調理ポイント</strong>
          ${escapeHtml(food.advice)}
        </div>

        ${
          swapFood
            ? `
          <div class="modal-swap-box">
            <div>
              <strong style="color:var(--gi-low);">おすすめ低GI・抗疲労置き換え候補</strong>
              <div style="margin-top:2px;">${escapeHtml(swapFood.name)}（GI ${swapFood.zeroCarb ? 0 : swapFood.gi} / GL ${swapFood.gl}）</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="modal-jump-swap-btn" data-jump-food="${swapFood.id}">
              こちらを見る →
            </button>
          </div>
        `
            : ""
        }

        <div class="modal-actions">
          <button type="button" class="btn btn-primary" id="modal-add-sim-btn">
            ＋ 献立シミュレーターに追加
          </button>
          <button type="button" class="btn btn-ghost" id="modal-close-bottom-btn">閉じる</button>
        </div>
      `;

      backdrop.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();

      const addSimBtn = document.getElementById("modal-add-sim-btn");
      if (addSimBtn) {
        addSimBtn.addEventListener("click", () => {
          const sim = getSimulator();
          if (sim) sim.addFood(food.id);
          closeModal();
        });
      }

      const swapBtn = document.getElementById("modal-jump-swap-btn");
      if (swapBtn) {
        swapBtn.addEventListener("click", () => {
          openModal(swapBtn.getAttribute("data-jump-food"));
        });
      }

      const bottomClose = document.getElementById("modal-close-bottom-btn");
      if (bottomClose) bottomClose.addEventListener("click", closeModal);
    }

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop && !backdrop.hidden) {
        closeModal();
      }
    });

    return openModal;
  }

  // =========================================================================
  // 6. Interactive 10-Question Quiz
  // =========================================================================
  function initQuiz() {
    const box = document.getElementById("quiz-container");
    if (!box) return;

    let questions = [];
    let idx = 0;
    let score = 0;
    let answered = false;

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function startQuiz() {
      questions = shuffle(DATA.QUIZ_QUESTIONS)
        .slice(0, 10)
        .map((q) => {
          const indexed = q.options.map((text, origIdx) => ({ text, isCorrect: origIdx === q.answer }));
          const mixed = shuffle(indexed);
          return {
            q: q.q,
            explain: q.explain,
            options: mixed
          };
        });
      idx = 0;
      score = 0;
      answered = false;
      renderQuestion();
    }

    function renderQuestion() {
      const cur = questions[idx];
      const pct = Math.round(((idx + (answered ? 1 : 0)) / questions.length) * 100);

      box.innerHTML = `
        <div class="quiz-progress-row">
          <span class="tabular">Q${idx + 1} / ${questions.length}</span>
          <span class="tabular">現在の正解数：${score}問</span>
        </div>
        <div class="quiz-progress-bar">
          <div class="quiz-progress-fill" style="width:${pct}%"></div>
        </div>
        <h3 class="quiz-question">${escapeHtml(cur.q)}</h3>
        <div class="quiz-options" id="quiz-options-list">
          ${cur.options
            .map(
              (opt, i) => `
                <button type="button" class="quiz-option-btn" data-opt-idx="${i}">
                  ${escapeHtml(opt.text)}
                </button>
              `
            )
            .join("")}
        </div>
        <div id="quiz-feedback-area"></div>
      `;

      const optList = document.getElementById("quiz-options-list");
      const fbArea = document.getElementById("quiz-feedback-area");

      optList.addEventListener("click", (e) => {
        if (answered) return;
        const btn = e.target.closest("[data-opt-idx]");
        if (!btn) return;
        answered = true;

        const chosen = Number(btn.getAttribute("data-opt-idx"));
        const isCorrect = cur.options[chosen].isCorrect;
        if (isCorrect) score += 1;

        optList.querySelectorAll("button").forEach((b, i) => {
          b.disabled = true;
          if (cur.options[i].isCorrect) {
            b.classList.add("is-correct");
          } else if (i === chosen) {
            b.classList.add("is-wrong");
          }
        });

        fbArea.innerHTML = `
          <div class="quiz-explain">
            <strong style="color:${isCorrect ? "var(--gi-low)" : "var(--gi-high)"};display:block;margin-bottom:4px;">
              ${isCorrect ? "正解！" : "惜しい！"}
            </strong>
            ${escapeHtml(cur.explain)}
          </div>
          <div style="text-align:right;">
            <button type="button" class="btn btn-primary" id="quiz-next-btn">
              ${idx + 1 < questions.length ? "次の問題へ →" : "結果を見る →"}
            </button>
          </div>
        `;

        document.getElementById("quiz-next-btn").addEventListener("click", () => {
          idx += 1;
          answered = false;
          if (idx < questions.length) {
            renderQuestion();
          } else {
            renderResult();
          }
        });
      });
    }

    function renderResult() {
      let rank = "疲労ケア見習い";
      let comment = "まずは『主食を低GIへ＋ベジファースト』の2つだけでも意識すると午後のだるさがぐっと変わります。";
      if (score >= 9) {
        rank = "低GI＆抗疲労マスター";
        comment = "素晴らしい知識です！GIとGLの使い分け、食べ合わせシナジーまで自在に活かせるレベルです。";
      } else if (score >= 7) {
        rank = "スマート栄養プランナー";
        comment = "実生活で疲れにくい食事をしっかり選べる高い実践力があります！調理法によるGI変化もぜひ活用してみてください。";
      } else if (score >= 5) {
        rank = "血糖バランス実践中";
        comment = "基本はバッチリです。GI値一覧や献立シミュレーターで普段よく食べる食材をもう一度確認してみましょう。";
      }

      box.innerHTML = `
        <div style="text-align:center;padding:8px 0;">
          <span class="section-kicker">QUIZ RESULT</span>
          <div class="quiz-result-score">${score} / ${questions.length}</div>
          <h3 style="font-size:1.35rem;margin:10px 0 8px;">称号：${escapeHtml(rank)}</h3>
          <p style="color:var(--ink-secondary);max-width:52ch;margin:0 auto 22px;font-size:0.92rem;">${escapeHtml(comment)}</p>
          <button type="button" class="btn btn-primary" id="quiz-retry-btn">別の10問でもう一度挑戦する</button>
        </div>
      `;
      document.getElementById("quiz-retry-btn").addEventListener("click", startQuiz);
    }

    startQuiz();
  }

  // =========================================================================
  // 7. Scroll Spy for Active Header Nav Link
  // =========================================================================
  function initScrollSpy() {
    const links = Array.from(document.querySelectorAll(".main-nav .nav-link"));
    const targets = links
      .map((a) => ({ a, sec: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.sec);

    if (!targets.length || typeof IntersectionObserver !== "function") return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.remove("is-active"));
            const match = targets.find((t) => t.sec === entry.target);
            if (match) match.a.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );

    targets.forEach((t) => io.observe(t.sec));
  }

  // =========================================================================
  // Bootstrap Application
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    let simulatorApi = null;
    const openDetailModal = createDetailModal(() => simulatorApi);

    initThemeAndNav();
    initHeroQuickSearch(openDetailModal);
    initAntiFatigueSection(openDetailModal);
    initGiDatabase(openDetailModal);
    if (typeof window.initMealSimulator === "function") {
      simulatorApi = window.initMealSimulator(DATA, showToast);
    }
    initQuiz();
    initScrollSpy();

    if (typeof window.initFatigueVisitorCounter === "function") {
      window.initFatigueVisitorCounter();
    }
  });
})();
