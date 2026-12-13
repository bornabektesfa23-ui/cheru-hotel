import React, { useState, useEffect } from "react";
import { HashRouter, Routes, Route, Link } from "react-router-dom";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "./firebase";
import Admin from "./Admin";
import {
  BedDouble,
  Utensils,
  Wine,
  ShieldCheck,
  Wifi,
  MapPin,
  Phone,
  Clock,
  Sparkles,
  Star,
  Coffee,
  Lock,
} from "lucide-react";

// Default starter showcase items (so the site looks complete even before admin uploads)
const DEFAULT_ITEMS = [
  {
    id: "def-1",
    category: "bedroom",
    title: "Executive Deluxe Suite",
    price: "1,800 ETB / Night",
    description: "Spacious king-size bed, private hot shower, high-speed Wi-Fi, flat-screen TV, and scenic Gimbi town view.",
    imageUrl: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "def-2",
    category: "bedroom",
    title: "Standard Comfort Room",
    price: "1,200 ETB / Night",
    description: "Cozy, spotless room with fresh linens, orthopedic mattress, 24/7 room service, and complimentary breakfast.",
    imageUrl: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "def-3",
    category: "food",
    title: "Cheru Special Tibs & Traditional Platter",
    price: "450 ETB",
    description: "Freshly prepared prime beef tibs served sizzling with injera, homemade ayib, and organic local spices.",
    imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "def-4",
    category: "food",
    title: "Grilled Tilapia & Herb Rice",
    price: "400 ETB",
    description: "Freshly caught fish seasoned with lemon, garlic, and herbs, served alongside steamed vegetables.",
    imageUrl: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "def-5",
    category: "drink",
    title: "Authentic Wollega Organic Coffee",
    price: "80 ETB",
    description: "Freshly roasted and brewed Gimbi highland Arabica coffee served in traditional ceremony style.",
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "def-6",
    category: "drink",
    title: "Fresh Tropical Fruit Smoothies & Chilled Drinks",
    price: "150 ETB",
    description: "Blended avocado, mango, and papaya juices alongside cold beers, wines, and soft drinks.",
    imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
  },
];

const DEFAULT_QUALITIES = [
  {
    icon: ShieldCheck,
    title: "24/7 Security & Safe Parking",
    description: "Gated compound with round-the-clock security guards and spacious private parking for guests.",
  },
  {
    icon: Sparkles,
    title: "Spotless Hygiene & Housekeeping",
    description: "Daily room sanitization, fresh linens, and strict kitchen cleanliness standards.",
  },
  {
    icon: Wifi,
    title: "High-Speed Wi-Fi & Backup Power",
    description: "Uninterrupted electricity with standby generator and reliable internet across all rooms and dining areas.",
  },
  {
    icon: Coffee,
    title: "Warm Wollega Hospitality",
    description: "Attentive, friendly staff dedicated to making every traveler and local guest feel right at home in Gimbi.",
  },
];

function HomePage() {
  const [dbItems, setDbItems] = useState([]);
  const [menuFilter, setMenuFilter] = useState("all");

  useEffect(() => {
    const loadHotelData = async () => {
      try {
        const q = query(collection(db, "hotel_items"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setDbItems(fetched);
      } catch (err) {
        console.error("Using default showcase data:", err);
      }
    };
    loadHotelData();
  }, []);

  // Combine live Admin-uploaded items with default items (or show live items first)
  const allItems = dbItems.length > 0 ? [...dbItems, ...DEFAULT_ITEMS] : DEFAULT_ITEMS;

  const bedrooms = allItems.filter((i) => i.category === "bedroom");
  const foodAndDrinks = allItems.filter((i) => i.category === "food" || i.category === "drink");
  const customQualities = dbItems.filter((i) => i.category === "quality");

  const filteredMenu =
    menuFilter === "all"
      ? foodAndDrinks
      : foodAndDrinks.filter((item) => item.category === menuFilter);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-stone-950/95 backdrop-blur text-white border-b border-stone-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2">
            <span className="text-2xl font-extrabold tracking-wide text-amber-400">CHERU</span>
            <span className="text-2xl font-light tracking-widest text-white">HOTEL</span>
          </a>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-300">
            <a href="#bedrooms" className="hover:text-amber-400 transition">Bedrooms</a>
            <a href="#dining" className="hover:text-amber-400 transition">Food & Drinks</a>
            <a href="#qualities" className="hover:text-amber-400 transition">Our Qualities</a>
            <a href="#contact" className="hover:text-amber-400 transition">Location</a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              Book / Visit
            </a>
            <Link
              to="/admin"
              title="Hotel Staff Login"
              className="p-2 text-stone-400 hover:text-amber-400 transition"
            >
              <Lock className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header
        id="top"
        className="relative bg-stone-900 text-white py-28 px-6 flex items-center justify-center text-center overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80"
          alt="Cheru Hotel Gimbi"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold uppercase tracking-widest mb-6">
            <MapPin className="w-3.5 h-3.5" /> Gimbi, West Wollega, Ethiopia
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6">
            Comfort, Fine Dining & Warm Hospitality at <span className="text-amber-400">Cheru Hotel</span>
          </h1>
          <p className="text-lg text-stone-200 mb-8 max-w-2xl mx-auto">
            Experience restful bedrooms, authentic Ethiopian and international dishes, and refreshing drinks in the heart of Gimbi.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#bedrooms"
              className="px-7 py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl shadow-lg transition"
            >
              Explore Bedrooms
            </a>
            <a
              href="#dining"
              className="px-7 py-3.5 bg-white/10 hover:bg-white/20 backdrop-blur border border-white/25 text-white font-semibold rounded-xl transition"
            >
              View Food & Drinks
            </a>
          </div>
        </div>
      </header>

      {/* Section 1: Bedrooms */}
      <section id="bedrooms" className="py-20 px-6 max-w-6xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-amber-700 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <BedDouble className="w-4 h-4" /> Accommodation
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
              Restful Bedrooms & Suites
            </h2>
          </div>
          <p className="text-stone-600 max-w-md text-sm">
            Clean, quiet, and well-furnished rooms designed for business travelers, families, and visitors in Gimbi.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bedrooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-60 bg-stone-200">
                  <img
                    src={room.imageUrl || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80"}
                    alt={room.title}
                    className="w-full h-full object-cover"
                  />
                  {room.price && (
                    <span className="absolute bottom-3 right-3 bg-stone-900/90 text-amber-400 font-bold text-sm px-3.5 py-1.5 rounded-lg">
                      {room.price}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-stone-900 mb-2">{room.title}</h3>
                  <p className="text-stone-600 text-sm leading-relaxed">{room.description}</p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <a
                  href="#contact"
                  className="block text-center w-full py-2.5 rounded-lg bg-stone-100 hover:bg-amber-600 hover:text-white text-stone-800 font-semibold text-sm transition"
                >
                  Inquire Availability
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Food & Drinks */}
      <section id="dining" className="py-20 px-6 bg-stone-100 border-y border-stone-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-amber-700 font-bold text-sm uppercase tracking-wider inline-flex items-center gap-2">
              <Utensils className="w-4 h-4" /> Restaurant & Lounge
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
              Fresh Foods & Refreshing Drinks
            </h2>
            <p className="text-stone-600 mt-3 text-sm">
              From traditional Ethiopian delicacies and sizzling grills to freshly roasted Gimbi coffee and chilled beverages.
            </p>

            {/* Category Filter Buttons */}
            <div className="inline-flex bg-white p-1.5 rounded-xl border border-stone-200 mt-6 shadow-xs">
              <button
                onClick={() => setMenuFilter("all")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  menuFilter === "all" ? "bg-amber-700 text-white" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                All Menu
              </button>
              <button
                onClick={() => setMenuFilter("food")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  menuFilter === "food" ? "bg-amber-700 text-white" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Utensils className="w-3.5 h-3.5" /> Foods
              </button>
              <button
                onClick={() => setMenuFilter("drink")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  menuFilter === "drink" ? "bg-amber-700 text-white" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Wine className="w-3.5 h-3.5" /> Drinks
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-xs hover:shadow-md transition"
              >
                <div className="h-48 bg-stone-200 relative">
                  <img
                    src={item.imageUrl || "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80"}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 text-stone-800 text-xs font-bold uppercase px-2.5 py-1 rounded-md shadow-xs">
                    {item.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="font-bold text-lg text-stone-900">{item.title}</h3>
                    {item.price && (
                      <span className="font-bold text-amber-700 text-sm whitespace-nowrap">
                        {item.price}
                      </span>
                    )}
                  </div>
                  <p className="text-stone-600 text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Hotel Qualities */}
      <section id="qualities" className="py-20 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-amber-700 font-bold text-sm uppercase tracking-wider inline-flex items-center gap-2">
            <Star className="w-4 h-4" /> Why Guests Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
            Qualities That Set Cheru Hotel Apart
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DEFAULT_QUALITIES.map((q, idx) => {
            const IconComponent = q.icon;
            return (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs hover:border-amber-400 transition"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-stone-900 mb-2">{q.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{q.description}</p>
              </div>
            );
          })}

          {/* Any extra qualities added by the hotel admin */}
          {customQualities.map((q) => (
            <div
              key={q.id}
              className="bg-white p-6 rounded-2xl border border-amber-300 shadow-xs"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-stone-900 mb-2">{q.title}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{q.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Contact & Location Footer */}
      <footer id="contact" className="bg-stone-950 text-stone-300 py-16 px-6 mt-auto">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 border-b border-stone-800 pb-12">
          <div>
            <h3 className="text-2xl font-extrabold text-amber-400 mb-3">CHERU HOTEL</h3>
            <p className="text-sm text-stone-400 leading-relaxed">
              Your premier destination in Gimbi for clean bedrooms, delicious food, and refreshing drinks.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-white uppercase tracking-wider">Visit Us</h4>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" /> Gimbi Town, Oromia, Ethiopia
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" /> +251 911 00 00 00
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" /> Reception & Dining: Open Daily 24/7
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3">Management</h4>
            <p className="text-sm text-stone-400 mb-4">
              Authorized hotel staff can log in to update room availability, prices, and menu photos.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-400 text-sm font-medium transition"
            >
              <Lock className="w-4 h-4" /> Admin Dashboard
            </Link>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} Cheru Hotel Gimbi. All rights reserved.</p>
          <p>Bedrooms • Restaurant • Lounge</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </HashRouter>
  );
}
