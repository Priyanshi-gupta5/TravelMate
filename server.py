import json
import mimetypes
import os
import sqlite3
import time
import urllib.error
import urllib.request
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "db", "travelmate.db"))
SCHEMA_PATH = os.path.join(BASE_DIR, "db", "schema.sql")
ENV_PATH = os.path.join(BASE_DIR, ".env")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "openai/gpt-oss-120b"


def load_env():
    if not os.path.isfile(ENV_PATH):
        return
    with open(ENV_PATH, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


load_env()

SEED_TRIPS = [
    {
        "id": "trip-kyoto",
        "title": "Kyoto & Osaka Blossom Escape",
        "destination": "Kyoto, Japan",
        "departDate": "2026-04-10",
        "returnDate": "2026-04-14",
        "duration": 5,
        "currency": "USD",
        "budget": 2200,
        "travellerType": "Couple / Pair",
        "travellerCount": 2,
        "styles": ["Cultural & Historic", "Romantic", "Foodie"],
        "accommodation": "Heritage Ryokan / Inn",
        "pace": "Balanced",
        "days": [
            {
                "city": "Kyoto (Gion)",
                "hotel": "Hana-no-Ie Boutique Ryokan",
                "mood": "Lanterns & Shrines",
                "morning": [
                    {"time": "08:30 AM", "title": "Fushimi Inari Torii Walk", "note": "Arrive early for quiet photo spots under vermilion gates."},
                    {"time": "10:45 AM", "title": "Matcha Parfait at Uji Tea House", "note": "Try roasted hojicha soft-serve."}
                ],
                "afternoon": [
                    {"time": "01:00 PM", "title": "Nishiki Market Grazing", "note": "Tamagoyaki skewers, yuzu mochi & sesame snacks."},
                    {"time": "03:30 PM", "title": "Kiyomizu-dera Wooden Terrace", "note": "Panoramic cherry blossom views over the valley."}
                ],
                "evening": [
                    {"time": "06:30 PM", "title": "Pontocho Alley Stroll", "note": "Paper lanterns glowing beside the Kamogawa River."},
                    {"time": "08:00 PM", "title": "Kaiseki Welcome Dinner", "note": "Seasonal spring tasting menu."}
                ]
            },
            {
                "city": "Kyoto (Arashiyama)",
                "hotel": "Hana-no-Ie Boutique Ryokan",
                "mood": "Bamboo & Riverboats",
                "morning": [
                    {"time": "08:00 AM", "title": "Arashiyama Bamboo Grove", "note": "Peaceful morning breeze through towering green stalks."},
                    {"time": "10:00 AM", "title": "Tenryu-ji Zen Garden", "note": "Koi pond & mountain reflection."}
                ],
                "afternoon": [
                    {"time": "12:30 PM", "title": "Riverside Tofu Lunch", "note": "Window table overlooking Katsura River."},
                    {"time": "02:30 PM", "title": "Kimono Forest & Foot Bath", "note": "Cute station pillars & warm cedar soak."}
                ],
                "evening": [
                    {"time": "06:00 PM", "title": "Ramen & Gyoza Stop", "note": "Cozy counter seats near Kyoto Station."}
                ]
            },
            {
                "city": "Nara (Day Trip)",
                "hotel": "Hana-no-Ie Boutique Ryokan",
                "mood": "Bowing Deer & Giants",
                "morning": [
                    {"time": "09:00 AM", "title": "JR Express to Nara", "note": "45-minute scenic train ride."},
                    {"time": "10:00 AM", "title": "Nara Deer Park", "note": "Buy rice crackers and watch polite deer bow."}
                ],
                "afternoon": [
                    {"time": "01:00 PM", "title": "Todai-ji Great Buddha Hall", "note": "Largest wooden temple & giant bronze Buddha."}
                ],
                "evening": [
                    {"time": "06:30 PM", "title": "Return to Kyoto & Izakaya", "note": "Yakitori skewers & yuzu soda."}
                ]
            },
            {
                "city": "Osaka",
                "hotel": "Mimaru Pastel Loft Namba",
                "mood": "Neon & Street Food",
                "morning": [
                    {"time": "09:30 AM", "title": "Osaka Castle Park", "note": "Moats lined with pink blossoms."}
                ],
                "afternoon": [
                    {"time": "02:00 PM", "title": "Nakazakicho Vintage Cafes", "note": "Indie stationery shops & latte art."}
                ],
                "evening": [
                    {"time": "07:00 PM", "title": "Dotonbori Canal & Takoyaki", "note": "Snap a polaroid by the Glico sign!"}
                ]
            },
            {
                "city": "Kyoto / Departure",
                "hotel": "Check-out",
                "mood": "Souvenirs & Postcards",
                "morning": [
                    {"time": "09:00 AM", "title": "Fluffy Soufflé Pancakes", "note": "Slow celebratory farewell breakfast."}
                ],
                "afternoon": [
                    {"time": "02:00 PM", "title": "Haruka Airport Express", "note": "Head to KIX with full memory cards."}
                ],
                "evening": [
                    {"time": "06:00 PM", "title": "Homebound Flight", "note": "Organize polaroids in TravelMate!"}
                ]
            }
        ],
        "packing": [
            {"id": "p1", "name": "Passport & JR Rail Pass", "cat": "Documents", "done": True},
            {"id": "p2", "name": "Light Trench Coat", "cat": "Clothes", "done": True},
            {"id": "p3", "name": "Comfy Walking Sneakers", "cat": "Clothes", "done": False},
            {"id": "p4", "name": "Polaroid Camera & Film", "cat": "Tech", "done": False},
            {"id": "p5", "name": "Power Bank & Adapter", "cat": "Tech", "done": True},
            {"id": "p6", "name": "Travel Toothbrush & Lip Balm", "cat": "Toiletries", "done": False},
            {"id": "p7", "name": "Stamp Notebook for Shrines", "cat": "Extras", "done": False}
        ],
        "expenses": [
            {"id": "e1", "title": "Ryokan 3-Night Deposit", "amount": 640, "cat": "Stay"},
            {"id": "e2", "title": "Regional Rail Passes", "amount": 220, "cat": "Transport"},
            {"id": "e3", "title": "Matcha & Street Food Fund", "amount": 145, "cat": "Food"},
            {"id": "e4", "title": "Castle & Garden Tickets", "amount": 65, "cat": "Activities"},
            {"id": "e5", "title": "Washi Tape & Ceramic Cups", "amount": 55, "cat": "Shopping"}
        ]
    },
    {
        "id": "trip-amalfi",
        "title": "Amalfi Lemon & Sea Getaway",
        "destination": "Amalfi Coast, Italy",
        "departDate": "2026-06-18",
        "returnDate": "2026-06-21",
        "duration": 4,
        "currency": "EUR",
        "budget": 2400,
        "travellerType": "Friends",
        "travellerCount": 3,
        "styles": ["Beach", "Foodie", "Romantic"],
        "accommodation": "Boutique Hotel",
        "pace": "Relaxed",
        "days": [
            {
                "city": "Positano",
                "hotel": "Villa Limonata Sea View",
                "mood": "Pastel Cliffs & Gelato",
                "morning": [{"time": "09:30 AM", "title": "Espresso & Sfogliatella", "note": "Terrace breakfast overlooking pastel houses."}],
                "afternoon": [{"time": "01:30 PM", "title": "Spiaggia Grande Beach Loungers", "note": "Striped umbrellas & turquoise swims."}],
                "evening": [{"time": "07:30 PM", "title": "Cliffside Pasta alle Vongole", "note": "Watch sunset boats bobbing in the bay."}]
            },
            {
                "city": "Ravello",
                "hotel": "Villa Limonata Sea View",
                "mood": "Gardens & Ceramics",
                "morning": [{"time": "10:00 AM", "title": "Villa Cimbrone Terrace of Infinity", "note": "Marble busts & sky-high sea views."}],
                "afternoon": [{"time": "02:00 PM", "title": "Hand-Painted Ceramic Shopping", "note": "Lemon bowls & coastal tiles."}],
                "evening": [{"time": "07:00 PM", "title": "Sunset Aperitivo", "note": "Citrus spritz & olives."}]
            },
            {
                "city": "Capri (Boat Day)",
                "hotel": "Villa Limonata Sea View",
                "mood": "Sea Caves & Lemonade",
                "morning": [{"time": "09:00 AM", "title": "Wooden Gozzo Boat Charter", "note": "Cruise past Faraglioni sea stacks."}],
                "afternoon": [{"time": "01:30 PM", "title": "Anacapri Chairlift to Monte Solaro", "note": "360° island panorama."}],
                "evening": [{"time": "08:00 PM", "title": "Wood-Fired Pizza Night", "note": "Classic Margherita & tiramisu."}]
            },
            {
                "city": "Amalfi Town",
                "hotel": "Check-out",
                "mood": "Cathedral Steps & Goodbye",
                "morning": [{"time": "09:30 AM", "title": "Duomo di Sant'Andrea & Lemon Sorbet", "note": "Served inside a giant Amalfi lemon!"}],
                "afternoon": [{"time": "02:00 PM", "title": "Ferry Back to Salerno", "note": "Final sea breeze photos."}],
                "evening": [{"time": "06:30 PM", "title": "Train to Naples", "note": "Heading home with lemon soaps."}]
            }
        ],
        "packing": [
            {"id": "a1", "name": "Linen Sundress / Shirts", "cat": "Clothes", "done": True},
            {"id": "a2", "name": "Straw Sunhat & Sunglasses", "cat": "Clothes", "done": True},
            {"id": "a3", "name": "Reef-Safe Sunscreen", "cat": "Toiletries", "done": False},
            {"id": "a4", "name": "EU Passport & Ferry Tickets", "cat": "Documents", "done": True},
            {"id": "a5", "name": "Waterproof Phone Pouch", "cat": "Tech", "done": False}
        ],
        "expenses": [
            {"id": "ae1", "title": "Sea View Boutique Hotel", "amount": 880, "cat": "Stay"},
            {"id": "ae2", "title": "Capri Boat Excursion", "amount": 310, "cat": "Activities"},
            {"id": "ae3", "title": "Gelato & Trattoria Dinners", "amount": 260, "cat": "Food"},
            {"id": "ae4", "title": "Coastal Ferries & Transfers", "amount": 140, "cat": "Transport"}
        ]
    }
]


@contextmanager
def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with get_conn() as conn:
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            conn.executescript(f.read())
        count = conn.execute("SELECT COUNT(*) FROM trips").fetchone()[0]
        if count == 0:
            for trip in SEED_TRIPS:
                upsert_trip(conn, trip)


def upsert_trip(conn, trip):
    conn.execute(
        """
        INSERT INTO trips (
            id, title, destination, depart_date, return_date, duration,
            currency, budget, traveller_type, traveller_count, styles, accommodation, pace
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            destination = excluded.destination,
            depart_date = excluded.depart_date,
            return_date = excluded.return_date,
            duration = excluded.duration,
            currency = excluded.currency,
            budget = excluded.budget,
            traveller_type = excluded.traveller_type,
            traveller_count = excluded.traveller_count,
            styles = excluded.styles,
            accommodation = excluded.accommodation,
            pace = excluded.pace
        """,
        (
            trip["id"],
            trip["title"],
            trip["destination"],
            trip["departDate"],
            trip["returnDate"],
            int(trip["duration"]),
            trip["currency"],
            float(trip["budget"]),
            trip["travellerType"],
            int(trip["travellerCount"]),
            json.dumps(trip.get("styles", [])),
            trip["accommodation"],
            trip["pace"],
        ),
    )

    conn.execute("DELETE FROM itinerary WHERE trip_id = ?", (trip["id"],))
    for idx, day in enumerate(trip.get("days", []), start=1):
        conn.execute(
            "INSERT INTO itinerary (id, trip_id, day, city, hotel, mood, activities) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                f"{trip['id']}-day-{idx}",
                trip["id"],
                idx,
                day.get("city", trip["destination"]),
                day.get("hotel", trip["accommodation"]),
                day.get("mood", ""),
                json.dumps({
                    "morning": day.get("morning", []),
                    "afternoon": day.get("afternoon", []),
                    "evening": day.get("evening", []),
                }),
            ),
        )

    conn.execute("DELETE FROM packing WHERE trip_id = ?", (trip["id"],))
    conn.execute(
        "INSERT INTO packing (id, trip_id, items) VALUES (?, ?, ?)",
        (f"{trip['id']}-pack", trip["id"], json.dumps(trip.get("packing", []))),
    )

    conn.execute("DELETE FROM budget WHERE trip_id = ?", (trip["id"],))
    for exp in trip.get("expenses", []):
        conn.execute(
            "INSERT INTO budget (id, trip_id, category, title, amount) VALUES (?, ?, ?, ?, ?)",
            (exp["id"], trip["id"], exp["cat"], exp["title"], float(exp["amount"])),
        )


def fetch_trip(conn, trip_id):
    row = conn.execute("SELECT * FROM trips WHERE id = ?", (trip_id,)).fetchone()
    if not row:
        return None
    itin_rows = conn.execute(
        "SELECT * FROM itinerary WHERE trip_id = ? ORDER BY day ASC", (trip_id,)
    ).fetchall()
    pack_row = conn.execute(
        "SELECT items FROM packing WHERE trip_id = ?", (trip_id,)
    ).fetchone()
    budget_rows = conn.execute(
        "SELECT id, category, title, amount FROM budget WHERE trip_id = ?", (trip_id,)
    ).fetchall()

    days = []
    for r in itin_rows:
        acts = json.loads(r["activities"])
        days.append({
            "city": r["city"],
            "hotel": r["hotel"],
            "mood": r["mood"] or "",
            "morning": acts.get("morning", []),
            "afternoon": acts.get("afternoon", []),
            "evening": acts.get("evening", []),
        })

    return {
        "id": row["id"],
        "title": row["title"],
        "destination": row["destination"],
        "departDate": row["depart_date"],
        "returnDate": row["return_date"],
        "duration": row["duration"],
        "currency": row["currency"],
        "budget": row["budget"],
        "travellerType": row["traveller_type"],
        "travellerCount": row["traveller_count"],
        "styles": json.loads(row["styles"]),
        "accommodation": row["accommodation"],
        "pace": row["pace"],
        "days": days,
        "packing": json.loads(pack_row["items"]) if pack_row else [],
        "expenses": [
            {"id": b["id"], "title": b["title"], "amount": b["amount"], "cat": b["category"]}
            for b in budget_rows
        ],
    }


def fetch_all_trips(conn):
    ids = [r["id"] for r in conn.execute("SELECT id FROM trips ORDER BY rowid DESC").fetchall()]
    return [fetch_trip(conn, tid) for tid in ids]


VALID_PACK_CATS = {"Clothes", "Documents", "Toiletries", "Tech", "Extras"}
VALID_BUDGET_CATS = {"Stay", "Food", "Transport", "Activities", "Shopping"}


def generate_trip_with_groq(prefs):
    api_key = os.environ.get("XAI_API_KEY", "").strip()
    if not api_key or api_key in {"$$$$$", "your_groq_api_key_here"}:
        raise ValueError("Server XAI_API_KEY is missing or still a placeholder in .env")

    duration = max(1, min(14, int(prefs.get("duration") or 4)))
    styles = ", ".join(prefs.get("styles") or ["Cultural & Historic"])
    prompt = f"""Plan a {duration}-day trip and return ONLY valid JSON (no markdown).
Preferences:
- Destination: {prefs.get("destination")}
- Dates: {prefs.get("departDate")} to {prefs.get("returnDate")} ({duration} days)
- Budget: {prefs.get("budget")} {prefs.get("currency")}
- Travellers: {prefs.get("travellerType")} ({prefs.get("travellerCount")})
- Styles: {styles}
- Accommodation: {prefs.get("accommodation")}
- Pace: {prefs.get("pace")}

Return JSON with this exact shape:
{{
  "title": "Short catchy trip title",
  "summary": "2-sentence trip summary mentioning expected seasonal weather",
  "days": [
    {{
      "city": "City or neighborhood name",
      "hotel": "Realistic stay matching {prefs.get("accommodation")}",
      "mood": "2-3 word day theme",
      "morning": [{{"time": "09:00 AM", "title": "Activity", "note": "Short tip"}}],
      "afternoon": [{{"time": "01:30 PM", "title": "Activity", "note": "Short tip"}}],
      "evening": [{{"time": "07:00 PM", "title": "Activity", "note": "Short tip"}}]
    }}
  ],
  "packing": [
    {{"name": "Weather-appropriate item", "cat": "Clothes|Documents|Toiletries|Tech|Extras"}}
  ],
  "expenses": [
    {{"title": "Budget item", "amount": 100, "cat": "Stay|Food|Transport|Activities|Shopping"}}
  ]
}}
Ensure "days" has exactly {duration} items, "packing" includes 6-10 weather-aware items, and "expenses" includes 5-6 items covering the categories within {prefs.get("budget")} {prefs.get("currency")}."""

    body = json.dumps({
        "model": GROQ_MODEL,
        "temperature": 0.6,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You are TravelMate, a travel planner returning strictly valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }).encode("utf-8")

    req = urllib.request.Request(
        GROQ_URL,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "TravelMate/1.0"
        }
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"Groq API error ({err.code}): {detail[:180]}")
    except urllib.error.URLError as err:
        raise RuntimeError(f"Network error contacting Groq: {err.reason}")

    content = raw["choices"][0]["message"]["content"].strip()
    if content.startswith("```"):
        content = content.strip("`").lstrip("json").strip()
    return json.loads(content)


def normalize_generated_trip(prefs, ai_data):
    ts = int(time.time() * 1000)
    trip_id = f"trip-{ts}"
    duration = max(1, min(14, int(prefs.get("duration") or 4)))
    dest = (prefs.get("destination") or "Dream Getaway").strip()
    city_fallback = dest.split(",")[0].strip() or dest

    raw_days = ai_data.get("days") if isinstance(ai_data.get("days"), list) else []
    days = []
    for idx in range(duration):
        src = raw_days[idx] if idx < len(raw_days) and isinstance(raw_days[idx], dict) else {}

        def norm_slot(key, default_time, default_title):
            items = src.get(key) if isinstance(src.get(key), list) else []
            cleaned = [
                {
                    "time": str(x.get("time") or default_time),
                    "title": str(x.get("title") or default_title),
                    "note": str(x.get("note") or "")
                }
                for x in items if isinstance(x, dict) and x.get("title")
            ]
            return cleaned or [{"time": default_time, "title": default_title, "note": "Explore at your own pace."}]

        days.append({
            "city": str(src.get("city") or city_fallback),
            "hotel": str(src.get("hotel") or prefs.get("accommodation") or "Boutique Stay"),
            "mood": str(src.get("mood") or "Explore & Enjoy"),
            "morning": norm_slot("morning", "09:00 AM", f"Morning stroll in {city_fallback}"),
            "afternoon": norm_slot("afternoon", "01:30 PM", f"Local lunch & sights in {city_fallback}"),
            "evening": norm_slot("evening", "07:00 PM", f"Dinner & sunset walk in {city_fallback}")
        })

    raw_pack = ai_data.get("packing") if isinstance(ai_data.get("packing"), list) else []
    packing = []
    for i, item in enumerate(raw_pack):
        if isinstance(item, dict) and item.get("name"):
            cat = item.get("cat") if item.get("cat") in VALID_PACK_CATS else "Extras"
            packing.append({"id": f"pk-{ts}-{i}", "name": str(item["name"]), "cat": cat, "done": False})
    if not packing:
        packing = [{"id": f"pk-{ts}-0", "name": "Passport / ID & Bookings", "cat": "Documents", "done": False}]

    raw_exp = ai_data.get("expenses") if isinstance(ai_data.get("expenses"), list) else []
    expenses = []
    for i, item in enumerate(raw_exp):
        if isinstance(item, dict) and item.get("title"):
            cat = item.get("cat") if item.get("cat") in VALID_BUDGET_CATS else "Activities"
            try:
                amt = round(max(1.0, float(item.get("amount") or 50)), 2)
            except (TypeError, ValueError):
                amt = 50.0
            expenses.append({"id": f"ex-{ts}-{i}", "title": str(item["title"]), "amount": amt, "cat": cat})

    return {
        "id": trip_id,
        "title": str(ai_data.get("title") or f"{city_fallback} Scrapbook Trip"),
        "summary": str(ai_data.get("summary") or ""),
        "destination": dest,
        "departDate": str(prefs.get("departDate") or ""),
        "returnDate": str(prefs.get("returnDate") or ""),
        "duration": duration,
        "currency": str(prefs.get("currency") or "USD"),
        "budget": float(prefs.get("budget") or 1000),
        "travellerType": str(prefs.get("travellerType") or "Couple / Pair"),
        "travellerCount": int(prefs.get("travellerCount") or 2),
        "styles": prefs.get("styles") or ["Cultural & Historic"],
        "accommodation": str(prefs.get("accommodation") or "Boutique Hotel"),
        "pace": str(prefs.get("pace") or "Balanced"),
        "days": days,
        "packing": packing,
        "expenses": expenses
    }


STATIC_FILES = {"index.html", "styles.css", "app.js"}


class TravelMateHandler(BaseHTTPRequestHandler):
    def _send_json(self, data, status=200):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        if not length:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_GET(self):
        path = urlparse(self.path).path

        if path == "/api/trips":
            with get_conn() as conn:
                return self._send_json(fetch_all_trips(conn))

        if path.startswith("/api/trips/"):
            trip_id = path.split("/api/trips/", 1)[1].strip("/")
            with get_conn() as conn:
                trip = fetch_trip(conn, trip_id)
            return self._send_json(trip, 200) if trip else self._send_json({"error": "Not found"}, 404)

        rel = "index.html" if path == "/" else path.lstrip("/")
        if rel not in STATIC_FILES:
            self.send_error(404)
            return

        file_path = os.path.join(BASE_DIR, rel)
        if not os.path.isfile(file_path):
            self.send_error(404)
            return

        mime, _ = mimetypes.guess_type(file_path)
        with open(file_path, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            payload = self._read_json()
        except (ValueError, UnicodeDecodeError):
            return self._send_json({"error": "Invalid JSON body"}, 400)

        if path == "/generate-trip":
            if not payload.get("destination"):
                return self._send_json({"error": "Destination is required"}, 400)
            try:
                ai_data = generate_trip_with_groq(payload)
                trip = normalize_generated_trip(payload, ai_data)
                with get_conn() as conn:
                    upsert_trip(conn, trip)
                    saved = fetch_trip(conn, trip["id"])
                saved["summary"] = trip["summary"]
                return self._send_json(saved, 201)
            except ValueError as err:
                return self._send_json({"error": str(err)}, 400)
            except Exception as err:
                return self._send_json({"error": str(err)}, 502)

        if path != "/api/trips":
            return self._send_json({"error": "Not found"}, 404)
        if not payload.get("id"):
            return self._send_json({"error": "Trip id is required"}, 400)
        with get_conn() as conn:
            upsert_trip(conn, payload)
            saved = fetch_trip(conn, payload["id"])
        return self._send_json(saved, 201)

    def do_PUT(self):
        path = urlparse(self.path).path
        if not path.startswith("/api/trips/"):
            return self._send_json({"error": "Not found"}, 404)
        trip_id = path.split("/api/trips/", 1)[1].strip("/")
        try:
            payload = self._read_json()
        except (ValueError, UnicodeDecodeError):
            return self._send_json({"error": "Invalid JSON body"}, 400)
        payload["id"] = trip_id
        with get_conn() as conn:
            if not fetch_trip(conn, trip_id):
                return self._send_json({"error": "Not found"}, 404)
            upsert_trip(conn, payload)
            saved = fetch_trip(conn, trip_id)
        return self._send_json(saved, 200)

    def do_DELETE(self):
        path = urlparse(self.path).path
        if not path.startswith("/api/trips/"):
            return self._send_json({"error": "Not found"}, 404)
        trip_id = path.split("/api/trips/", 1)[1].strip("/")
        with get_conn() as conn:
            cur = conn.execute("DELETE FROM trips WHERE id = ?", (trip_id,))
            if cur.rowcount == 0:
                return self._send_json({"error": "Not found"}, 404)
        return self._send_json({"deleted": trip_id}, 200)

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    init_db()
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", 8000))
    server = ThreadingHTTPServer((host, port), TravelMateHandler)
    print(f"TravelMate running at http://127.0.0.1:{port}")
    server.serve_forever()
