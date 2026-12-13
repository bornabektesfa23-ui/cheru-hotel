 import React, { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db, CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "./firebase";
import {
  Upload,
  Trash2,
  LogOut,
  PlusCircle,
  Lock,
  ArrowLeft,
  Image as ImageIcon,
  CalendarCheck,
  Settings,
  LayoutGrid,
  CheckCircle,
  Phone,
  Pencil,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Admin() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("items"); // 'items' | 'bookings' | 'settings'

  // Add item form state
  const [category, setCategory] = useState("bedroom");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [items, setItems] = useState([]);

  // Edit item modal state
  const [editingItem, setEditingItem] = useState(null);
  const [editCategory, setEditCategory] = useState("bedroom");
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editImageFile, setEditImageFile] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState([]);

  // Hotel General Settings state
  const [hotelPhone, setHotelPhone] = useState("+251 911 00 00 00");
  const [hotelWhatsapp, setHotelWhatsapp] = useState("251911000000");
  const [hotelAddress, setHotelAddress] = useState("Gimbi Town, West Wollega, Oromia, Ethiopia");
  const [heroTitle, setHeroTitle] = useState("Comfort, Fine Dining & Warm Hospitality at Cheru Hotel");
  const [heroSubtitle, setHeroSubtitle] = useState(
    "Experience restful bedrooms, authentic Ethiopian and international dishes, and refreshing drinks in the heart of Gimbi."
  );
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [hideSamples, setHideSamples] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchItems();
        fetchBookings();
        fetchSettings();
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchItems = async () => {
    const q = query(collection(db, "hotel_items"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  const fetchBookings = async () => {
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    setBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  const fetchSettings = async () => {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      const data = snap.data();
      if (data.hotelWhatsapp) setHotelWhatsapp(data.hotelWhatsapp);
      if (data.hotelPhone) setHotelPhone(data.hotelPhone);
      if (data.hotelAddress) setHotelAddress(data.hotelAddress);
      if (data.heroTitle) setHeroTitle(data.heroTitle);
      if (data.heroSubtitle) setHeroSubtitle(data.heroSubtitle);
      if (data.heroImageUrl) setHeroImageUrl(data.heroImageUrl);
      if (typeof data.hideSamples === "boolean") setHideSamples(data.hideSamples);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setLoginError("Invalid email or password. Please check your credentials.");
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData }
    );
    const data = await res.json();
    if (!data.secure_url) throw new Error("Image upload failed");
    return data.secure_url;
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!title) return;
    setUploading(true);
    try {
      let imageUrl = "";
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }
      await addDoc(collection(db, "hotel_items"), {
        category,
        title,
        price: price || "",
        description,
        imageUrl,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setPrice("");
      setDescription("");
      setImageFile(null);
      e.target.reset();
      await fetchItems();
      alert("Published to Cheru Hotel website!");
    } catch (err) {
      alert("Error adding item: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditCategory(item.category || "bedroom");
    setEditTitle(item.title || "");
    setEditPrice(item.price || "");
    setEditDescription(item.description || "");
    setEditImageUrl(item.imageUrl || "");
    setEditImageFile(null);
  };

  const closeEditModal = () => {
    setEditingItem(null);
    setEditImageFile(null);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      let finalImageUrl = editImageUrl;
      if (editImageFile) {
        finalImageUrl = await uploadToCloudinary(editImageFile);
      }

      await updateDoc(doc(db, "hotel_items", editingItem.id), {
        category: editCategory,
        title: editTitle,
        price: editCategory === "quality" ? "" : editPrice,
        description: editDescription,
        imageUrl: finalImageUrl,
      });

      await fetchItems();
      closeEditModal();
      alert("Item updated successfully!");
    } catch (err) {
      alert("Error updating item: " + err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Delete this item from the website?")) return;
    await deleteDoc(doc(db, "hotel_items", id));
    await fetchItems();
  };

  const handleConfirmBooking = async (id) => {
    await updateDoc(doc(db, "bookings", id), { status: "Confirmed" });
    await fetchBookings();
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Remove this booking record?")) return;
    await deleteDoc(doc(db, "bookings", id));
    await fetchBookings();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      let finalHeroUrl = heroImageUrl;
      if (heroImageFile) {
        finalHeroUrl = await uploadToCloudinary(heroImageFile);
        setHeroImageUrl(finalHeroUrl);
      }
     await setDoc(doc(db, "settings", "general"), {
        hotelPhone,
        hotelWhatsapp,
        hotelAddress,
        heroTitle,
        heroSubtitle,
        heroImageUrl: finalHeroUrl,
        hideSamples,
      });
      setHeroImageFile(null);
      alert("Hotel settings updated live!");
    } catch (err) {
      alert("Failed to save settings: " + err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
          <Link to="/" className="inline-flex items-center text-sm text-stone-500 hover:text-amber-700 mb-6">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Cheru Hotel Website
          </Link>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-amber-100 text-amber-800 rounded-xl">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-stone-900">Admin Portal</h1>
              <p className="text-sm text-stone-500">Cheru Hotel Management • Gimbi</p>
            </div>
          </div>

          {loginError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">{loginError}</div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cheruhotel.com"
                className="w-full px-4 py-2.5 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-3 rounded-lg transition cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Top Header */}
      <header className="bg-stone-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-amber-400">CHERU HOTEL — Admin Dashboard</h1>
          <p className="text-xs text-stone-400">Manage Rooms, Menu, Guest Bookings & Hotel Info</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 rounded-lg text-sm font-medium transition"
          >
            View Live Site
          </Link>
          <button
            onClick={() => signOut(auth)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium flex items-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-stone-200 px-6">
        <div className="max-w-6xl mx-auto flex gap-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("items")}
            className={`py-4 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "items"
                ? "border-amber-700 text-amber-800"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Bedrooms, Food & Drinks ({items.length})
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={`py-4 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "bookings"
                ? "border-amber-700 text-amber-800"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <CalendarCheck className="w-4 h-4" /> Guest Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`py-4 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "settings"
                ? "border-amber-700 text-amber-800"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <Settings className="w-4 h-4" /> Hotel Info & Cover Photo
          </button>
        </div>
      </div>

      {/* TAB 1: ITEMS MANAGEMENT */}
      {activeTab === "items" && (
        <main className="max-w-6xl mx-auto p-6 grid lg:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 h-fit">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2 mb-4">
              <PlusCircle className="w-5 h-5 text-amber-700" /> Add New Service / Photo
            </h2>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Section Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="bedroom">🛏️ Bedroom / Suite</option>
                  <option value="food">🍽️ Food / Restaurant Dish</option>
                  <option value="drink">🥂 Drink / Bar & Coffee</option>
                  <option value="quality">⭐ Hotel Quality / Amenity</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  {category === "quality" ? "Quality Title" : "Item Name"}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deluxe King Bedroom"
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                />
              </div>

              {category !== "quality" && (
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Price (ETB)</label>
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 1,500 ETB / night"
                    className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Description / Details</label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe room features, ingredients, or service quality..."
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Upload Photo</label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 rounded-xl p-4 cursor-pointer hover:border-amber-600 transition">
                  <Upload className="w-6 h-6 text-stone-400 mb-1" />
                  <span className="text-xs text-stone-600 text-center">
                    {imageFile ? imageFile.name : "Click to choose photo from phone or PC"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-amber-700 hover:bg-amber-800 disabled:bg-stone-400 text-white font-semibold py-3 rounded-lg transition cursor-pointer"
              >
                {uploading ? "Uploading & Publishing..." : "Publish to Website"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold text-stone-900">Published Website Items ({items.length})</h2>
            {items.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-stone-500">
                No custom items added yet. Upload your first real photo on the left!
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} className="w-full h-44 object-cover" />
                      ) : (
                        <div className="w-full h-24 bg-amber-50 flex items-center justify-center text-amber-700">
                          <ImageIcon className="w-6 h-6 mr-2" /> Text Highlight
                        </div>
                      )}
                      <div className="p-4">
                        <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                          {item.category}
                        </span>
                        <div className="flex justify-between items-start mt-2 gap-2">
                          <h3 className="font-bold text-stone-900">{item.title}</h3>
                          {item.price && (
                            <span className="text-sm font-semibold text-amber-700 whitespace-nowrap">
                              {item.price}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-stone-600 mt-1">{item.description}</p>
                      </div>
                    </div>

                    <div className="px-4 py-3 bg-stone-50 border-t border-stone-100 flex justify-between items-center gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="text-amber-700 hover:text-amber-900 text-sm font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* EDIT ITEM MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeEditModal}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-stone-900 mb-4 flex items-center gap-2">
              <Pencil className="w-5 h-5 text-amber-700" /> Edit Item
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Section Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="bedroom">🛏️ Bedroom / Suite</option>
                  <option value="food">🍽️ Food / Restaurant Dish</option>
                  <option value="drink">🥂 Drink / Bar & Coffee</option>
                  <option value="quality">⭐ Hotel Quality / Amenity</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  {editCategory === "quality" ? "Quality Title" : "Item Name"}
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                />
              </div>

              {editCategory !== "quality" && (
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Price (ETB)</label>
                  <input
                    type="text"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    placeholder="e.g. 1,500 ETB / night"
                    className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Description / Details</label>
                <textarea
                  rows="3"
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Replace Photo (Leave empty to keep current photo)
                </label>
                {editImageUrl && !editImageFile && (
                  <img
                    src={editImageUrl}
                    alt={editTitle}
                    className="w-full h-36 object-cover rounded-lg mb-2 border border-stone-200"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditImageFile(e.target.files[0])}
                  className="w-full text-sm text-stone-600 border border-stone-300 rounded-lg p-2"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium text-sm hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-800 disabled:bg-stone-400 text-white font-semibold text-sm transition cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: GUEST BOOKINGS INBOX */}
      {activeTab === "bookings" && (
        <main className="max-w-5xl mx-auto p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-4">
            Room Reservation Requests ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-stone-200 text-center text-stone-500">
              No room booking requests yet. When guests book from the website, they will appear here!
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg text-stone-900">{b.guestName}</span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          b.status === "Confirmed"
                            ? "bg-green-100 text-green-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.status || "Pending"}
                      </span>
                    </div>
                    <p className="text-sm text-stone-700 font-medium">
                      Room: <span className="text-amber-800">{b.roomTitle}</span> • Guests: {b.guests}
                    </p>
                    <p className="text-xs text-stone-500">
                      Check-in: <strong>{b.checkIn}</strong> → Check-out: <strong>{b.checkOut}</strong>
                    </p>
                    <p className="text-sm text-stone-600 flex items-center gap-1 pt-1">
                      <Phone className="w-3.5 h-3.5 text-amber-700" /> {b.guestPhone}
                    </p>
                    {b.notes && <p className="text-xs text-stone-500 italic">Note: "{b.notes}"</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    {b.status !== "Confirmed" && (
                      <button
                        onClick={() => handleConfirmBooking(b.id)}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" /> Confirm
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteBooking(b.id)}
                      className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* TAB 3: HOTEL SETTINGS & HERO COVER */}
      {activeTab === "settings" && (
        <main className="max-w-3xl mx-auto p-6">
          <form
            onSubmit={handleSaveSettings}
            className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-5"
          >
            <h2 className="text-lg font-bold text-stone-900">Website Cover Banner & Contact Info</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Hotel Phone Number</label>
                <input
                  type="text"
                  value={hotelPhone}
                  onChange={(e) => setHotelPhone(e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                WhatsApp Number (digits with country code, e.g. 251911000000)
              </label>
              <input
                type="text"
                value={hotelWhatsapp}
                onChange={(e) => setHotelWhatsapp(e.target.value)}
                placeholder="251911000000"
                className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
              />
            </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Location Address</label>
                <input
                  type="text"
                  value={hotelAddress}
                  onChange={(e) => setHotelAddress(e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Main Welcome Headline</label>
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Welcome Subtitle</label>
              <textarea
                rows="2"
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full px-3 py-2.5 border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Upload Real Hotel Front / Building Photo (Hero Background)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setHeroImageFile(e.target.files[0])}
                className="w-full text-sm text-stone-600 border border-stone-300 rounded-lg p-2"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                id="hideSamples"
                type="checkbox"
                checked={hideSamples}
                onChange={(e) => setHideSamples(e.target.checked)}
                className="w-4 h-4 accent-amber-700"
              />
              <label htmlFor="hideSamples" className="text-sm text-stone-700">
                Hide starter sample photos (show <strong>only</strong> photos uploaded by Cheru Hotel)
              </label>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="bg-amber-700 hover:bg-amber-800 text-white font-semibold px-6 py-3 rounded-lg transition cursor-pointer"
            >
              {savingSettings ? "Saving Changes..." : "Save Website Settings"}
            </button>
          </form>
        </main>
      )}
    </div>
  );
}
