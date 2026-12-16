(() => {
  const DB_NAME = "TravelMateDB";
  const DB_VERSION = 1;
  const STORES = ["trips", "itinerary", "packing", "budget"];

  function openDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        return reject(new Error("IndexedDB unavailable"));
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("trips")) {
          db.createObjectStore("trips", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("itinerary")) {
          const store = db.createObjectStore("itinerary", { keyPath: "id" });
          store.createIndex("tripId", "tripId", { unique: false });
        }
        if (!db.objectStoreNames.contains("packing")) {
          const store = db.createObjectStore("packing", { keyPath: "tripId" });
          store.createIndex("tripId", "tripId", { unique: true });
        }
        if (!db.objectStoreNames.contains("budget")) {
          const store = db.createObjectStore("budget", { keyPath: "id" });
          store.createIndex("tripId", "tripId", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function txDone(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  function getAllFromStore(store) {
    return new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveAllTrips(trips) {
    const db = await openDB();
    const tx = db.transaction(STORES, "readwrite");
    STORES.forEach(name => tx.objectStore(name).clear());

    const tripStore = tx.objectStore("trips");
    const itinStore = tx.objectStore("itinerary");
    const packStore = tx.objectStore("packing");
    const budgetStore = tx.objectStore("budget");

    trips.forEach(trip => {
      tripStore.put({
        id: trip.id,
        title: trip.title,
        destination: trip.destination,
        departDate: trip.departDate,
        returnDate: trip.returnDate,
        duration: trip.duration,
        currency: trip.currency,
        budget: trip.budget,
        travellerType: trip.travellerType,
        travellerCount: trip.travellerCount,
        styles: trip.styles,
        accommodation: trip.accommodation,
        pace: trip.pace
      });

      (trip.days || []).forEach((d, idx) => {
        itinStore.put({
          id: `${trip.id}-day-${idx + 1}`,
          tripId: trip.id,
          day: idx + 1,
          city: d.city,
          hotel: d.hotel,
          mood: d.mood,
          activities: {
            morning: d.morning || [],
            afternoon: d.afternoon || [],
            evening: d.evening || []
          }
        });
      });

      packStore.put({
        tripId: trip.id,
        items: trip.packing || []
      });

      (trip.expenses || []).forEach(exp => {
        budgetStore.put({
          id: exp.id,
          tripId: trip.id,
          category: exp.cat,
          title: exp.title,
          amount: Number(exp.amount) || 0
        });
      });
    });

    await txDone(tx);
  }

  async function loadAllTrips() {
    const db = await openDB();
    const tx = db.transaction(STORES, "readonly");
    const [tripRows, itinRows, packRows, budgetRows] = await Promise.all([
      getAllFromStore(tx.objectStore("trips")),
      getAllFromStore(tx.objectStore("itinerary")),
      getAllFromStore(tx.objectStore("packing")),
      getAllFromStore(tx.objectStore("budget"))
    ]);

    if (!tripRows.length) return null;

    return tripRows.map(t => {
      const days = itinRows
        .filter(r => r.tripId === t.id)
        .sort((a, b) => a.day - b.day)
        .map(r => ({
          city: r.city,
          hotel: r.hotel,
          mood: r.mood,
          morning: r.activities?.morning || [],
          afternoon: r.activities?.afternoon || [],
          evening: r.activities?.evening || []
        }));

      const packRecord = packRows.find(r => r.tripId === t.id);
      const expenses = budgetRows
        .filter(r => r.tripId === t.id)
        .map(r => ({
          id: r.id,
          title: r.title,
          amount: r.amount,
          cat: r.category
        }));

      return {
        ...t,
        days,
        packing: packRecord ? packRecord.items : [],
        expenses
      };
    });
  }

  window.TravelMateDB = {
    loadAllTrips,
    saveAllTrips
  };
})();
