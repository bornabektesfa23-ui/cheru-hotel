import React, { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, getDocs, deleteDoc, doc, orderBy, query, serverTimestamp } from "firebase/firestore";
import { auth, db, CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "./firebase";
import { Upload, Trash2, LogOut, PlusCircle, Lock, ArrowLeft, Image as ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";

export default function Admin() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Form state
  const [category, setCategory] = useState("bedroom");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) fetchItems();
    });
    return () => unsubscribe();
  }, []);

  const fetchItems = async () => {
    const q = query(collection(db, "hotel_items"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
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
      alert("Item published to Cheru Hotel website!");
    } catch (err) {
      alert("Error adding item: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item from the website?")) return;
    await deleteDoc(doc(db, "hotel_items", id));
    await fetchItems();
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
          <p className="text-xs text-stone-400">Manage Bedrooms, Food Menu, Drinks & Hotel Highlights</p>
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

      <main className="max-w-6xl mx-auto p-6 grid lg:grid-cols-3 gap-8">
        {/* Left Column: Add New Item Form */}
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
                placeholder={
                  category === "bedroom"
                    ? "e.g. Deluxe King Bedroom"
                    : category === "food"
                    ? "e.g. Special Kitfo / Tibs"
                    : category === "drink"
                    ? "e.g. Fresh Gimbi Coffee / Juice"
                    : "e.g. 24/7 Hot Water & Wi-Fi"
                }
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
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Upload Photo (Optional for Qualities)
              </label>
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

        {/* Right Column: Manage Existing Items */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-stone-900">
            Published Website Items ({items.length})
          </h2>

          {items.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-stone-500">
              No custom items added yet. Use the form on the left to upload your first bedroom, food, or drink photo!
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
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-44 object-cover"
                      />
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

                  <div className="px-4 py-3 bg-stone-50 border-t border-stone-100 flex justify-end">
                    <button
                      onClick={() => handleDelete(item.id)}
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
    </div>
  );
}
