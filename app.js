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

  const DEFAULT_TRIPS = [
    {
      id: "trip-kyoto",
      title: "Kyoto & Osaka Blossom Escape",
      destination: "Kyoto, Japan",
      departDate: "2026-04-10",
      returnDate: "2026-04-14",
      duration: 5,
      currency: "USD",
      budget: 2200,
      travellerType: "Couple / Pair",
      travellerCount: 2,
      styles: ["Cultural & Historic", "Romantic", "Foodie"],
      accommodation: "Heritage Ryokan / Inn",
      pace: "Balanced",
      days: [
        {
          city: "Kyoto (Gion)",
          hotel: "Hana-no-Ie Boutique Ryokan",
          mood: "Lanterns & Shrines",
          morning: [
            { time: "08:30 AM", title: "Fushimi Inari Torii Walk", note: "Arrive early for quiet photo spots under vermilion gates." },
            { time: "10:45 AM", title: "Matcha Parfait at Uji Tea House", note: "Try roasted hojicha soft-serve." }
          ],
          afternoon: [
            { time: "01:00 PM", title: "Nishiki Market Grazing", note: "Tamagoyaki skewers, yuzu mochi & sesame snacks." },
            { time: "03:30 PM", title: "Kiyomizu-dera Wooden Terrace", note: "Panoramic cherry blossom views over the valley." }
          ],
          evening: [
            { time: "06:30 PM", title: "Pontocho Alley Stroll", note: "Paper lanterns glowing beside the Kamogawa River." },
            { time: "08:00 PM", title: "Kaiseki Welcome Dinner", note: "Seasonal spring tasting menu." }
          ]
        },
        {
          city: "Kyoto (Arashiyama)",
          hotel: "Hana-no-Ie Boutique Ryokan",
          mood: "Bamboo & Riverboats",
          morning: [
            { time: "08:00 AM", title: "Arashiyama Bamboo Grove", note: "Peaceful morning breeze through towering green stalks." },
            { time: "10:00 AM", title: "Tenryu-ji Zen Garden", note: "Koi pond & mountain reflection." }
          ],
          afternoon: [
            { time: "12:30 PM", title: "Riverside Tofu Lunch", note: "Window table overlooking Katsura River." },
            { time: "02:30 PM", title: "Kimono Forest & Foot Bath", note: "Cute station pillars & warm cedar soak." }
          ],
          evening: [
            { time: "06:00 PM", title: "Ramen & Gyoza Stop", note: "Cozy counter seats near Kyoto Station." },
            { time: "08:15 PM", title: "Night Illumination at Nijo Castle", note: "Sakura projection art on castle walls." }
          ]
        },
        {
          city: "Nara (Day Trip)",
          hotel: "Hana-no-Ie Boutique Ryokan",
          mood: "Bowing Deer & Giants",
          morning: [
            { time: "09:00 AM", title: "JR Express to Nara", note: "45-minute scenic train ride." },
            { time: "10:00 AM", title: "Nara Deer Park", note: "Buy rice crackers and watch polite deer bow." }
          ],
          afternoon: [
            { time: "01:00 PM", title: "Todai-ji Great Buddha Hall", note: "Largest wooden temple & giant bronze Buddha." },
            { time: "03:30 PM", title: "Nakatanidou Mochi Pounding", note: "Warm mugwort mochi fresh off the mallet." }
          ],
          evening: [
            { time: "06:30 PM", title: "Return to Kyoto & Izakaya", note: "Yakitori skewers & yuzu soda." }
          ]
        },
        {
          city: "Osaka",
          hotel: "Mimaru Pastel Loft Namba",
          mood: "Neon & Street Food",
          morning: [
            { time: "09:30 AM", title: "Osaka Castle Park", note: "Moats lined with pink blossoms." },
            { time: "11:15 AM", title: "Kuromon Market Brunch", note: "Fresh strawberries & grilled scallops." }
          ],
          afternoon: [
            { time: "02:00 PM", title: "Nakazakicho Vintage Cafes", note: "Indie stationery shops & latte art." },
            { time: "04:30 PM", title: "Umeda Sky Observatory", note: "Golden hour over Osaka skyline." }
          ],
          evening: [
            { time: "07:00 PM", title: "Dotonbori Canal & Takoyaki", note: "Snap a polaroid by the Glico sign!" }
          ]
        },
        {
          city: "Kyoto / Departure",
          hotel: "Check-out",
          mood: "Souvenirs & Postcards",
          morning: [
            { time: "09:00 AM", title: "Fluffy Soufflé Pancakes", note: "Slow celebratory farewell breakfast." },
            { time: "11:00 AM", title: "Stationery & Stamp Shopping", note: "Pick up washi tape & eki stamps." }
          ],
          afternoon: [
            { time: "02:00 PM", title: "Haruka Airport Express", note: "Head to KIX with full memory cards." }
          ],
          evening: [
            { time: "06:00 PM", title: "Homebound Flight", note: "Organize polaroids in TravelMate!" }
          ]
        }
      ],
      packing: [
        { id: "p1", name: "Passport & JR Rail Pass", cat: "Documents", done: true },
        { id: "p2", name: "Light Trench Coat", cat: "Clothes", done: true },
        { id: "p3", name: "Comfy Walking Sneakers", cat: "Clothes", done: false },
        { id: "p4", name: "Polaroid Camera & Film", cat: "Tech", done: false },
        { id: "p5", name: "Power Bank & Adapter", cat: "Tech", done: true },
        { id: "p6", name: "Travel Toothbrush & Lip Balm", cat: "Toiletries", done: false },
        { id: "p7", name: "Stamp Notebook for Shrines", cat: "Extras", done: false }
      ],
      expenses: [
        { id: "e1", title: "Ryokan 3-Night Deposit", amount: 640, cat: "Stay" },
        { id: "e2", title: "Regional Rail Passes", amount: 220, cat: "Transport" },
        { id: "e3", title: "Matcha & Street Food Fund", amount: 145, cat: "Food" },
        { id: "e4", title: "Castle & Garden Tickets", amount: 65, cat: "Activities" },
        { id: "e5", title: "Washi Tape & Ceramic Cups", amount: 55, cat: "Shopping" }
      ]
    },
    {
      id: "trip-amalfi",
      title: "Amalfi Lemon & Sea Getaway",
      destination: "Amalfi Coast, Italy",
      departDate: "2026-06-18",
      returnDate: "2026-06-21",
      duration: 4,
      currency: "EUR",
      budget: 2400,
      travellerType: "Friends",
      travellerCount: 3,
      styles: ["Beach", "Foodie", "Romantic"],
      accommodation: "Boutique Hotel",
      pace: "Relaxed",
      days: [
        {
          city: "Positano",
          hotel: "Villa Limonata Sea View",
          mood: "Pastel Cliffs & Gelato",
          morning: [
            { time: "09:30 AM", title: "Espresso & Sfogliatella", note: "Terrace breakfast overlooking pastel houses." }
          ],
          afternoon: [
            { time: "01:30 PM", title: "Spiaggia Grande Beach Loungers", note: "Striped umbrellas & turquoise swims." }
          ],
          evening: [
            { time: "07:30 PM", title: "Cliffside Pasta alle Vongole", note: "Watch sunset boats bobbing in the bay." }
          ]
        },
        {
          city: "Ravello",
          hotel: "Villa Limonata Sea View",
          mood: "Gardens & Ceramics",
          morning: [
            { time: "10:00 AM", title: "Villa Cimbrone Terrace of Infinity", note: "Marble busts & sky-high sea views." }
          ],
          afternoon: [
            { time: "02:00 PM", title: "Hand-Painted Ceramic Shopping", note: "Lemon bowls & coastal tiles." }
          ],
          evening: [
            { time: "07:00 PM", title: "Sunset Aperitivo", note: "Citrus spritz & olives." }
          ]
        },
        {
          city: "Capri (Boat Day)",
          hotel: "Villa Limonata Sea View",
          mood: "Sea Caves & Lemonade",
          morning: [
            { time: "09:00 AM", title: "Wooden Gozzo Boat Charter", note: "Cruise past Faraglioni sea stacks." }
          ],
          afternoon: [
            { time: "01:30 PM", title: "Anacapri Chairlift to Monte Solaro", note: "360° island panorama." }
          ],
          evening: [
            { time: "08:00 PM", title: "Wood-Fired Pizza Night", note: "Classic Margherita & tiramisu." }
          ]
        },
        {
          city: "Amalfi Town",
          hotel: "Check-out",
          mood: "Cathedral Steps & Goodbye",
          morning: [
            { time: "09:30 AM", title: "Duomo di Sant'Andrea & Lemon Sorbet", note: "Served inside a giant Amalfi lemon!" }
          ],
          afternoon: [
            { time: "02:00 PM", title: "Ferry Back to Salerno", note: "Final sea breeze photos." }
          ],
          evening: [
            { time: "06:30 PM", title: "Train to Naples", note: "Heading home with lemon soaps." }
          ]
        }
      ],
      packing: [
        { id: "a1", name: "Linen Sundress / Shirts", cat: "Clothes", done: true },
        { id: "a2", name: "Straw Sunhat & Sunglasses", cat: "Clothes", done: true },
        { id: "a3", name: "Reef-Safe Sunscreen", cat: "Toiletries", done: false },
        { id: "a4", name: "EU Passport & Ferry Tickets", cat: "Documents", done: true },
        { id: "a5", name: "Waterproof Phone Pouch", cat: "Tech", done: false }
      ],
      expenses: [
        { id: "ae1", title: "Sea View Boutique Hotel", amount: 880, cat: "Stay" },
        { id: "ae2", title: "Capri Boat Excursion", amount: 310, cat: "Activities" },
        { id: "ae3", title: "Gelato & Trattoria Dinners", amount: 260, cat: "Food" },
        { id: "ae4", title: "Coastal Ferries & Transfers", amount: 140, cat: "Transport" }
      ]
    }
  ];

  const STORAGE_KEY = "travelmate_scrapbook_v1";

  let state = loadState();

  function loadState() {
    let activeTripId = DEFAULT_TRIPS[0].id;
    let activeDayIndex = 0;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.activeTripId) activeTripId = parsed.activeTripId;
        if (parsed && Number.isInteger(parsed.activeDayIndex)) activeDayIndex = parsed.activeDayIndex;
        if (parsed && Array.isArray(parsed.trips) && parsed.trips.length) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to default state
    }
    return {
      trips: structuredClone(DEFAULT_TRIPS),
      activeTripId,
      activeDayIndex
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        activeTripId: state.activeTripId,
        activeDayIndex: state.activeDayIndex
      }));
    } catch (_) {
      // Ignore storage quota issues
    }
    if (window.TravelMateDB) {
      window.TravelMateDB.saveAllTrips(state.trips).catch(() => {});
    }
  }

  function getActiveTrip() {
    return state.trips.find(t => t.id === state.activeTripId) || state.trips[0];
  }

  function formatMoney(amount, currency) {
    const sym = CURRENCY_SYMBOLS[currency] || "$";
    const num = Number(amount) || 0;
    return `${sym}${num.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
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

  function navigateTo(pageKey) {
    pages.forEach(p => p.classList.toggle("active", p.id === `page-${pageKey}`));
    navLinks.forEach(btn => btn.classList.toggle("active", btn.dataset.page === pageKey));
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderAll();
  }

  navLinks.forEach(btn => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.page));
  });

  document.querySelectorAll("[data-go]").forEach(el => {
    el.addEventListener("click", () => navigateTo(el.dataset.go));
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

  document.getElementById("planTripForm").addEventListener("submit", e => {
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

    const newTrip = {
      id: "trip-" + Date.now(),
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
      days: buildGeneratedDays(dest, duration, accommodation, styles, pace),
      packing: [
        { id: "pk-" + Date.now() + 1, name: "Passport / ID & Bookings", cat: "Documents", done: false },
        { id: "pk-" + Date.now() + 2, name: `${duration}x Cozy Outfits`, cat: "Clothes", done: false },
        { id: "pk-" + Date.now() + 3, name: "Comfortable Walking Shoes", cat: "Clothes", done: false },
        { id: "pk-" + Date.now() + 4, name: "Camera & Portable Charger", cat: "Tech", done: false },
        { id: "pk-" + Date.now() + 5, name: "Sunscreen & Lip Balm", cat: "Toiletries", done: false },
        { id: "pk-" + Date.now() + 6, name: "Scrapbook Pen & Washi Tape", cat: "Extras", done: false }
      ],
      expenses: [
        { id: "ex-" + Date.now() + 1, title: `${accommodation} Booking`, amount: Math.round(budget * 0.35), cat: "Stay" },
        { id: "ex-" + Date.now() + 2, title: "Transit & Local Passes", amount: Math.round(budget * 0.12), cat: "Transport" },
        { id: "ex-" + Date.now() + 3, title: "First Day Cafes & Snacks", amount: Math.round(budget * 0.08), cat: "Food" }
      ]
    };

    state.trips.unshift(newTrip);
    state.activeTripId = newTrip.id;
    state.activeDayIndex = 0;
    saveState();
    showToast(`✨ Created "${newTrip.title}"!`);
    navigateTo("itinerary");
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
    if (!trip) return;
    if (state.activeDayIndex >= trip.days.length) state.activeDayIndex = 0;

    document.getElementById("itinTitle").textContent = trip.title;
    document.getElementById("itinMetaBar").innerHTML = `
      <span class="meta-pill">📍 ${trip.destination}</span>
      <span class="meta-pill">📅 ${trip.departDate} → ${trip.returnDate} (${trip.duration} Days)</span>
      <span class="meta-pill">👥 ${trip.travellerType} (${trip.travellerCount})</span>
      <span class="meta-pill">🛏️ ${trip.accommodation}</span>
      <span class="meta-pill">⚡ ${trip.pace} Pace</span>
      <span class="meta-pill">💰 ${formatMoney(trip.budget, trip.currency)}</span>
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
        saveState();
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
            <span class="act-time">${act.time}</span>
            <button class="act-del" title="Remove activity" aria-label="Remove activity">✕</button>
          </div>
          <h4>${act.title}</h4>
          <p>${act.note}</p>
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
    trip.packing.forEach(i => { i.done = false; });
    saveState();
    renderPacking();
  });

  function renderPacking() {
    const trip = getActiveTrip();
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
            <span>${item.name}</span>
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
          <span>${exp.title}</span>
          <small>${exp.cat}</small>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span>${formatMoney(exp.amount, trip.currency)}</span>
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
          <h3>${t.title}</h3>
          ${isActive ? `<span class="sticker-pill teal">Open</span>` : `<span class="stamp yellow">${t.duration}D</span>`}
        </div>
        <p class="trip-card-meta">📍 ${t.destination}</p>
        <p class="trip-card-meta">📅 ${t.departDate} → ${t.returnDate}</p>
        <p class="trip-card-meta">👥 ${t.travellerType} (${t.travellerCount}) · ${t.pace} Pace</p>
        <p class="trip-card-meta">💰 ${formatMoney(t.budget, t.currency)} · 🛏️ ${t.accommodation}</p>
        <div class="trip-card-actions">
          <button class="btn btn-primary btn-sm open-btn">${isActive ? "View Itinerary" : "Open Trip"}</button>
          ${state.trips.length > 1 ? `<button class="btn btn-cream btn-sm del-btn">Delete</button>` : ""}
        </div>
      `;
      card.querySelector(".open-btn").addEventListener("click", () => {
        state.activeTripId = t.id;
        state.activeDayIndex = 0;
        saveState();
        navigateTo("itinerary");
        showToast(`📒 Opened "${t.title}"`);
      });
      const delBtn = card.querySelector(".del-btn");
      if (delBtn) {
        delBtn.addEventListener("click", () => {
          state.trips = state.trips.filter(x => x.id !== t.id);
          if (state.activeTripId === t.id) {
            state.activeTripId = state.trips[0].id;
            state.activeDayIndex = 0;
          }
          saveState();
          renderAll();
          showToast("🗑️ Trip removed from shelf");
        });
      }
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
    if (!trip) return;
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

  async function initDB() {
    if (!window.TravelMateDB) return;
    try {
      const dbTrips = await window.TravelMateDB.loadAllTrips();
      if (dbTrips && dbTrips.length) {
        state.trips = dbTrips;
        if (!state.trips.some(t => t.id === state.activeTripId)) {
          state.activeTripId = state.trips[0].id;
          state.activeDayIndex = 0;
        }
        renderAll();
      } else {
        await window.TravelMateDB.saveAllTrips(state.trips);
      }
    } catch (_) {
      // Keep in-memory state if IndexedDB is blocked
    }
  }

  renderAll();
  initDB();
})();
