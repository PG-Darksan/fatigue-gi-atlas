/* ==========================================================================
   疲れにくい身体をつくる食材ガイド＆食材別GI値大辞典 (Fatigue & GI Atlas)
   インタラクティブ「1食献立 GI・血糖値カーブ＆疲労耐性シミュレーター」
   ========================================================================== */

(function () {
  "use strict";

  const PILLARS = [
    { key: "b1", label: "ビタミンB群", suggest: "豚ヒレ肉・玄米・枝豆" },
    { key: "protein", label: "たんぱく質", suggest: "鶏むね肉・卵・納豆・魚" },
    { key: "mineral", label: "鉄・Mg", suggest: "ほうれん草・わかめ・豆腐" },
    { key: "antiox", label: "クエン酸・抗酸化", suggest: "ブロッコリー・キウイ・梅干し" },
    { key: "omega", label: "オメガ3脂質", suggest: "サバ・鮭・くるみ・アボカド" }
  ];

  function initMealSimulator(data, showToast) {
    const foodsById = new Map(data.FOODS_DATA.map((f) => [f.id, f]));

    const presetsEl = document.getElementById("sim-presets");
    const selectEl = document.getElementById("sim-food-select");
    const addBtn = document.getElementById("sim-add-btn");
    const clearBtn = document.getElementById("sim-clear-btn");
    const trayEl = document.getElementById("sim-tray");
    const vegCheck = document.getElementById("mod-veg-first");
    const vinegarCheck = document.getElementById("mod-vinegar");
    const walkCheck = document.getElementById("mod-walk");

    const kpiGiEl = document.getElementById("sim-kpi-gi");
    const kpiGiSubEl = document.getElementById("sim-kpi-gi-sub");
    const kpiGlEl = document.getElementById("sim-kpi-gl");
    const kpiGlSubEl = document.getElementById("sim-kpi-gl-sub");
    const kpiPeakEl = document.getElementById("sim-kpi-peak");
    const kpiPeakSubEl = document.getElementById("sim-kpi-peak-sub");
    const kpiScoreEl = document.getElementById("sim-kpi-score");
    const kpiScoreSubEl = document.getElementById("sim-kpi-score-sub");
    const svgEl = document.getElementById("sim-glucose-svg");
    const verdictEl = document.getElementById("sim-verdict");
    const coverageEl = document.getElementById("sim-coverage-grid");

    if (!presetsEl || !selectEl || !trayEl || !svgEl) return null;

    let activePresetId = "ideal-teishoku";
    let selectedIds = [];

    // Populate categorized <optgroup> food picker
    const catLabels = new Map(data.FOOD_CATEGORIES.map((c) => [c.id, c.label]));
    const grouped = new Map();
    data.FOODS_DATA.forEach((food) => {
      if (!grouped.has(food.category)) grouped.set(food.category, []);
      grouped.get(food.category).push(food);
    });

    selectEl.innerHTML = "";
    grouped.forEach((items, catId) => {
      const og = document.createElement("optgroup");
      og.label = catLabels.get(catId) || catId;
      items.forEach((food) => {
        const opt = document.createElement("option");
        opt.value = food.id;
        opt.textContent = `${food.name}（GI ${food.zeroCarb ? "0" : food.gi} / GL ${food.gl}）`;
        og.appendChild(opt);
      });
      selectEl.appendChild(og);
    });

    // Render presets
    function renderPresets() {
      presetsEl.innerHTML = data.MEAL_PRESETS.map(
        (p) => `
          <button
            type="button"
            class="preset-btn ${p.id === activePresetId ? "is-active" : ""}"
            data-preset-id="${p.id}"
            title="${p.desc}"
          >
            ${p.label}
          </button>
        `
      ).join("");
    }

    function applyPreset(presetId) {
      const preset = data.MEAL_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      activePresetId = preset.id;
      selectedIds = preset.foodIds.filter((id) => foodsById.has(id));
      vegCheck.checked = Boolean(preset.modifiers.vegFirst);
      vinegarCheck.checked = Boolean(preset.modifiers.vinegar);
      walkCheck.checked = Boolean(preset.modifiers.walk);
      renderPresets();
      updateSimulation();
    }

    function addFood(foodId, announce) {
      if (!foodsById.has(foodId)) return;
      if (selectedIds.length >= 10) {
        if (showToast) showToast("1食に追加できる食材は最大10品までです");
        return;
      }
      selectedIds.push(foodId);
      activePresetId = "";
      renderPresets();
      updateSimulation();
      if (announce && showToast) {
        const f = foodsById.get(foodId);
        showToast(`「${f.name}」を献立シミュレーターに追加しました`);
      }
    }

    function removeFoodAt(idx) {
      selectedIds.splice(idx, 1);
      activePresetId = "";
      renderPresets();
      updateSimulation();
    }

    function computeMetrics(items) {
      let totalCarbs = 0;
      let weightedGiNumerator = 0;
      let totalGl = 0;
      let hasBufferFood = false;
      const covered = new Set();

      items.forEach((f) => {
        totalCarbs += f.carbs;
        if (!f.zeroCarb && f.carbs > 0) {
          weightedGiNumerator += f.gi * f.carbs;
        }
        totalGl += f.gl;
        if (f.category === "protein" || f.category === "soy" || f.category === "veg" || f.category === "nut") {
          hasBufferFood = true;
        }
        (f.buckets || []).forEach((b) => covered.add(b));
      });

      const weightedGi = totalCarbs > 0.5 ? Math.round(weightedGiNumerator / totalCarbs) : 0;

      // Damping factor from meal composition + eating-order habits
      let damper = 1.0;
      if (hasBufferFood && totalGl > 0) damper *= 0.92;
      if (vegCheck.checked) damper *= 0.82;
      if (vinegarCheck.checked) damper *= 0.88;
      if (walkCheck.checked) damper *= 0.85;

      const effectiveGl = totalGl * damper;

      // Educational postprandial blood glucose curve model (fasting baseline 90 mg/dL)
      const baseline = 90;
      // Smooth physiological saturation so every modifier visibly lowers even high-GL spikes
      const giFactor = weightedGi > 0 ? 0.65 + (weightedGi / 100) * 0.6 : 0;
      const rawSurge = effectiveGl > 0 ? 132 * (1 - Math.exp(-(effectiveGl * giFactor) / 72)) : 0;

      // Peak timing: high GI peaks faster (~40m), low GI + vegFirst peaks gentler/later (~60-70m)
      let peakTime = weightedGi >= 70 ? 40 : weightedGi >= 56 ? 50 : 60;
      if (vegCheck.checked) peakTime += 10;
      if (vinegarCheck.checked) peakTime += 5;

      // Reactive hypoglycemia dip risk if steep spike without buffer
      const estPeakRaw = baseline + rawSurge;
      const spikeSeverity = Math.max(0, estPeakRaw - 142);
      const dipDepth =
        spikeSeverity > 0 && weightedGi >= 65
          ? Math.min(20, spikeSeverity * (hasBufferFood ? 0.22 : 0.36))
          : 0;

      // Sample points every 5 minutes from 0 to 180 for silky smooth SVG curve & exact peak sync
      const points = [];
      for (let t = 0; t <= 180; t += 5) {
        let val = baseline;
        if (rawSurge > 0.5) {
          const riseSpread = peakTime * 0.55;
          const fallSpread = weightedGi >= 70 ? 34 : 52;
          const spread = t <= peakTime ? riseSpread : fallSpread;
          const z = (t - peakTime) / spread;
          const wave = Math.exp(-0.5 * z * z);
          const startFade = Math.min(1, t / 16);
          const dipCenter = Math.min(155, peakTime + 75);
          const dipZ = (t - dipCenter) / 26;
          const dip = dipDepth * Math.exp(-0.5 * dipZ * dipZ);
          val = baseline + rawSurge * wave * startFade - dip;
        }
        points.push({ t, bg: Math.round(Math.max(66, val)) });
      }

      // Synchronize peakBg directly with the rendered curve maximum
      let peakPt = points[0];
      points.forEach((p) => {
        if (p.bg > peakPt.bg) peakPt = p;
      });
      const peakBg = peakPt.bg;

      // Anti-fatigue score (0..100): stability up to 55 + 5 nutrient pillars up to 45
      let stabilityPts = 55;
      if (items.length === 0) {
        stabilityPts = 0;
      } else {
        if (peakBg > 140) stabilityPts -= Math.min(40, Math.round((peakBg - 140) * 0.85));
        if (weightedGi >= 70) stabilityPts -= 8;
        if (totalGl > 40) stabilityPts -= 7;
        stabilityPts = Math.max(8, stabilityPts);
      }

      const pillarPts = covered.size * 9; // 5 * 9 = 45
      const fatigueScore = items.length === 0 ? 0 : Math.min(100, stabilityPts + pillarPts);

      return {
        totalCarbs: Math.round(totalCarbs * 10) / 10,
        weightedGi,
        totalGl: Math.round(totalGl),
        effectiveGl: Math.round(effectiveGl),
        peakBg,
        peakTime: peakPt.t,
        dipDepth: Math.round(dipDepth),
        points,
        covered,
        fatigueScore
      };
    }

    function renderSvgChart(metrics) {
      const W = 560;
      const H = 232;
      const padL = 44;
      const padR = 18;
      const padT = 28;
      const padB = 34;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const minBg = 60;
      const maxBg = 220;

      const xOf = (t) => padL + (t / 180) * plotW;
      const yOf = (bg) => padT + ((maxBg - bg) / (maxBg - minBg)) * plotH;

      const pts = metrics.points;
      const lineCoords = pts.map((p) => `${xOf(p.t).toFixed(1)},${yOf(p.bg).toFixed(1)}`);
      const linePath = "M " + lineCoords.join(" L ");
      const areaPath =
        `${linePath} L ${xOf(180).toFixed(1)},${yOf(minBg).toFixed(1)} ` +
        `L ${xOf(0).toFixed(1)},${yOf(minBg).toFixed(1)} Z`;

      // Stroke color based on peak stability
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      let strokeColor = isDark ? "#52b788" : "#256d49";
      let areaColor = isDark ? "rgba(82, 183, 136, 0.16)" : "rgba(37, 109, 73, 0.14)";
      if (metrics.peakBg >= 165) {
        strokeColor = isDark ? "#e66f68" : "#c43b35";
        areaColor = isDark ? "rgba(230, 111, 104, 0.18)" : "rgba(196, 59, 53, 0.15)";
      } else if (metrics.peakBg >= 142) {
        strokeColor = isDark ? "#e7a948" : "#c07718";
        areaColor = isDark ? "rgba(231, 169, 72, 0.18)" : "rgba(192, 119, 24, 0.15)";
      }

      const gridColor = isDark ? "rgba(230, 240, 232, 0.11)" : "rgba(28, 37, 32, 0.1)";
      const labelColor = isDark ? "#a5b4aa" : "#5b6a61";
      const safeBandFill = isDark ? "rgba(82, 183, 136, 0.10)" : "rgba(42, 102, 72, 0.08)";
      const spikeLineColor = isDark ? "rgba(230, 111, 104, 0.58)" : "rgba(196, 59, 53, 0.5)";
      const pillBg = isDark ? "rgba(22, 30, 26, 0.94)" : "rgba(255, 255, 255, 0.94)";

      const yTicks = [60, 90, 140, 180, 220];
      const xTicks = [0, 30, 60, 90, 120, 150, 180];

      // Peak point & guaranteed non-overlapping callout badge
      let peakPt = pts[0];
      pts.forEach((p) => {
        if (p.bg > peakPt.bg) peakPt = p;
      });
      const px = xOf(peakPt.t);
      const py = yOf(peakPt.bg);
      const badgeW = 90;
      const badgeH = 22;
      const badgeX = Math.min(W - padR - badgeW, Math.max(padL + 6, px - badgeW / 2));
      const badgeY = Math.max(4, py - badgeH - 11);

      svgEl.innerHTML = `
        <!-- Ideal steady zone (85 - 140 mg/dL) -->
        <rect
          x="${padL}"
          y="${yOf(140).toFixed(1)}"
          width="${plotW}"
          height="${(yOf(85) - yOf(140)).toFixed(1)}"
          fill="${safeBandFill}"
          rx="4"
        />
        ${yTicks
          .map(
            (v) => `
          <line x1="${padL}" y1="${yOf(v).toFixed(1)}" x2="${W - padR}" y2="${yOf(v).toFixed(1)}"
            stroke="${v === 140 ? spikeLineColor : gridColor}"
            stroke-width="${v === 140 ? "1.3" : "1"}"
            ${v === 140 ? 'stroke-dasharray="5 4"' : ""} />
          <text x="${padL - 8}" y="${(yOf(v) + 4).toFixed(1)}" text-anchor="end" fill="${labelColor}" font-size="10.5" font-family="DM Mono, monospace">${v}</text>
        `
          )
          .join("")}
        ${xTicks
          .map(
            (t) => `
          <text x="${xOf(t).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="${labelColor}" font-size="10.5" font-family="DM Mono, monospace">${t}分</text>
        `
          )
          .join("")}
        <text x="${W - padR - 4}" y="${(yOf(140) - 5).toFixed(1)}" text-anchor="end" fill="${spikeLineColor}" font-size="10" font-weight="600">
          スパイク目安 140 mg/dL
        </text>
        <text x="${W - padR - 4}" y="${(yOf(112) + 3).toFixed(1)}" text-anchor="end" fill="${labelColor}" font-size="10">
          安定エネルギー帯
        </text>
        <!-- Meal glucose curve -->
        <path d="${areaPath}" fill="${areaColor}" />
        <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        ${
          metrics.totalGl > 0
            ? `
          <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="${strokeColor}" stroke="#ffffff" stroke-width="2" />
          <rect x="${badgeX.toFixed(1)}" y="${badgeY.toFixed(1)}" width="${badgeW}" height="${badgeH}" rx="11" fill="${pillBg}" stroke="${strokeColor}" stroke-width="1.2" />
          <text x="${(badgeX + badgeW / 2).toFixed(1)}" y="${(badgeY + 15).toFixed(1)}" text-anchor="middle" fill="${strokeColor}" font-size="11" font-weight="700" font-family="DM Mono, monospace">
            ピーク ${peakPt.bg}
          </text>
        `
            : ""
        }
      `;
    }

    function updateSimulation() {
      const items = selectedIds.map((id) => foodsById.get(id)).filter(Boolean);

      // Render tray
      if (items.length === 0) {
        trayEl.innerHTML = `<p style="color: var(--ink-muted); font-size: 0.86rem; margin: 16px 0; text-align: center;">食材が未選択です。上のプルダウンまたはGI値一覧から追加してください。</p>`;
      } else {
        trayEl.innerHTML = items
          .map((f, i) => {
            const giLabel = f.zeroCarb ? "GI 0（糖質ほぼ0）" : `GI ${f.gi}`;
            return `
              <div class="sim-tray-item">
                <div class="sim-tray-info">
                  <span class="sim-tray-name">${f.name}</span>
                  <span class="sim-tray-meta tabular">${giLabel} ・ GL ${f.gl} ・ 糖質 ${f.carbs}g（${f.serving}）</span>
                </div>
                <button type="button" class="sim-remove-btn" data-remove-idx="${i}" aria-label="${f.name}を献立から削除">×</button>
              </div>
            `;
          })
          .join("");
      }

      const m = computeMetrics(items);

      // Update KPI cards
      kpiGiEl.textContent = items.length ? String(m.weightedGi) : "--";
      kpiGiSubEl.textContent =
        !items.length
          ? "食材を選択"
          : m.weightedGi <= 55
          ? "低GI（緩やか）"
          : m.weightedGi <= 69
          ? "中GI（やや注意）"
          : "高GI（急上昇型）";

      kpiGlEl.textContent = items.length ? String(m.totalGl) : "--";
      kpiGlSubEl.textContent =
        !items.length
          ? "合計糖質負荷"
          : m.totalGl <= 15
          ? "低負荷（安定）"
          : m.totalGl <= 30
          ? "適正〜やや高め"
          : "高負荷（食べ方工夫を）";

      kpiPeakEl.textContent = items.length ? `${m.peakBg}` : "--";
      kpiPeakSubEl.textContent =
        !items.length
          ? "推定ピーク mg/dL"
          : m.peakBg < 140
          ? "安定レンジ内"
          : m.peakBg < 165
          ? "やや高め（軽度スパイク）"
          : "急上昇リスク大";

      kpiScoreEl.textContent = items.length ? `${m.fatigueScore}` : "--";
      kpiScoreSubEl.textContent =
        !items.length
          ? "/ 100点"
          : m.fatigueScore >= 80
          ? "理想的・疲れにくい！"
          : m.fatigueScore >= 60
          ? "良好・あと1品で完璧"
          : "眠気・ガス欠に注意";

      // Chart
      renderSvgChart(m);

      // Verdict box
      verdictEl.classList.remove("is-warn", "is-alert");
      if (items.length === 0) {
        verdictEl.innerHTML = "プリセットを選ぶか、気になる食材を追加して食後の血糖推移と疲労耐性をチェックしてみましょう。";
      } else {
        const missing = PILLARS.filter((p) => !m.covered.has(p.key));
        const missingText =
          missing.length > 0
            ? `<br><span style="font-size:0.83rem;">不足している抗疲労の柱：<strong>${missing
                .map((x) => `${x.label}（例：${x.suggest}）`)
                .join(" ／ ")}</strong></span>`
            : `<br><span style="font-size:0.83rem;"><strong>5大抗疲労栄養素をすべて網羅！</strong>持続エネルギーと回復力の両面で理想的な構成です。</span>`;

        if (m.peakBg >= 165 || m.fatigueScore < 55) {
          verdictEl.classList.add("is-alert");
          verdictEl.innerHTML =
            `<strong>血糖値スパイク＆疲労リスク高め：</strong> 推定ピークが <strong>${m.peakBg} mg/dL</strong> 付近まで急上昇し、` +
            (m.dipDepth >= 6 ? "食後1〜2時間後に反応性の眠気・だるさが起きやすい構成です。" : "インスリン分泌に負担がかかりやすい構成です。") +
            ` 主食を「もち麦ごはん」「十割そば」へ替えるか、下の「ベジファースト・お酢・食後歩行」をチェックして変化を比べてみてください。${missingText}`;
        } else if (m.peakBg >= 140 || m.fatigueScore < 78) {
          verdictEl.classList.add("is-warn");
          verdictEl.innerHTML =
            `<strong>まずまずのバランス（もう一歩で理想）：</strong> 推定ピークは <strong>${m.peakBg} mg/dL</strong>。海藻・野菜を最初に食べる、またはたんぱく質・クエン酸を1品足すと午後の集中力がさらに安定します。${missingText}`;
        } else {
          verdictEl.innerHTML =
            `<strong>疲れにくい理想的な低GI献立です！</strong> 推定ピークは <strong>${m.peakBg} mg/dL</strong> の安定エネルギー帯に収まり、食後の眠気や夕方のガス欠を起こしにくい構成です。${missingText}`;
        }
      }

      // Coverage meters
      coverageEl.innerHTML = PILLARS.map((p) => {
        const ok = m.covered.has(p.key);
        return `
          <div class="coverage-pill ${ok ? "is-covered" : ""}" title="${ok ? "カバー済み" : "おすすめ追加例: " + p.suggest}">
            <span>${p.label}</span>
            <span class="coverage-status">${ok ? "OK ✓" : "未充足"}</span>
          </div>
        `;
      }).join("");
    }

    // Event bindings
    presetsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-preset-id]");
      if (!btn) return;
      applyPreset(btn.getAttribute("data-preset-id"));
    });

    addBtn.addEventListener("click", () => {
      addFood(selectEl.value, false);
    });

    clearBtn.addEventListener("click", () => {
      selectedIds = [];
      activePresetId = "";
      renderPresets();
      updateSimulation();
    });

    trayEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-idx]");
      if (!btn) return;
      removeFoodAt(Number(btn.getAttribute("data-remove-idx")));
    });

    [vegCheck, vinegarCheck, walkCheck].forEach((cb) => {
      cb.addEventListener("change", updateSimulation);
    });

    // Re-render SVG theme colors when theme toggles
    document.addEventListener("themechange", updateSimulation);

    // Initialize with Ideal Anti-Fatigue Teishoku
    applyPreset("ideal-teishoku");

    return {
      addFood: (foodId) => addFood(foodId, true)
    };
  }

  window.initMealSimulator = initMealSimulator;
})();
