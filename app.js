(() => {
  const CURRENCY_SYMBOLS = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    INR: "₹",
    AUD: "A$"
  };

  const DESTINATIONS_DATA = [
    {
      name: "Kyoto, Japan",
      emoji: "⛩️🌸",
      bg: "linear-gradient(150deg, #ffd6e0, #fff4c2)",
      blurb: "Lantern-lit alleys, matcha teahouses, bamboo groves & serene wooden shrines.",
      tags: ["Cultural & Historic", "Romantic"],
      season: "Mar–May",
      budget: 2200,
      currency: "USD",
      days: 5,
      stay: "Heritage Ryokan / Inn"
    },
    {
      name: "Amalfi Coast, Italy",
      emoji: "🍋⛵",
      bg: "linear-gradient(150deg, #b8ebd0, #fff3b0)",
      blurb: "Cliffside pastel villages, lemon granita, boat coves & golden seaside trattorias.",
      tags: ["Beach", "Romantic", "Luxury"],
      season: "May–Sep",
      budget: 2600,
      currency: "EUR",
      days: 4,
      stay: "Boutique Hotel"
    },
    {
      name: "Swiss Alps, Switzerland",
      emoji: "🏔️🚂",
      bg: "linear-gradient(150deg, #cdeef6, #ffe5ec)",
      blurb: "Panoramic mountain trains, emerald lakes, cozy fondue chalets & alpine trails.",
      tags: ["Adventure", "Nature & Cozy"],
      season: "Jun–Oct",
      budget: 2400,
      currency: "EUR",
      days: 4,
      stay: "Cozy Airbnb / Cottage"
    },
    {
      name: "Santorini, Greece",
      emoji: "🐚🌅",
      bg: "linear-gradient(150deg, #d7f3ff, #ffd6e0)",
      blurb: "Whitewashed caldera terraces, volcanic beaches & cotton-candy Aegean sunsets.",
      tags: ["Beach", "Romantic", "Luxury"],
      season: "Apr–Oct",
      budget: 2100,
      currency: "EUR",
      days: 4,
      stay: "Luxury Resort"
    },
    {
      name: "Jaipur, India",
      emoji: "🏰🎨",
      bg: "linear-gradient(150deg, #ffe599, #ffb5c2)",
      blurb: "Rose-pink palaces, block-print bazaars, rooftop chai & desert starlight.",
      tags: ["Cultural & Historic", "Foodie"],
      season: "Oct–Mar",
      budget: 65000,
      currency: "INR",
      days: 4,
      stay: "Boutique Hotel"
    },
    {
      name: "Bali, Indonesia",
      emoji: "🌺🏄",
      bg: "linear-gradient(150deg, #b8ebd0, #ffd8be)",
      blurb: "Ubud rice terraces, tropical waterfall swings, smoothie bowls & beach clubs.",
      tags: ["Beach", "Adventure", "Luxury"],
      season: "May–Sep",
      budget: 1500,
      currency: "USD",
      days: 5,
      stay: "Luxury Resort"
    }
  ];

  const STORAGE_KEY = "travelmate_ui_prefs_v1";

  let state = loadPrefs();

  function loadPrefs() {
    let activeTripId = null;
    let activeDayIndex = 0;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.activeTripId) activeTripId = parsed.activeTripId;
        if (parsed && Number.isInteger(parsed.activeDayIndex)) activeDayIndex = parsed.activeDayIndex;
      }
    } catch (_) {
      // Ignore preference storage errors
    }
    return {
      trips: [],
      activeTripId,
      activeDayIndex,
      editingTripId: null
    };
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        activeTripId: state.activeTripId,
        activeDayIndex: state.activeDayIndex
      }));
    } catch (_) {
      // Ignore storage errors
    }
  }

  async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function saveTripToBackend(trip) {
    if (!trip) return;
    try {
      const updated = await apiRequest(`/api/trips/${encodeURIComponent(trip.id)}`, {
        method: "PUT",
        body: JSON.stringify(trip)
      });
      const idx = state.trips.findIndex(t => t.id === trip.id);
      if (idx !== -1) state.trips[idx] = updated;
    } catch (_) {
      showToast("⚠️ Could not save changes to server");
    }
  }

  function saveState() {
    savePrefs();
    saveTripToBackend(getActiveTrip());
  }

  function getActiveTrip() {
    return state.trips.find(t => t.id === state.activeTripId) || state.trips[0] || null;
  }

  function formatMoney(amount, currency) {
    const sym = CURRENCY_SYMBOLS[currency] || "$";
    const num = Number(amount) || 0;
    return `${sym}${num.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // ==================== NAVIGATION ====================
  const navLinks = document.querySelectorAll(".nav-link");
  const pages = document.querySelectorAll(".page");
  const mainNav = document.getElementById("mainNav");
  const navToggle = document.getElementById("navToggle");

  function resetPlanEditMode() {
    state.editingTripId = null;
    const submitBtn = document.querySelector('#planTripForm button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "✨ Create My Scrapbook Trip";
  }

  function navigateTo(pageKey) {
    pages.forEach(p => p.classList.toggle("active", p.id === `page-${pageKey}`));
    navLinks.forEach(btn => btn.classList.toggle("active", btn.dataset.page === pageKey));
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderAll();
  }

  navLinks.forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.page === "plan") resetPlanEditMode();
      navigateTo(btn.dataset.page);
    });
  });

  document.querySelectorAll("[data-go]").forEach(el => {
    el.addEventListener("click", () => {
      if (el.dataset.go === "plan") resetPlanEditMode();
      navigateTo(el.dataset.go);
    });
  });

  document.querySelector(".brand").addEventListener("click", e => {
    e.preventDefault();
    navigateTo("home");
  });

  navToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  // ==================== PLAN TRIP FORM ====================
  const departInput = document.getElementById("departDate");
  const returnInput = document.getElementById("returnDate");
  const durationInput = document.getElementById("tripDuration");
  const travellerTypeSelect = document.getElementById("travellerType");
  const travellerCountInput = document.getElementById("travellerCount");

  function initDefaultDates() {
    const start = new Date();
    start.setDate(start.getDate() + 14);
    const end = new Date(start);
    end.setDate(end.getDate() + 3);
    departInput.value = start.toISOString().slice(0, 10);
    returnInput.value = end.toISOString().slice(0, 10);
    durationInput.value = 4;
  }
  initDefaultDates();

  function syncDurationFromDates() {
    if (!departInput.value || !returnInput.value) return;
    const d1 = new Date(departInput.value);
    const d2 = new Date(returnInput.value);
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    if (diff >= 1) {
      durationInput.value = Math.min(14, diff);
    }
  }

  function syncReturnFromDuration() {
    if (!departInput.value) return;
    const days = Math.max(1, Math.min(14, Number(durationInput.value) || 1));
    const d1 = new Date(departInput.value);
    d1.setDate(d1.getDate() + days - 1);
    returnInput.value = d1.toISOString().slice(0, 10);
  }

  departInput.addEventListener("change", syncDurationFromDates);
  returnInput.addEventListener("change", syncDurationFromDates);
  durationInput.addEventListener("change", syncReturnFromDuration);

  travellerTypeSelect.addEventListener("change", () => {
    const defaults = { "Solo": 1, "Couple / Pair": 2, "Friends": 3, "Family": 4 };
    travellerCountInput.value = defaults[travellerTypeSelect.value] || 2;
  });

  document.getElementById("decTravellers").addEventListener("click", () => {
    travellerCountInput.value = Math.max(1, (Number(travellerCountInput.value) || 1) - 1);
  });

  document.getElementById("incTravellers").addEventListener("click", () => {
    travellerCountInput.value = Math.min(20, (Number(travellerCountInput.value) || 1) + 1);
  });

  document.getElementById("fillSampleBtn").addEventListener("click", () => {
    const pick = DESTINATIONS_DATA[Math.floor(Math.random() * DESTINATIONS_DATA.length)];
    fillPlanForm(pick);
    showToast(`🎲 Loaded ${pick.name} inspiration!`);
  });

  function fillPlanForm(destObj) {
    document.getElementById("tripDest").value = destObj.name;
    document.getElementById("tripCurrency").value = destObj.currency;
    document.getElementById("tripBudget").value = destObj.budget;
    durationInput.value = destObj.days;
    syncReturnFromDuration();
    document.getElementById("tripAccommodation").value = destObj.stay;

    document.querySelectorAll('#styleChips input[type="checkbox"]').forEach(cb => {
      cb.checked = destObj.tags.includes(cb.value);
    });
  }

  function buildGeneratedDays(dest, duration, accommodation, styles, pace) {
    const cityBase = dest.split(",")[0].trim() || dest;
    const hotelPrefix = {
      "Boutique Hotel": "Hotel Pastel Magnolia",
      "Cozy Airbnb / Cottage": "Sunbeam Corner Cottage",
      "Luxury Resort": "Azure Lagoon Resort & Spa",
      "Heritage Ryokan / Inn": "Old Town Heritage Inn",
      "Budget Hostel / Cabin": "Nomad Timber Lodge"
    }[accommodation] || "Cozy Stay";

    const moods = [
      "Arrival & Local Flavors",
      "Landmarks & Hidden Lanes",
      "Scenic Views & Markets",
      "Slow Mornings & Sunsets",
      "Art, Cafes & Souvenirs"
    ];

    const styleHighlight = styles[0] || "Cultural & Historic";
    const days = [];
    for (let i = 0; i < duration; i++) {
      const isFirst = i === 0;
      const isLast = i === duration - 1 && duration > 1;
      const morning = [
        {
          time: pace === "Relaxed" ? "09:45 AM" : "08:30 AM",
          title: isFirst ? `Arrive in ${cityBase} & Pastry Coffee` : `${cityBase} Morning ${styleHighlight} Walk`,
          note: isFirst ? `Check into ${hotelPrefix} and grab a local pastry.` : "Beat the midday crowd with golden morning light."
        }
      ];
      if (pace === "Packed") {
        morning.push({
          time: "10:45 AM",
          title: `${cityBase} Artisan Market Stop`,
          note: "Sample local snacks & pick up postcards."
        });
      }

      const afternoon = [
        {
          time: "01:00 PM",
          title: `Cozy Lunch in ${cityBase} Old Quarter`,
          note: "Try the town's signature seasonal dish."
        },
        {
          time: "03:15 PM",
          title: isLast ? "Souvenir & Stamp Hunt" : `${styleHighlight} Highlight Spot`,
          note: isLast ? "Wrap up keepsakes before heading out." : "Take polaroids and linger at a scenic viewpoint."
        }
      ];

      const evening = [
        {
          time: "06:30 PM",
          title: "Golden Hour Promenade",
          note: "Sunset stroll along the prettiest street in town."
        },
        {
          time: "08:00 PM",
          title: isLast ? "Farewell Dessert & Tea" : "Candlelit Local Dinner",
          note: "Jot down your favorite memory of the day."
        }
      ];

      days.push({
        city: i === 1 && duration >= 3 ? `${cityBase} (Scenic District)` : cityBase,
        hotel: isLast ? "Check-out" : `${hotelPrefix} · ${cityBase}`,
        mood: moods[i % moods.length],
        morning,
        afternoon,
        evening
      });
    }
    return days;
  }

  function loadTripIntoForm(trip) {
    state.editingTripId = trip.id;
    document.getElementById("tripDest").value = trip.destination;
    departInput.value = trip.departDate;
    returnInput.value = trip.returnDate;
    durationInput.value = trip.duration;
    document.getElementById("tripCurrency").value = trip.currency;
    document.getElementById("tripBudget").value = trip.budget;
    travellerTypeSelect.value = trip.travellerType;
    travellerCountInput.value = trip.travellerCount;
    document.getElementById("tripAccommodation").value = trip.accommodation;
    document.querySelectorAll('#styleChips input[type="checkbox"]').forEach(cb => {
      cb.checked = (trip.styles || []).includes(cb.value);
    });
    document.querySelectorAll('input[name="pace"]').forEach(r => {
      r.checked = r.value === trip.pace;
    });
    const submitBtn = document.querySelector('#planTripForm button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "💾 Save Trip Changes";
  }

  document.getElementById("planTripForm").addEventListener("submit", async e => {
    e.preventDefault();
    const dest = document.getElementById("tripDest").value.trim();
    if (!dest) return;

    const departDate = departInput.value;
    const returnDate = returnInput.value;
    const duration = Math.max(1, Math.min(14, Number(durationInput.value) || 4));
    const currency = document.getElementById("tripCurrency").value;
    const budget = Math.max(50, Number(document.getElementById("tripBudget").value) || 1000);
    const travellerType = travellerTypeSelect.value;
    const travellerCount = Math.max(1, Number(travellerCountInput.value) || 1);
    const accommodation = document.getElementById("tripAccommodation").value;
    const pace = document.querySelector('input[name="pace"]:checked')?.value || "Balanced";
    const styles = Array.from(document.querySelectorAll('#styleChips input:checked')).map(c => c.value);
    if (!styles.length) styles.push("Cultural & Historic");

    const editingId = state.editingTripId;
    if (editingId) {
      const existing = state.trips.find(t => t.id === editingId);
      const generatedDays = buildGeneratedDays(dest, duration, accommodation, styles, pace);
      const days = existing && existing.destination === dest
        ? generatedDays.map((gd, idx) => existing.days[idx] || gd)
        : generatedDays;

      const updatedPayload = {
        id: editingId,
        title: `${dest.split(",")[0].trim()} Scrapbook Trip`,
        destination: dest,
        departDate,
        returnDate,
        duration,
        currency,
        budget,
        travellerType,
        travellerCount,
        styles,
        accommodation,
        pace,
        days,
        packing: existing ? existing.packing : [],
        expenses: existing ? existing.expenses : []
      };

      try {
        const saved = await apiRequest(`/api/trips/${encodeURIComponent(editingId)}`, {
          method: "PUT",
          body: JSON.stringify(updatedPayload)
        });
        const idx = state.trips.findIndex(t => t.id === editingId);
        if (idx !== -1) state.trips[idx] = saved;
        state.activeTripId = saved.id;
        state.activeDayIndex = 0;
        state.editingTripId = null;
        const submitBtn = document.querySelector('#planTripForm button[type="submit"]');
        if (submitBtn) submitBtn.textContent = "✨ Create My Scrapbook Trip";
        savePrefs();
        showToast(`💾 Updated "${saved.title}"!`);
        navigateTo("itinerary");
      } catch (_) {
        showToast("⚠️ Failed to update trip");
      }
      return;
    }

    const submitBtn = document.querySelector('#planTripForm button[type="submit"]');
    const prefsPayload = {
      destination: dest,
      departDate,
      returnDate,
      duration,
      currency,
      budget,
      travellerType,
      travellerCount,
      styles,
      accommodation,
      pace
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "⏳ Generating with Groq AI...";
    }

    try {
      const saved = await apiRequest("/generate-trip", {
        method: "POST",
        body: JSON.stringify(prefsPayload)
      });
      state.trips.unshift(saved);
      state.activeTripId = saved.id;
      state.activeDayIndex = 0;
      savePrefs();
      if (submitBtn) submitBtn.textContent = "✨ Create My Scrapbook Trip";
      showToast(saved.summary ? `✨ ${saved.title}: ${saved.summary}` : `✨ Created "${saved.title}"!`);
      navigateTo("itinerary");
    } catch (err) {
      if (submitBtn) submitBtn.textContent = "🔄 Retry Creating Trip";
      showToast(`⚠️ ${err.message || "Failed to generate trip"}`);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // ==================== ITINERARY ====================
  const addActToggle = document.getElementById("toggleAddActivityBtn");
  const addActForm = document.getElementById("addActivityForm");

  addActToggle.addEventListener("click", () => {
    addActForm.classList.toggle("hidden");
  });

  addActForm.addEventListener("submit", e => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;
    const day = trip.days[state.activeDayIndex];
    if (!day) return;

    const slot = document.getElementById("actSlot").value;
    const time = document.getElementById("actTime").value.trim();
    const title = document.getElementById("actTitle").value.trim();
    const note = document.getElementById("actNote").value.trim() || "Added to scrapbook!";

    day[slot].push({ time, title, note });
    saveState();
    addActForm.reset();
    addActForm.classList.add("hidden");
    renderItinerary();
    showToast(`📌 Added "${title}" to Day ${state.activeDayIndex + 1}`);
  });

  function renderItinerary() {
    const trip = getActiveTrip();
    if (!trip) {
      document.getElementById("itinTitle").textContent = "No Trip Selected";
      document.getElementById("itinMetaBar").innerHTML = "";
      document.getElementById("dayTabs").innerHTML = "";
      document.getElementById("dayCity").textContent = "—";
      document.getElementById("dayHotel").textContent = "—";
      document.getElementById("dayMood").textContent = "Plan a trip to begin!";
      document.getElementById("scheduleColumns").innerHTML = "";
      return;
    }
    if (state.activeDayIndex >= trip.days.length) state.activeDayIndex = 0;

    document.getElementById("itinTitle").textContent = trip.title;
    document.getElementById("itinMetaBar").innerHTML = `
      <span class="meta-pill">📍 ${esc(trip.destination)}</span>
      <span class="meta-pill">📅 ${esc(trip.departDate)} → ${esc(trip.returnDate)} (${esc(trip.duration)} Days)</span>
      <span class="meta-pill">👥 ${esc(trip.travellerType)} (${esc(trip.travellerCount)})</span>
      <span class="meta-pill">🛏️ ${esc(trip.accommodation)}</span>
      <span class="meta-pill">⚡ ${esc(trip.pace)} Pace</span>
      <span class="meta-pill">💰 ${esc(formatMoney(trip.budget, trip.currency))}</span>
    `;

    const dayTabsEl = document.getElementById("dayTabs");
    dayTabsEl.innerHTML = "";
    trip.days.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.className = `day-tab ${idx === state.activeDayIndex ? "active" : ""}`;
      btn.textContent = `Day ${idx + 1}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === state.activeDayIndex));
      btn.addEventListener("click", () => {
        state.activeDayIndex = idx;
        savePrefs();
        renderItinerary();
      });
      dayTabsEl.appendChild(btn);
    });

    const day = trip.days[state.activeDayIndex];
    document.getElementById("addActivityDayLabel").textContent = `Day ${state.activeDayIndex + 1}`;
    document.getElementById("dayCity").textContent = day.city;
    document.getElementById("dayHotel").textContent = day.hotel;
    document.getElementById("dayMood").textContent = day.mood;

    const slots = [
      { key: "morning", label: "🌅 Morning", badge: "Wake & Wander" },
      { key: "afternoon", label: "☀️ Afternoon", badge: "Explore & Snack" },
      { key: "evening", label: "🌙 Evening", badge: "Dine & Unwind" }
    ];

    const cols = document.getElementById("scheduleColumns");
    cols.innerHTML = "";
    slots.forEach(s => {
      const card = document.createElement("div");
      card.className = `slot-card ${s.key}`;
      const items = day[s.key] || [];
      card.innerHTML = `
        <div class="slot-header">
          <h3>${s.label}</h3>
          <span class="meta-pill">${s.badge}</span>
        </div>
        <div class="activity-list">
          ${items.length ? "" : `<p style="color:var(--ink-soft);font-weight:700;margin:0;">Free time to relax & daydream ✨</p>`}
        </div>
      `;
      const list = card.querySelector(".activity-list");
      items.forEach((act, actIdx) => {
        const item = document.createElement("div");
        item.className = "activity-item";
        item.innerHTML = `
          <div class="act-top">
            <span class="act-time">${esc(act.time)}</span>
            <button class="act-del" title="Remove activity" aria-label="Remove activity">✕</button>
          </div>
          <h4>${esc(act.title)}</h4>
          <p>${esc(act.note)}</p>
        `;
        item.querySelector(".act-del").addEventListener("click", () => {
          day[s.key].splice(actIdx, 1);
          saveState();
          renderItinerary();
        });
        list.appendChild(item);
      });
      cols.appendChild(card);
    });
  }

  // ==================== PACKING LIST ====================
  document.getElementById("addPackForm").addEventListener("submit", e => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;
    const name = document.getElementById("packItemName").value.trim();
    const cat = document.getElementById("packItemCat").value;
    if (!name) return;
    trip.packing.push({ id: "pk-" + Date.now(), name, cat, done: false });
    saveState();
    e.target.reset();
    renderPacking();
    showToast(`🧳 Added "${name}" to packing list`);
  });

  document.getElementById("uncheckAllPackBtn").addEventListener("click", () => {
    const trip = getActiveTrip();
    if (!trip) return;
    trip.packing.forEach(i => { i.done = false; });
    saveState();
    renderPacking();
  });

  function renderPacking() {
    const trip = getActiveTrip();
    if (!trip) {
      document.getElementById("packingSubtitle").textContent = "No trip selected — plan or open a trip first!";
      document.getElementById("packingStats").textContent = "0 / 0 packed (0%)";
      document.getElementById("packingProgressBar").style.width = "0%";
      document.getElementById("packingGrid").innerHTML = "";
      return;
    }
    document.getElementById("packingSubtitle").textContent = `Packing bags for: ${trip.title}`;
    const total = trip.packing.length;
    const done = trip.packing.filter(i => i.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    document.getElementById("packingStats").textContent = `${done} / ${total} packed (${pct}%)`;
    document.getElementById("packingProgressBar").style.width = `${pct}%`;

    const cats = [
      { key: "Clothes", title: "👗 Clothes" },
      { key: "Documents", title: "🛂 Documents" },
      { key: "Toiletries", title: "🧴 Toiletries" },
      { key: "Tech", title: "📸 Tech & Camera" },
      { key: "Extras", title: "🍓 Cozy Extras" }
    ];

    const grid = document.getElementById("packingGrid");
    grid.innerHTML = "";
    cats.forEach(c => {
      const items = trip.packing.filter(i => i.cat === c.key);
      if (!items.length) return;
      const card = document.createElement("div");
      card.className = "pack-cat-card";
      card.innerHTML = `<h3>${c.title}</h3><ul class="pack-list"></ul>`;
      const ul = card.querySelector(".pack-list");
      items.forEach(item => {
        const li = document.createElement("li");
        li.className = `pack-item ${item.done ? "done" : ""}`;
        li.innerHTML = `
          <label>
            <input type="checkbox" ${item.done ? "checked" : ""} />
            <span>${esc(item.name)}</span>
          </label>
          <button class="icon-del" aria-label="Delete item">✕</button>
        `;
        li.querySelector("input").addEventListener("change", ev => {
          item.done = ev.target.checked;
          saveState();
          renderPacking();
        });
        li.querySelector(".icon-del").addEventListener("click", () => {
          trip.packing = trip.packing.filter(p => p.id !== item.id);
          saveState();
          renderPacking();
        });
        ul.appendChild(li);
      });
      grid.appendChild(card);
    });
  }

  // ==================== BUDGET ====================
  document.getElementById("addExpenseForm").addEventListener("submit", e => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;
    const title = document.getElementById("expTitle").value.trim();
    const amount = Number(document.getElementById("expAmount").value);
    const cat = document.getElementById("expCategory").value;
    if (!title || !(amount > 0)) return;

    trip.expenses.unshift({ id: "ex-" + Date.now(), title, amount, cat });
    saveState();
    e.target.reset();
    renderBudget();
    showToast(`🪙 Logged ${formatMoney(amount, trip.currency)} for ${title}`);
  });

  function renderBudget() {
    const trip = getActiveTrip();
    if (!trip) {
      document.getElementById("budgetSubtitle").textContent = "No trip selected — plan or open a trip first!";
      document.getElementById("statTotalBudget").textContent = "$0";
      document.getElementById("statSpentBudget").textContent = "$0";
      document.getElementById("statRemainingBudget").textContent = "$0";
      document.getElementById("budgetCategories").innerHTML = "";
      document.getElementById("expenseList").innerHTML = "";
      return;
    }
    const spent = trip.expenses.reduce((sum, x) => sum + Number(x.amount || 0), 0);
    const remaining = trip.budget - spent;

    document.getElementById("budgetSubtitle").textContent = `${trip.title} · Currency: ${trip.currency}`;
    document.getElementById("statTotalBudget").textContent = formatMoney(trip.budget, trip.currency);
    document.getElementById("statSpentBudget").textContent = formatMoney(spent, trip.currency);
    const remEl = document.getElementById("statRemainingBudget");
    remEl.textContent = formatMoney(remaining, trip.currency);
    remEl.style.color = remaining < 0 ? "#c93b3b" : "var(--ink)";

    const cats = [
      { key: "Stay", label: "🛏️ Stay", color: "var(--pink)" },
      { key: "Food", label: "🍜 Food", color: "var(--yellow)" },
      { key: "Transport", label: "🚆 Transport", color: "var(--mint)" },
      { key: "Activities", label: "🎟️ Activities", color: "var(--teal)" },
      { key: "Shopping", label: "🎁 Shopping", color: "#d7c9f0" }
    ];

    const barsEl = document.getElementById("budgetCategories");
    barsEl.innerHTML = "";
    cats.forEach(c => {
      const catSum = trip.expenses.filter(x => x.cat === c.key).reduce((s, x) => s + Number(x.amount), 0);
      const pct = trip.budget > 0 ? Math.min(100, Math.round((catSum / trip.budget) * 100)) : 0;
      const row = document.createElement("div");
      row.className = "cat-bar-row";
      row.innerHTML = `
        <div class="cat-top">
          <span>${c.label}</span>
          <span>${formatMoney(catSum, trip.currency)} (${pct}%)</span>
        </div>
        <div class="cat-track">
          <div class="cat-fill" style="width:${pct}%;background:${c.color};"></div>
        </div>
      `;
      barsEl.appendChild(row);
    });

    const listEl = document.getElementById("expenseList");
    listEl.innerHTML = "";
    if (!trip.expenses.length) {
      listEl.innerHTML = `<li class="expense-row"><span>No expenses logged yet!</span></li>`;
      return;
    }
    trip.expenses.forEach(exp => {
      const li = document.createElement("li");
      li.className = "expense-row";
      li.innerHTML = `
        <div>
          <span>${esc(exp.title)}</span>
          <small>${esc(exp.cat)}</small>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span>${esc(formatMoney(exp.amount, trip.currency))}</span>
          <button class="icon-del" aria-label="Delete expense">✕</button>
        </div>
      `;
      li.querySelector(".icon-del").addEventListener("click", () => {
        trip.expenses = trip.expenses.filter(x => x.id !== exp.id);
        saveState();
        renderBudget();
      });
      listEl.appendChild(li);
    });
  }

  // ==================== MY TRIPS ====================
  function renderMyTrips() {
    document.getElementById("tripCountLabel").textContent = `${state.trips.length} TRIP${state.trips.length === 1 ? "" : "S"} SAVED`;
    const grid = document.getElementById("myTripsGrid");
    grid.innerHTML = "";

    state.trips.forEach(t => {
      const isActive = t.id === state.activeTripId;
      const card = document.createElement("article");
      card.className = `trip-card ${isActive ? "active-trip" : ""}`;
      card.innerHTML = `
        <div class="trip-card-top">
          <h3>${esc(t.title)}</h3>
          ${isActive ? `<span class="sticker-pill teal">Open</span>` : `<span class="stamp yellow">${esc(t.duration)}D</span>`}
        </div>
        <p class="trip-card-meta">📍 ${esc(t.destination)}</p>
        <p class="trip-card-meta">📅 ${esc(t.departDate)} → ${esc(t.returnDate)}</p>
        <p class="trip-card-meta">👥 ${esc(t.travellerType)} (${esc(t.travellerCount)}) · ${esc(t.pace)} Pace</p>
        <p class="trip-card-meta">💰 ${esc(formatMoney(t.budget, t.currency))} · 🛏️ ${esc(t.accommodation)}</p>
        <div class="trip-card-actions">
          <button class="btn btn-primary btn-sm open-btn">${isActive ? "View Itinerary" : "Open Trip"}</button>
          <button class="btn btn-mint btn-sm edit-btn">Edit</button>
          <button class="btn btn-cream btn-sm del-btn">Delete</button>
        </div>
      `;
      card.querySelector(".open-btn").addEventListener("click", () => {
        state.activeTripId = t.id;
        state.activeDayIndex = 0;
        savePrefs();
        navigateTo("itinerary");
        showToast(`📒 Opened "${t.title}"`);
      });
      card.querySelector(".edit-btn").addEventListener("click", () => {
        loadTripIntoForm(t);
        navigateTo("plan");
        showToast(`✏️ Editing "${t.title}"`);
      });
      card.querySelector(".del-btn").addEventListener("click", async () => {
        try {
          await apiRequest(`/api/trips/${encodeURIComponent(t.id)}`, { method: "DELETE" });
          state.trips = state.trips.filter(x => x.id !== t.id);
          if (state.activeTripId === t.id) {
            state.activeTripId = state.trips[0] ? state.trips[0].id : null;
            state.activeDayIndex = 0;
          }
          savePrefs();
          renderAll();
          showToast("🗑️ Trip deleted from database");
        } catch (_) {
          showToast("⚠️ Failed to delete trip");
        }
      });
      grid.appendChild(card);
    });
  }

  // ==================== DESTINATIONS ====================
  let currentDestFilter = "All";
  document.querySelectorAll("#destFilterBar .filter-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#destFilterBar .filter-chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentDestFilter = btn.dataset.filter;
      renderDestinations();
    });
  });

  function renderDestinations() {
    const grid = document.getElementById("destinationsGrid");
    grid.innerHTML = "";
    const filtered = currentDestFilter === "All"
      ? DESTINATIONS_DATA
      : DESTINATIONS_DATA.filter(d => d.tags.includes(currentDestFilter));

    filtered.forEach(d => {
      const card = document.createElement("article");
      card.className = "dest-polaroid";
      card.innerHTML = `
        <div class="dest-art" style="background:${d.bg};">
          <span>${d.emoji}</span>
          <span class="art-badge">${d.season}</span>
        </div>
        <h3>${d.name}</h3>
        <p>${d.blurb}</p>
        <div class="dest-tags">
          ${d.tags.map(tag => `<span class="dest-tag">${tag}</span>`).join("")}
          <span class="dest-tag">~${formatMoney(d.budget, d.currency)}</span>
        </div>
        <button class="btn btn-mint btn-sm plan-dest-btn">✨ Plan This Trip</button>
      `;
      card.querySelector(".plan-dest-btn").addEventListener("click", () => {
        state.editingTripId = null;
        const submitBtn = document.querySelector('#planTripForm button[type="submit"]');
        if (submitBtn) submitBtn.textContent = "✨ Create My Scrapbook Trip";
        fillPlanForm(d);
        navigateTo("plan");
        showToast(`✈️ Pre-filled ${d.name} in Plan Trip!`);
      });
      grid.appendChild(card);
    });
  }

  // ==================== HOME ACTIVE BANNER & FOOTER ====================
  function renderHomeBanner() {
    const trip = getActiveTrip();
    if (!trip) {
      document.getElementById("homeActiveTitle").textContent = "No Trips Yet";
      document.getElementById("homeActiveMeta").textContent = "Create your first trip in Plan Trip!";
      return;
    }
    document.getElementById("homeActiveTitle").textContent = trip.title;
    document.getElementById("homeActiveMeta").textContent =
      `${trip.duration} Days · ${trip.travellerType} (${trip.travellerCount}) · ${trip.styles.join(", ")} · ${trip.pace} Pace`;
  }

  document.getElementById("postcardForm").addEventListener("submit", e => {
    e.preventDefault();
    const input = document.getElementById("postcardEmail");
    const msg = document.getElementById("postcardMsg");
    if (!input.value.trim()) {
      msg.textContent = "Write a little note first!";
      return;
    }
    msg.textContent = `Stamped & tucked in your scrapbook: "${input.value.trim()}" 💌`;
    input.value = "";
  });

  function renderAll() {
    renderHomeBanner();
    renderItinerary();
    renderPacking();
    renderBudget();
    renderMyTrips();
    renderDestinations();
  }

  async function initApp() {
    try {
      const serverTrips = await apiRequest("/api/trips");
      if (Array.isArray(serverTrips)) {
        state.trips = serverTrips;
        if (!state.trips.some(t => t.id === state.activeTripId)) {
          state.activeTripId = state.trips[0] ? state.trips[0].id : null;
          state.activeDayIndex = 0;
        }
        renderAll();
      }
    } catch (_) {
      showToast("⚠️ Start server.py to connect database");
    }
  }

  renderAll();
  initApp();
})();
