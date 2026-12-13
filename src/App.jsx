 import React, { useState, useEffect } from "react";
import { HashRouter, Routes, Route, Link } from "react-router-dom";
import { collection, getDocs, addDoc, doc, getDoc, orderBy, query, serverTimestamp } from "firebase/firestore";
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
  X,
  CalendarCheck,
  CheckCircle2,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";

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

  // Dynamic Settings
  const [settings, setSettings] = useState({
    hotelPhone: "+251 911 00 00 00",
    hotelWhatsapp: "251911000000",
    hotelAddress: "Gimbi Town, West Wollega, Oromia, Ethiopia",
    heroTitle: "Comfort, Fine Dining & Warm Hospitality at Cheru Hotel",
    heroSubtitle:
      "Experience restful bedrooms, authentic Ethiopian and international dishes, and refreshing drinks in the heart of Gimbi.",
    heroImageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
    hideSamples: false,
  });

  // Room Booking Modal State
  const [bookingRoom, setBookingRoom] = useState(null);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1 Adult");
  const [notes, setNotes] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Food & Drink Inquiry Modal State
  const [inquiryItem, setInquiryItem] = useState(null);
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryQty, setInquiryQty] = useState("1");
  const [inquiryNotes, setInquiryNotes] = useState("");
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);

  useEffect(() => {
    const loadHotelData = async () => {
      try {
        const q = query(collection(db, "hotel_items"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        setDbItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));

        const settingsSnap = await getDoc(doc(db, "settings", "general"));
        if (settingsSnap.exists()) {
          setSettings((prev) => ({ ...prev, ...settingsSnap.data() }));
        }
      } catch (err) {
        console.error("Using default showcase data:", err);
      }
    };
    loadHotelData();
  }, []);

  const cleanWhatsappNumber = (settings.hotelWhatsapp || settings.hotelPhone || "251911000000").replace(
    /[^\d]/g,
    ""
  );

  const getWhatsAppLink = (customMessage) => {
    const encoded = encodeURIComponent(customMessage);
    return `https://wa.me/${cleanWhatsappNumber}?text=${encoded}`;
  };

  const allItems = settings.hideSamples
    ? dbItems
    : dbItems.length > 0
    ? [...dbItems, ...DEFAULT_ITEMS]
    : DEFAULT_ITEMS;

  const bedrooms = allItems.filter((i) => i.category === "bedroom");
  const foodAndDrinks = allItems.filter((i) => i.category === "food" || i.category === "drink");
  const customQualities = dbItems.filter((i) => i.category === "quality");

  const filteredMenu =
    menuFilter === "all"
      ? foodAndDrinks
      : foodAndDrinks.filter((item) => item.category === menuFilter);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingSubmitting(true);
    try {
      await addDoc(collection(db, "bookings"), {
        type: "room_booking",
        roomTitle: bookingRoom.title,
        guestName,
        guestPhone,
        checkIn,
        checkOut,
        guests,
        notes,
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      setBookingSuccess(true);
    } catch (err) {
      alert("Could not submit booking: " + err.message);
    } finally {
      setBookingSubmitting(false);
    }
  };

  const closeBookingModal = () => {
    setBookingRoom(null);
    setBookingSuccess(false);
    setGuestName("");
    setGuestPhone("");
    setCheckIn("");
    setCheckOut("");
    setNotes("");
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquirySubmitting(true);
    try {
      await addDoc(collection(db, "bookings"), {
        type: `${inquiryItem.category}_inquiry`,
        roomTitle: `${inquiryItem.title} (${inquiryItem.category.toUpperCase()})`,
        guestName: inquiryName,
        guestPhone: inquiryPhone,
        checkIn: "Today / ASAP",
        checkOut: "-",
        guests: `Qty: ${inquiryQty}`,
        notes: inquiryNotes,
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      setInquirySuccess(true);
    } catch (err) {
      alert("Could not send inquiry: " + err.message);
    } finally {
      setInquirySubmitting(false);
    }
  };

  const closeInquiryModal = () => {
    setInquiryItem(null);
    setInquirySuccess(false);
    setInquiryName("");
    setInquiryPhone("");
    setInquiryQty("1");
    setInquiryNotes("");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-stone-950/95 backdrop-blur text-white border-b border-stone-800">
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

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={`tel:${settings.hotelPhone}`}
              className="hidden sm:inline-flex items-center gap-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold px-3 py-2 rounded-lg transition"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" /> Call
            </a>
            <button
              onClick={() => setBookingRoom(bedrooms[0] || { title: "Standard Room" })}
              className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Book a Room
            </button>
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
          src={settings.heroImageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80"}
          alt="Cheru Hotel Gimbi"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold uppercase tracking-widest mb-6">
            <MapPin className="w-3.5 h-3.5" /> {settings.hotelAddress}
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6">
            {settings.heroTitle}
          </h1>
          <p className="text-lg text-stone-200 mb-8 max-w-2xl mx-auto">
            {settings.heroSubtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            <a
              href="#bedrooms"
              className="px-6 py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl shadow-lg transition"
            >
              Explore Bedrooms
            </a>
            <a
              href={`tel:${settings.hotelPhone}`}
              className="px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur border border-white/25 text-white font-semibold rounded-xl transition inline-flex items-center gap-2"
            >
              <Phone className="w-4 h-4" /> Call Reception
            </a>
            <a
              href={getWhatsAppLink("Hello Cheru Hotel Gimbi! I would like to inquire about rooms, food, or drinks.")}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg transition inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Us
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
              <div className="px-6 pb-6 flex gap-2">
                <button
                  onClick={() => setBookingRoom(room)}
                  className="flex-1 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm transition cursor-pointer"
                >
                  Reserve Room
                </button>
                <a
                  href={getWhatsAppLink(`Hello Cheru Hotel Gimbi! I want to ask about availability for "${room.title}".`)}
                  target="_blank"
                  rel="noreferrer"
                  title="Ask on WhatsApp"
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition inline-flex items-center justify-center"
                >
                  <MessageCircle className="w-4 h-4" />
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
                className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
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

                <div className="px-5 pb-5 flex gap-2">
                  <button
                    onClick={() => setInquiryItem(item)}
                    className="flex-1 py-2 rounded-lg bg-stone-900 hover:bg-amber-700 text-white font-semibold text-xs sm:text-sm transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Inquire / Order
                  </button>
                  <a
                    href={getWhatsAppLink(`Hello Cheru Hotel Gimbi! I would like to inquire about "${item.title}".`)}
                    target="_blank"
                    rel="noreferrer"
                    title="Order or ask on WhatsApp"
                    className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm transition inline-flex items-center justify-center"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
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

      {/* Section 4: Location Map & Footer */}
      <footer id="contact" className="bg-stone-950 text-stone-300 py-16 px-6 mt-auto">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 border-b border-stone-800 pb-12">
          <div>
            <h3 className="text-2xl font-extrabold text-amber-400 mb-3">CHERU HOTEL</h3>
            <p className="text-sm text-stone-400 leading-relaxed mb-4">
              Your premier destination in Gimbi for clean bedrooms, delicious food, and refreshing drinks.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`tel:${settings.hotelPhone}`}
                className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
              >
                <Phone className="w-4 h-4" /> Call Now
              </a>
              <a
                href={getWhatsAppLink("Hello Cheru Hotel Gimbi! I need assistance.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-white uppercase tracking-wider">Visit Us</h4>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" /> {settings.hotelAddress}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" /> {settings.hotelPhone}
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" /> Reception & Dining: Open Daily 24/7
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3">Gimbi Location Map</h4>
            <div className="rounded-xl overflow-hidden border border-stone-800 h-36">
              <iframe
                title="Gimbi Map"
                src="https://maps.google.com/maps?q=Gimbi,%20Ethiopia&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} Cheru Hotel Gimbi. All rights reserved.</p>
          <Link to="/admin" className="hover:text-amber-400 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Staff Dashboard
          </Link>
        </div>
      </footer>

      {/* ROOM RESERVATION MODAL */}
      {bookingRoom && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={closeBookingModal}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
                <h3 className="text-2xl font-bold text-stone-900">Reservation Sent!</h3>
                <p className="text-sm text-stone-600">
                  Thank you, <strong>{guestName}</strong>. Cheru Hotel reception has received your request for{" "}
                  <strong>{bookingRoom.title}</strong> and will call you at <strong>{guestPhone}</strong> shortly.
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href={getWhatsAppLink(
                      `Hello Cheru Hotel, I just submitted a room request for ${bookingRoom.title} (${checkIn} to ${checkOut}). My name is ${guestName} (${guestPhone}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg inline-flex items-center justify-center gap-2 text-sm"
                  >
                    <MessageCircle className="w-4 h-4" /> Confirm via WhatsApp
                  </a>
                  <button
                    onClick={closeBookingModal}
                    className="w-full bg-amber-700 text-white font-semibold py-2.5 rounded-lg cursor-pointer text-sm"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wider mb-1">
                  <CalendarCheck className="w-4 h-4" /> Room Reservation
                </div>
                <h3 className="text-xl font-bold text-stone-900 mb-4">{bookingRoom.title}</h3>

                <form onSubmit={handleBookingSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Abebe Kebede"
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="e.g. 0911..."
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">Check-in Date</label>
                      <input
                        type="date"
                        required
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">Check-out Date</label>
                      <input
                        type="date"
                        required
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Guests</label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white"
                    >
                      <option>1 Adult</option>
                      <option>2 Adults</option>
                      <option>Family / Group</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Special Requests (Optional)</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Late arrival, extra bed..."
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={bookingSubmitting}
                    className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer mt-2"
                  >
                    {bookingSubmitting ? "Sending Request..." : "Confirm Room Request"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* FOOD & DRINK INQUIRY MODAL */}
      {inquiryItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={closeInquiryModal}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {inquirySuccess ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
                <h3 className="text-2xl font-bold text-stone-900">Inquiry Sent!</h3>
                <p className="text-sm text-stone-600">
                  Your inquiry for <strong>{inquiryItem.title}</strong> (Qty: {inquiryQty}) has been sent to Cheru Hotel.
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href={getWhatsAppLink(
                      `Hello Cheru Hotel Gimbi, I would like to inquire/order: ${inquiryItem.title} (Qty: ${inquiryQty}). Name: ${inquiryName}, Phone: ${inquiryPhone}. ${
                        inquiryNotes ? `Note: ${inquiryNotes}` : ""
                      }`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg inline-flex items-center justify-center gap-2 text-sm"
                  >
                    <MessageCircle className="w-4 h-4" /> Send Details on WhatsApp
                  </a>
                  <button
                    onClick={closeInquiryModal}
                    className="w-full bg-amber-700 text-white font-semibold py-2.5 rounded-lg cursor-pointer text-sm"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wider mb-1">
                  <ShoppingBag className="w-4 h-4" /> {inquiryItem.category} Inquiry
                </div>
                <h3 className="text-xl font-bold text-stone-900 mb-1">{inquiryItem.title}</h3>
                {inquiryItem.price && (
                  <p className="text-sm font-semibold text-amber-700 mb-4">{inquiryItem.price}</p>
                )}

                <form onSubmit={handleInquirySubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      placeholder="e.g. 0911..."
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Quantity / Servings</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={inquiryQty}
                      onChange={(e) => setInquiryQty(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Notes (Optional)</label>
                    <input
                      type="text"
                      value={inquiryNotes}
                      onChange={(e) => setInquiryNotes(e.target.value)}
                      placeholder="e.g. Dining at hotel, spicy/mild..."
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={inquirySubmitting}
                    className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer mt-2"
                  >
                    {inquirySubmitting ? "Sending..." : "Submit Food / Drink Inquiry"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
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
