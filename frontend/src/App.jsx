
import { useEffect, useState } from "react";
import ReviewsSection from "./components/ReviewsSection";
import {
  Home, Search, MapPin, Heart, Menu, X, Sofa, Wrench, Users,
  Building2, User, LogOut, Plus, Trash2, ArrowRight, Star,
  ShieldCheck, CheckCircle2, Wallet, CalendarDays, IndianRupee,
  Refrigerator, AirVent, Sparkles, ChevronRight, ArrowDownUp, Receipt,
  UserPlus, Handshake
} from "lucide-react";

import api from "./api/axios";
/* The page-level presentational helpers intentionally close over app state. */
/* eslint-disable react-hooks/static-components */

const initialProperties = [
  { id: 1, title: "Modern 2 BHK Apartment", location: "Alpha 1, Greater Noida", type: "Apartment", price: 15000, beds: 2, rating: 4.8, image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900", description: "Beautiful furnished apartment with spacious rooms, modular kitchen and excellent connectivity." },
  { id: 2, title: "Premium Boys PG", location: "Knowledge Park 3, Greater Noida", type: "PG", price: 7500, beds: 1, rating: 4.7, image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900", description: "Comfortable PG accommodation with Wi-Fi, meals and housekeeping facilities." },
  { id: 3, title: "Cozy Studio Apartment", location: "Pari Chowk, Greater Noida", type: "Studio", price: 11000, beds: 1, rating: 4.9, image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900", description: "A modern studio apartment perfect for students and working professionals." },
  { id: 4, title: "Spacious Family Flat", location: "Sector Alpha 2, Greater Noida", type: "Apartment", price: 18000, beds: 3, rating: 4.6, image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900", description: "Spacious family home with balcony, parking and nearby markets." },
  { id: 5, title: "Affordable Student PG", location: "Knowledge Park 2, Greater Noida", type: "PG", price: 6500, beds: 1, rating: 4.5, image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900", description: "Budget-friendly student accommodation near colleges and public transport." },
  { id: 6, title: "Premium Furnished Flat", location: "Sector Beta, Greater Noida", type: "Apartment", price: 20000, beds: 2, rating: 4.9, image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=900", description: "Fully furnished apartment with modern interiors and premium amenities." }
];

const appliances = [
  { id: 1, name: "Double Door Refrigerator", category: "Refrigerator", price: 599, image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800", description: "260L frost-free refrigerator" },
  { id: 2, name: "Front Load Washing Machine", category: "Washing Machine", price: 499, image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800", description: "Fully automatic 7kg machine" },
  { id: 3, name: "Split Air Conditioner", category: "AC", price: 999, image: "https://images.unsplash.com/photo-1631545806609-3c3c7c1e3d14?w=800", description: "1.5 ton inverter AC" },
  { id: 4, name: "Microwave Oven", category: "Kitchen", price: 299, image: "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800", description: "20L convection microwave" }
];

const services = [
  { id: 1, name: "Home Cleaning", category: "Cleaning", price: 499, rating: 4.8, icon: Sparkles, description: "Professional home cleaning and deep cleaning." },
  { id: 2, name: "Cook", category: "Cook", price: 3000, rating: 4.7, icon: Users, description: "Experienced home cooks for daily meals." },
  { id: 3, name: "Maid", category: "Maid", price: 2500, rating: 4.6, icon: Home, description: "Reliable daily household assistance." },
  { id: 4, name: "Electrician", category: "Repair", price: 299, rating: 4.8, icon: Wrench, description: "Electrical repairs and installations." },
  { id: 5, name: "Plumber", category: "Repair", price: 299, rating: 4.7, icon: Wrench, description: "Professional plumbing and maintenance." },
  { id: 6, name: "AC Service", category: "Repair", price: 599, rating: 4.9, icon: AirVent, description: "AC inspection, cleaning and servicing." }
];

const initialGroups = [
  {
    id: "group-home",
    name: "My Flat",
    members: [
      { id: "member-me", name: "Me" },
      { id: "member-1", name: "Roommate 1" },
      { id: "member-2", name: "Roommate 2" },
      { id: "member-3", name: "Roommate 3" }
    ]
  }
];

const demoAccounts = [
  { id: "provider-homes", name: "Livora Homes", email: "homes@Livora.demo", password: "Homes@123", role: "provider" },
  { id: "provider-appliances", name: "Livora Appliances", email: "appliances@Livora.demo", password: "Appliances@123", role: "provider" },
  { id: "provider-services", name: "Livora Services", email: "services@Livora.demo", password: "Services@123", role: "provider" }
];

const readStore = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const money = value =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const toDisplayCategory = value => String(value || "").replaceAll("_", " ").toLowerCase()
  .replace(/\b\w/g, letter => letter.toUpperCase());

const normalizeProperty = item => ({
  ...item,
  id: item.id,
  title: item.title,
  location: [item.address, item.city].filter(Boolean).join(", "),
  type: item.category === "FLAT" ? "Apartment" : item.category === "ROOM" ? "Studio" : toDisplayCategory(item.category),
  price: Number(item.rent || 0),
  providerId: item.ownerId,
  providerName: item.ownerName || "Property Provider",
  image: item.image || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900",
  available: item.available !== false,
  description: item.description || "",
  _resourceType: "PROPERTY"
});

const normalizeAppliance = item => ({
  ...item,
  id: item.id,
  title: item.title,
  name: item.title,
  category: toDisplayCategory(item.category),
  price: Number(item.monthlyRent || 0),
  location: item.city || "",
  providerId: item.ownerId,
  providerName: item.ownerName || "Appliance Provider",
  image: item.image || "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800",
  available: item.available !== false,
  _resourceType: "APPLIANCE"
});

const normalizeService = item => ({
  ...item,
  id: item.id,
  title: item.title,
  name: item.title,
  category: toDisplayCategory(item.category),
  price: Number(item.price || 0),
  location: item.city || "",
  providerId: item.providerId,
  providerName: item.providerName || "Service Provider",
  image: item.image || "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800",
  available: item.available !== false,
  _resourceType: "LOCAL_SERVICE"
});

const normalizeBooking = item => ({
  ...item,
  id: item.id,
  title: item.resourceTitle || "Livora booking",
  kind: item.resourceType === "PROPERTY" ? "Property visit" :
    item.resourceType === "APPLIANCE" ? "Appliance rental" : "Service booking",
  itemId: item.resourceId,
  customerName: item.customerName,
  customerEmail: item.customerEmail,
  providerName: item.ownerName,
  startDate: item.startDate,
  endDate: item.endDate,
  location: "",
  date: item.createdAt || item.startDate,
  status: item.status === "CONFIRMED" ? "Accepted" :
    item.status === "REJECTED" ? "Declined" :
    item.status === "CANCELLED" ? "Cancelled" :
    item.status === "COMPLETED" ? "Completed" : "Pending"
});


function App() {
  const [page, setPage] = useState("home");
  const [mobileMenu, setMobileMenu] = useState(false);

  // Marketplace data is loaded from the Spring Boot API, not demo localStorage.
  const [properties, setProperties] = useState([]);
  const [applianceListings, setApplianceListings] = useState([]);
  const [serviceListings, setServiceListings] = useState([]);
  const [serviceRatings, setServiceRatings] = useState({});
  const [favorites, setFavorites] = useState(() => readStore("dwello-favorites", []));
  const [bookings, setBookings] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [catalogEdit, setCatalogEdit] = useState(null);
  const [expenses, setExpenses] = useState(() => readStore("dwello-expenses", []));
  const [user, setUser] = useState(() => {
    const saved = readStore("dwello-user", null);
    return saved ? {
      ...saved,
      id: saved.id || `legacy-${saved.email || "customer"}`,
      role: String(saved.role || "customer").toLowerCase() === "provider" ? "provider" : "customer"
    } : null;
  });
  const [accounts, setAccounts] = useState(() => {
    const stored = readStore("dwello-accounts", demoAccounts);
    return stored.some(account => account.id === "provider-homes") ? stored : [...demoAccounts, ...stored];
  });
  const [providerProfiles, setProviderProfiles] = useState(() => readStore("dwello-provider-profiles", {}));
  const [applianceSearch, setApplianceSearch] = useState("");
  const [applianceFilter, setApplianceFilter] = useState("All");
  const [selectedAppliance, setSelectedAppliance] = useState(null);
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [selectedService, setSelectedService] = useState(null);
  const [editingListingId, setEditingListingId] = useState(null);

  // Advanced bill splitter state
  const [groups, setGroups] = useState(() => readStore("dwello-groups", initialGroups));
  const [settlements, setSettlements] = useState(() => readStore("dwello-settlements", []));
  const [selectedGroupId, setSelectedGroupId] = useState(() => {
    const saved = readStore("dwello-groups", initialGroups);
    return saved[0]?.id || "group-home";
  });

  const [groupForm, setGroupForm] = useState("");
  const [memberForm, setMemberForm] = useState("");
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    title: "",
    amount: "",
    paidBy: "member-me",
    splitBetween: ["member-me", "member-1", "member-2", "member-3"]
  });

  const [settlementForm, setSettlementForm] = useState({
    from: "",
    to: "",
    amount: ""
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [listingForm, setListingForm] = useState({
    title: "", location: "", price: "", type: "Apartment", image: ""
  });
  const [catalogForm, setCatalogForm] = useState({ kind: "appliance", name: "", category: "", price: "", description: "", image: "", city: "Greater Noida" });

  useEffect(() => {
    const legacyExpenses = readStore("dwello-expenses", []);
    const cleanedLegacyExpenses = legacyExpenses.filter(expense => {
      const title = String(expense.title || "").trim().toLowerCase();
      const isOldWifiDemo =
        title === "wi-fi" || title === "wifi" || title === "wi-fi bill" || title === "wifi bill";
      return !(isOldWifiDemo && Number(expense.amount) === 1000);
    });
    if (cleanedLegacyExpenses.length !== legacyExpenses.length) {
      localStorage.setItem("dwello-expenses", JSON.stringify(cleanedLegacyExpenses));
    }
  }, []);
  useEffect(() => { if (user?.id) localStorage.setItem(`dwello-expenses-${user.id}`, JSON.stringify(expenses)); }, [expenses, user?.id]);
  useEffect(() => localStorage.setItem("dwello-user", JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem("dwello-accounts", JSON.stringify(accounts)), [accounts]);
  useEffect(() => localStorage.setItem("dwello-provider-profiles", JSON.stringify(providerProfiles)), [providerProfiles]);
  useEffect(() => { if (user?.id) localStorage.setItem(`dwello-groups-${user.id}`, JSON.stringify(groups)); }, [groups, user?.id]);
  useEffect(() => { if (user?.id) localStorage.setItem(`dwello-settlements-${user.id}`, JSON.stringify(settlements)); }, [settlements, user?.id]);
  /* Loading a different local demo account requires replacing its in-memory scope. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!user?.id) return;
    const userGroups = readStore(`dwello-groups-${user.id}`, initialGroups);
    setFavorites(readStore(`dwello-favorites-${user.id}`, []));
    const savedExpenses = readStore(`dwello-expenses-${user.id}`, []);
    const cleanedExpenses = savedExpenses.filter(expense => {
      const title = String(expense.title || "").trim().toLowerCase();
      const isOldWifiDemo =
        title === "wi-fi" || title === "wifi" || title === "wi-fi bill" || title === "wifi bill";
      return !(isOldWifiDemo && Number(expense.amount) === 1000);
    });
    setExpenses(cleanedExpenses);
    setGroups(userGroups);
    setSettlements(readStore(`dwello-settlements-${user.id}`, []));
    setSelectedGroupId(userGroups[0]?.id || "");
  }, [user?.id]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Load live marketplace data and the authenticated user's own bookings.
  useEffect(() => {
    let active = true;
    const loadMarketplace = async () => {
      setApiLoading(true);
      const [propertyResult, applianceResult, serviceResult] = await Promise.allSettled([
        api.get("/properties"),
        api.get("/appliances"),
        api.get("/services")
      ]);
      if (!active) return;
      if (propertyResult.status === "fulfilled") {
        setProperties((propertyResult.value.data || []).map(normalizeProperty));
      } else {
        console.error("Could not load properties", propertyResult.reason);
        setProperties([]);
      }
      if (applianceResult.status === "fulfilled") {
        setApplianceListings((applianceResult.value.data || []).map(normalizeAppliance));
      } else {
        console.error("Could not load appliances", applianceResult.reason);
        setApplianceListings([]);
      }
      if (serviceResult.status === "fulfilled") {
        setServiceListings((serviceResult.value.data || []).map(normalizeService));
      } else {
        console.error("Could not load services", serviceResult.reason);
        setServiceListings([]);
      }
      setApiLoading(false);
    };
    loadMarketplace();
    return () => { active = false; };
  }, []);
useEffect(() => {
  let active = true;

  const loadServiceRatings = async () => {
    const validServices = serviceListings.filter(
      item => item && item.id != null
    );

    if (validServices.length === 0) {
      setServiceRatings({});
      return;
    }

    const results = await Promise.all(
      validServices.map(async service => {
        try {
          const response = await api.get("/reviews/summary", {
            params: {
              type: "LOCAL_SERVICE",
              resourceId: service.id
            }
          });

          const summary = response.data || {};

          return [
            String(service.id),
            {
              averageRating: Number(summary.averageRating) || 0,
              totalReviews: Number(summary.totalReviews) || 0,
              loaded: true
            }
          ];
        } catch (error) {
          console.error(
            `Could not load rating for service ${service.id}`,
            error
          );

          return [
            String(service.id),
            {
              averageRating: 0,
              totalReviews: 0,
              loaded: false
            }
          ];
        }
      })
    );

    if (active) {
      setServiceRatings(Object.fromEntries(results));
    }
  };

  loadServiceRatings();

  return () => {
    active = false;
  };
}, [serviceListings]);

  // Providers need their complete catalogue, including unavailable listings.
  // Public catalogue endpoints intentionally return only available items.
  useEffect(() => {
    if (user?.role !== "provider" || !localStorage.getItem("livora-token")) return;
    let active = true;
    Promise.all([api.get("/appliances/mine"), api.get("/services/mine")])
      .then(([applianceResult, serviceResult]) => {
        if (!active) return;
        setApplianceListings((applianceResult.data || []).map(normalizeAppliance));
        setServiceListings((serviceResult.data || []).map(normalizeService));
      })
      .catch(error => {
        console.error("Could not load provider catalogue", error);
        if (active) notify("Could not load all your listings. Please refresh the portal.");
      });
    return () => { active = false; };
  }, [user?.id, user?.role]);

  useEffect(() => {
    let active = true;
    if (!user || !localStorage.getItem("livora-token")) {
      setBookings([]);
      return () => { active = false; };
    }
    const endpoint = user.role === "provider" ? "/bookings/received" : "/bookings/my";
    api.get(endpoint)
      .then(response => {
        if (active) setBookings((response.data || []).map(normalizeBooking));
      })
      .catch(error => {
        console.error("Could not load bookings", error);
        if (active) setBookings([]);
      });
    return () => { active = false; };
  }, [user?.id, user?.role]);

  const refreshMarketplace = async () => {
    const [p, a, s] = await Promise.all([
      api.get("/properties"), api.get("/appliances"), api.get("/services")
    ]);
    setProperties((p.data || []).map(normalizeProperty));
    setApplianceListings((a.data || []).map(normalizeAppliance));
    setServiceListings((s.data || []).map(normalizeService));
  };

  const notify = message => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2800);
  };

  const navigate = next => {
    setPage(next);
    if (next !== "property-detail") setSelected(null);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const providerFor = (item, kind) => {
  if (kind === "Property visit") {
    return {
      id: item.providerId || "provider-homes",
      name: item.providerName || "Livora Homes"
    };
  }

  if (kind === "Appliance rental") {
    return {
      id: item.providerId || "provider-appliances",
      name: item.providerName || "Livora Appliances"
    };
  }

  return {
    id: item.providerId || "provider-services",
    name: item.providerName || "Livora Services"
  };
};

const bookItem = async (item, kind) => {
  if (!user) {
    setAuthMode("login");
    navigate("auth");
    notify("Please log in to continue");
    return;
  }
  if (user.role === "provider") {
    notify("Provider accounts cannot book listings. Use a customer account.");
    return;
  }

  const today = new Date();
  const localDate = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  let startDate = localDate;
  let endDate = localDate;
  let notes = "";

  if (kind === "Appliance rental") {
    const months = window.prompt("Rental duration in months (minimum 1)", "3");
    if (months === null) return;
    if (!Number.isInteger(Number(months)) || Number(months) < 1) return notify("Enter a valid rental duration");
    const end = new Date(`${localDate}T12:00:00`);
    end.setMonth(end.getMonth() + Number(months));
    endDate = `${end.getFullYear()}-${String(end.getMonth()+1).padStart(2,"0")}-${String(end.getDate()).padStart(2,"0")}`;
    notes = `Rental duration: ${months} month(s)`;
  }
  if (kind === "Service booking") {
    const appointmentDate = window.prompt("Preferred appointment date (YYYY-MM-DD)", localDate);
    if (appointmentDate === null) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) || appointmentDate < localDate) {
      return notify("Enter a valid date today or later");
    }
    startDate = appointmentDate;
    endDate = appointmentDate;
  }

  const resourceType = item._resourceType ||
    (kind === "Property visit" ? "PROPERTY" : kind === "Appliance rental" ? "APPLIANCE" : "LOCAL_SERVICE");

  try {
    const response = await api.post("/bookings", {
      resourceType,
      resourceId: Number(item.id),
      startDate,
      endDate,
      notes
    });
    const savedBooking = normalizeBooking(response.data);
    setBookings(old => [savedBooking, ...old]);
    notify(`${kind} request sent successfully!`);
  } catch (error) {
    const message = error.response?.data?.message || error.response?.data?.error ||
      (typeof error.response?.data === "string" ? error.response.data : null) ||
      "Could not submit booking. Please check the dates and try again.";
    notify(message);
  }
};

const handleAuth = async (e) => {
  e.preventDefault();

  const data = new FormData(e.currentTarget);

  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "");
  const selectedRole = String(data.get("role") || "customer");

  if (authMode === "register") {
    if (name.length < 2) {
      return notify("Please enter your full name");
    }

    if (password.length < 8) {
      return notify("Use a password with at least 8 characters");
    }
  }

  try {
    const endpoint =
      authMode === "login"
        ? "/auth/login"
        : "/auth/register";

    const payload =
      authMode === "login"
        ? { email, password }
        : {
            name,
            email,
            password,
            role: selectedRole === "provider" ? "PROVIDER" : "USER"
          };

    const response = await api.post(endpoint, payload);
    const auth = response.data;

    if (!auth.token) {
      return notify("Authentication failed: token not received");
    }

    // Save JWT for future protected API requests
    localStorage.setItem("livora-token", auth.token);

    const loggedInUser = {
      id: auth.userId,
      name: auth.name,
      email: auth.email,
      role: String(auth.role || "USER").toLowerCase()
    };

    setUser(loggedInUser);

    if (authMode === "login") {
      notify(`Welcome back, ${auth.name}!`);
    } else if (loggedInUser.role === "provider") {
      notify("Provider account created successfully!");
    } else {
      notify("Account created successfully!");
    }

    navigate(loggedInUser.role === "provider" ? "provider" : "dashboard");

  } catch (error) {
    const errorData = error.response?.data;

    const message =
      (typeof errorData === "string" && errorData) ||
      errorData?.message ||
      errorData?.error ||
      (errorData && Object.values(errorData).find(
        value => typeof value === "string"
      )) ||
      "Something went wrong. Please try again.";

    notify(message);
  }
};

  

const resetListingForm = () => {
  setEditingListingId(null);
  setListingForm({
    title: "",
    location: "",
    price: "",
    type: "Apartment",
    image: ""
  });
};

const addListing = async e => {
  e.preventDefault();
  if (!listingForm.title.trim() || !listingForm.location.trim() || Number(listingForm.price) <= 0) {
    return notify("Please enter valid listing details");
  }
  const parts = listingForm.location.split(",");
  const city = parts.length > 1 ? parts[parts.length - 1].trim() : "Greater Noida";
  const address = parts.length > 1 ? parts.slice(0, -1).join(",").trim() : listingForm.location.trim();
  const category = listingForm.type === "PG" ? "PG" : listingForm.type === "Studio" ? "ROOM" : "FLAT";
  const payload = {
    category,
    title: listingForm.title.trim(),
    description: "Property listed on Livora.",
    rent: Number(listingForm.price),
    securityDeposit: 0,
    address,
    city,
    furnishingStatus: "UNFURNISHED"
  };
  try {
    const response = await api.post("/properties", payload);
    setProperties(old => [normalizeProperty(response.data), ...old]);
    resetListingForm();
    notify("Property published to Livora marketplace!");
  } catch (error) {
    notify(error.response?.data?.message || "Could not publish property. Check all required details.");
  }
};

const toggleListingAvailability = async id => {
  const property = properties.find(item => String(item.id) === String(id));
  if (!property) return;
  try {
    const response = await api.put(`/properties/${id}`, {
      category: property._resourceType ? property.category : (property.type === "PG" ? "PG" : property.type === "Studio" ? "ROOM" : "FLAT"),
      title: property.title,
      description: property.description || "",
      rent: Number(property.price),
      securityDeposit: Number(property.securityDeposit || 0),
      address: property.address || property.location?.split(",").slice(0, -1).join(",").trim() || property.location,
      city: property.city || property.location?.split(",").slice(-1)[0]?.trim() || "Greater Noida",
      furnishingStatus: property.furnishingStatus || "UNFURNISHED",
      available: property.available === false
    });
    setProperties(old => old.map(item => String(item.id) === String(id) ? normalizeProperty(response.data) : item));
    notify("Listing availability updated!");
  } catch (error) {
    notify(error.response?.data?.message || "Could not update availability.");
  }
};

const deleteListing = async id => {
  if (!window.confirm("Are you sure you want to delete this listing?")) return;
  try {
    await api.delete(`/properties/${id}`);
    setProperties(old => old.filter(property => String(property.id) !== String(id)));
    if (String(editingListingId) === String(id)) resetListingForm();
    notify("Listing deleted successfully!");
  } catch (error) {
    notify(error.response?.data?.message || "Could not delete listing.");
  }
};

const startEditListing = property => {
  setEditingListingId(property.id);
  setListingForm({
    title: property.title || "",
    location: property.location || "",
    price: String(property.price ?? ""),
    type: property.type || "Apartment",
    image: property.image || ""
  });
  document.getElementById("listing-form-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const updateListing = async e => {
  e.preventDefault();
  if (editingListingId === null) return;
  if (!listingForm.title.trim() || !listingForm.location.trim() || Number(listingForm.price) <= 0) {
    return notify("Please enter valid listing details");
  }
  const current = properties.find(item => String(item.id) === String(editingListingId));
  const parts = listingForm.location.split(",");
  const city = parts.length > 1 ? parts[parts.length - 1].trim() : "Greater Noida";
  const address = parts.length > 1 ? parts.slice(0, -1).join(",").trim() : listingForm.location.trim();
  try {
    const response = await api.put(`/properties/${editingListingId}`, {
      category: listingForm.type === "PG" ? "PG" : listingForm.type === "Studio" ? "ROOM" : "FLAT",
      title: listingForm.title.trim(),
      description: current?.description || "",
      rent: Number(listingForm.price),
      securityDeposit: Number(current?.securityDeposit || 0),
      address,
      city,
      furnishingStatus: current?.furnishingStatus || "UNFURNISHED",
      available: current?.available !== false
    });
    setProperties(old => old.map(item => String(item.id) === String(editingListingId) ? normalizeProperty(response.data) : item));
    resetListingForm();
    notify("Listing updated successfully!");
  } catch (error) {
    notify(error.response?.data?.message || "Could not update listing.");
  }
};

const saveProviderProfile = e => {
  e.preventDefault();
  notify("Provider profile saved successfully!");
};

const updateBookingStatus = async (requestId, status) => {
  const apiStatus = status === "Accepted" ? "CONFIRMED" :
    status === "Declined" ? "REJECTED" : status.toUpperCase();
  try {
    const response = status === "Cancelled"
      ? await api.patch(`/bookings/${requestId}/cancel`)
      : await api.patch(`/bookings/${requestId}/status`, { status: apiStatus });
    const updated = normalizeBooking(response.data);
    setBookings(old => old.map(item => String(item.id) === String(requestId) ? updated : item));
    notify(`Request marked ${status.toLowerCase()}`);
  } catch (error) {
    notify(error.response?.data?.message || "Could not update booking status.");
  }
};

  const publicProperties = properties.filter(property => property.available !== false);

  const filteredProperties = publicProperties.filter(p => {
    const matchesSearch = `${p.title} ${p.location}`.toLowerCase().includes(search.toLowerCase());
    const matchesType = filter === "All" || p.type === filter;
    return matchesSearch && matchesType;
  });

  const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const toggleFavorite = id => {
  const alreadyFavorite = favorites.includes(id);

  const updatedFavorites = alreadyFavorite
    ? favorites.filter(item => item !== id)
    : [...favorites, id];

  setFavorites(updatedFavorites);

  if (user?.id) {
    localStorage.setItem(
      `dwello-favorites-${user.id}`,
      JSON.stringify(updatedFavorites)
    );
  }

  notify(
    alreadyFavorite
      ? "Removed from saved homes"
      : "Added to saved homes"
  );
};

  // --------------------------------------------------
  // ADVANCED BILL SPLITTER LOGIC
  // --------------------------------------------------

  const activeGroup = groups.find(group => group.id === selectedGroupId) || groups[0];

  const createGroup = e => {
    e.preventDefault();

    const name = groupForm.trim();
    if (!name) return notify("Enter a group name");

    const group = {
      id: `group-${createId()}`,
      name,
      members: [
        { id: `member-${createId()}`, name: user?.name || "Me" }
      ]
    };

    setGroups(old => [...old, group]);
    setSelectedGroupId(group.id);
    setExpenseForm({
      title: "",
      amount: "",
      paidBy: group.members[0].id,
      splitBetween: [group.members[0].id]
    });
    setGroupForm("");
    setShowGroupForm(false);
    notify("Household group created!");
  };

  const addMember = e => {
    e.preventDefault();

    const name = memberForm.trim();
    if (!name || !activeGroup) return notify("Enter a member name");

    if (activeGroup.members.some(member => member.name.toLowerCase() === name.toLowerCase())) {
      return notify("This member already exists");
    }

    const member = {
      id: `member-${createId()}`,
      name
    };

    setGroups(old => old.map(group =>
      group.id === activeGroup.id
        ? { ...group, members: [...group.members, member] }
        : group
    ));

    setExpenseForm(old => ({
      ...old,
      splitBetween: [...old.splitBetween, member.id]
    }));

    setMemberForm("");
    setShowMemberForm(false);
    notify(`${name} added to the group`);
  };

  const changeGroup = id => {
    const group = groups.find(item => item.id === id);
    setSelectedGroupId(id);

    setExpenseForm({
      title: "",
      amount: "",
      paidBy: group?.members[0]?.id || "",
      splitBetween: group?.members.map(member => member.id) || []
    });
  };

  const toggleSplitMember = id => {
    setExpenseForm(old => ({
      ...old,
      splitBetween: old.splitBetween.includes(id)
        ? old.splitBetween.filter(memberId => memberId !== id)
        : [...old.splitBetween, id]
    }));
  };

  const addExpense = e => {
    e.preventDefault();

    if (!activeGroup) return notify("Create a group first");
    if (!expenseForm.title.trim() || Number(expenseForm.amount) <= 0) {
      return notify("Enter valid expense details");
    }
    if (!expenseForm.paidBy) return notify("Select who paid");
    if (!expenseForm.splitBetween.length) return notify("Select at least one member to split");

    const expense = {
      id: createId(),
      groupId: activeGroup.id,
      title: expenseForm.title.trim(),
      amount: Number(expenseForm.amount),
      paidBy: activeGroup.members.find(m => m.id === expenseForm.paidBy)?.name || "Unknown",
      paidById: expenseForm.paidBy,
      splitBetween: expenseForm.splitBetween,
      split: String(expenseForm.splitBetween.length),
      date: new Date().toLocaleDateString()
    };

    setExpenses(old => [...old, expense]);

    setExpenseForm(old => ({
      ...old,
      title: "",
      amount: "",
      splitBetween: activeGroup.members.map(member => member.id)
    }));

    notify("Expense added successfully!");
  };

  // Calculate net balances for the selected group.
  // Positive balance = person should receive money.
  // Negative balance = person owes money.
  const calculateBalances = () => {
    if (!activeGroup) return [];

    const balances = activeGroup.members.map(member => ({
      ...member,
      paid: 0,
      share: 0,
      balance: 0
    }));

    const findBalance = id => balances.find(person => person.id === id);

    expenses.forEach(expense => {
      let participantIds;
      let payerId = expense.paidById;

      if (expense.groupId) {
        if (expense.groupId !== activeGroup.id) return;
        participantIds = expense.splitBetween || [];
      } else {
        // Compatibility with expenses saved by the earlier Bill Splitter.
        if (activeGroup.id !== groups[0]?.id) return;
        const count = Math.max(1, Number(expense.split) || 1);
        participantIds = activeGroup.members.slice(0, count).map(m => m.id);
        payerId = activeGroup.members.find(m => m.name === expense.paidBy)?.id
          || activeGroup.members[0]?.id;
      }

      const amount = Number(expense.amount) || 0;
      const participants = participantIds.map(findBalance).filter(Boolean);
      const payer = findBalance(payerId);

      if (!participants.length || !payer) return;

      payer.paid += amount;

      const share = amount / participants.length;
      participants.forEach(person => {
        person.share += share;
      });
    });

    balances.forEach(person => {
      person.balance = person.paid - person.share;
    });

    // Apply recorded settlements to outstanding balances.
    settlements
      .filter(item => item.groupId === activeGroup.id)
      .forEach(item => {
        const from = findBalance(item.from);
        const to = findBalance(item.to);
        const amount = Number(item.amount) || 0;

        if (from && to) {
          from.balance += amount;
          to.balance -= amount;
        }
      });

    return balances;
  };

  const balances = calculateBalances();

  // Convert balances into suggested payments.
  const calculateDebts = () => {
    const creditors = balances
      .filter(person => person.balance > 0.009)
      .map(person => ({ id: person.id, name: person.name, amount: person.balance }));

    const debtors = balances
      .filter(person => person.balance < -0.009)
      .map(person => ({ id: person.id, name: person.name, amount: -person.balance }));

    const debts = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const amount = Math.min(debtors[i].amount, creditors[j].amount);

      if (amount > 0.009) {
        debts.push({
          from: debtors[i].id,
          fromName: debtors[i].name,
          to: creditors[j].id,
          toName: creditors[j].name,
          amount
        });
      }

      debtors[i].amount -= amount;
      creditors[j].amount -= amount;

      if (debtors[i].amount < 0.009) i++;
      if (creditors[j].amount < 0.009) j++;
    }

    return debts;
  };

  const debts = calculateDebts();

  const recordSettlement = (from, to, amount) => {
    if (!activeGroup || !from || !to || from === to || Number(amount) <= 0) {
      return notify("Invalid settlement details");
    }

    const payer = balances.find(person => person.id === from);
    const recipient = balances.find(person => person.id === to);
    const maximum = Math.min(Math.max(0, -(payer?.balance || 0)), Math.max(0, recipient?.balance || 0));
    if (Number(amount) > maximum + 0.009) {
      return notify(`Settlement cannot exceed the outstanding ${money(maximum)}`);
    }
    if (maximum < 0.01) return notify("These members do not have an outstanding settlement");

    setSettlements(old => [
      ...old,
      {
        id: createId(),
        groupId: activeGroup.id,
        from,
        to,
        amount: Number(amount),
        date: new Date().toLocaleDateString()
      }
    ]);

    setSettlementForm({ from: "", to: "", amount: "" });
    notify("Settlement recorded successfully!");
  };

  const submitSettlement = e => {
    e.preventDefault();
    recordSettlement(
      settlementForm.from,
      settlementForm.to,
      settlementForm.amount
    );
  };

  const deleteExpense = id => {
    setExpenses(old => old.filter(item => item.id !== id));
    notify("Expense deleted");
  };

  const deleteSettlement = id => {
    setSettlements(old => old.filter(item => item.id !== id));
    notify("Settlement record deleted");
  };

  const groupExpenses = expenses.filter(item =>
    item.groupId === activeGroup?.id ||
    (!item.groupId && activeGroup?.id === groups[0]?.id)
  );

  const groupTotal = groupExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalPaid = balances.reduce((sum, person) => sum + person.paid, 0);
  const groupSettlements = settlements.filter(item => item.groupId === activeGroup?.id);

  const navItems = [
    ["Home", "home", Home],
    ["Homes & PGs", "properties", Building2],
    ["Appliances", "appliances", Sofa],
    ["Services", "services", Wrench],
    ["Split bills", "bills", Wallet],
    ["Provider Portal", "provider", Building2]
  ];

  const Button = ({ children, onClick, variant = "primary", className = "", type = "button" }) => (
    <button
      type={type}
      onClick={onClick}
      className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
        variant === "primary"
          ? "bg-[var(--dwello-primary)] text-white hover:bg-[var(--dwello-primary-dark)]"
          : variant === "outline"
          ? "border border-[var(--dwello-border)] bg-[var(--dwello-surface)] text-[#51483D] hover:border-[var(--dwello-primary)] hover:text-[var(--dwello-secondary)]"
          : "bg-[#E5F3F0] text-[var(--dwello-secondary-dark)] hover:bg-[#FBE3DD]"
      } ${className}`}
    >
      {children}
    </button>
  );

  const SectionTitle = ({ eyebrow, title, subtitle }) => (
    <div className="mb-8">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--dwello-secondary)]">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--dwello-text)] sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--dwello-muted)]">{subtitle}</p>}
    </div>
  );

  const Empty = ({ title, text }) => (
    <div className="py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--dwello-sand)] text-[#A99578]">
        <Search size={21} />
      </div>
      <h3 className="mt-4 font-bold">{title}</h3>
      <p className="mt-2 text-sm text-[var(--dwello-muted)]">{text}</p>
    </div>
  );

  const PropertyCard = ({ item }) => (
    <article className="group overflow-hidden rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden">
        <img src={item.image} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-[var(--dwello-surface)] px-3 py-1 text-xs font-bold text-[var(--dwello-secondary-dark)]">{item.type}</span>
        <button onClick={() => toggleFavorite(item.id)} className="absolute right-4 top-4 rounded-full bg-[var(--dwello-surface)] p-2 shadow" aria-label="Toggle favourite">
          <Heart size={19} className={favorites.includes(item.id) ? "fill-red-500 text-red-500" : "text-[var(--dwello-muted)]"} />
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-[var(--dwello-text)]">{item.title}</h3>
          <span className="flex items-center gap-1 text-sm font-semibold">
            <Star size={14} className="fill-yellow-400 text-yellow-400" />{item.rating}
          </span>
        </div>
        <p className="mt-2 flex items-center gap-1 text-sm text-[var(--dwello-muted)]"><MapPin size={14} />{item.location}</p>
        <div className="mt-5 flex items-center justify-between border-t border-[var(--dwello-border)] pt-4">
          <p className="text-xl font-extrabold text-[var(--dwello-secondary)]">
            {money(item.price)}<span className="text-xs font-medium text-[#A99578]">/month</span>
          </p>
          <Button onClick={() => { setSelected(item); navigate("property-detail"); }} className="px-4 py-2">
            Details <ChevronRight className="ml-1 inline" size={15} />
          </Button>
        </div>
      </div>
    </article>
  );

  
const ApplianceCard = ({ item }) => (
  <article className="overflow-hidden rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
    <img
      src={item.image}
      alt={item.name}
      className="h-48 w-full object-cover"
    />

    <div className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--dwello-secondary)]">
        {item.category}
      </p>

      <h3 className="mt-2 font-bold text-[var(--dwello-text)]">{item.name}</h3>

      <p className="mt-1 text-sm text-[var(--dwello-muted)]">{item.description}</p>

      <p className="mt-5 text-xl font-extrabold text-[var(--dwello-secondary)]">
        ₹{item.price}
        <span className="text-xs font-normal text-[#A99578]"> /month</span>
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          onClick={() => {
            setSelectedAppliance(item);
            navigate("appliance-detail");
          }}
          className="flex-1"
        >
          View details
        </Button>

        <Button
          onClick={() => bookItem(item, "Appliance rental")}
          className="flex-1"
        >
          Rent now
        </Button>
      </div>
    </div>
  </article>
);


  
const ServiceCard = ({ item }) => {
  const Icon =
  typeof item.icon === "function" ? item.icon : Wrench;

  return (
    <article className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F3F0] text-[var(--dwello-secondary)]">
        <Icon size={24} />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <h3 className="font-bold text-[var(--dwello-text)]">{item.name}</h3>
        {item.ratingSummary?.totalReviews > 0 ? (
  <span className="flex items-center gap-1 text-sm font-semibold text-[#51483D]">
    <Star size={14} className="fill-yellow-400 text-yellow-400" />
    {item.ratingSummary.averageRating.toFixed(1)}
    <span className="font-normal text-[var(--dwello-muted)]">
      ({item.ratingSummary.totalReviews}{" "}
      {item.ratingSummary.totalReviews === 1 ? "review" : "reviews"})
    </span>
  </span>
) : (
  <span className="text-xs text-[var(--dwello-muted)]">
    {item.ratingSummary?.loaded === false
      ? "Rating unavailable"
      : item.ratingSummary?.loaded
        ? "No ratings yet"
        : "Loading ratings..."}
  </span>
)}
      </div>

      <p className="mt-2 text-sm leading-6 text-[var(--dwello-muted)]">
        {item.description}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--dwello-border)] pt-4">
        <p className="font-extrabold text-[var(--dwello-secondary)]">
          From ₹{item.price}
        </p>
        <span className="text-xs text-[#A99578]">{item.category}</span>
      </div>

      <div className="mt-4 flex gap-2">
        <Button
          onClick={() => {
            setSelectedService(item);
            navigate("service-detail");
          }}
          className="flex-1"
        >
          View Details
        </Button>

        <Button
          onClick={() => bookItem(item, "Service booking")}
          className="flex-1"
        >
          Hire Now
        </Button>
      </div>
    </article>
  );
};


  const HomePage = () => (
    <>
      <section className="overflow-hidden bg-gradient-to-br from-[var(--dwello-sand)] via-[var(--dwello-surface)] to-[#FBE3DD]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--dwello-border)] bg-[var(--dwello-surface)] px-4 py-2 text-xs font-bold text-[var(--dwello-secondary-dark)]">
              <span className="h-2 w-2 rounded-full bg-green-500" /> YOUR NEW CITY, MADE EASIER
            </span>
            <h1 className="mt-6 text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Moving to a new city?<span className="block text-[var(--dwello-secondary)]">We've got you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[var(--dwello-muted)]">
              Find your perfect home, rent everyday essentials, book trusted local services and manage shared expenses — all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => navigate("properties")}>Explore homes <ArrowRight className="ml-2 inline" size={17} /></Button>
              <Button variant="outline" onClick={() => navigate("services")}>Explore services</Button>
            </div>
            <div className="mt-10 flex gap-10">
              <div><p className="text-2xl font-extrabold">{publicProperties.length}</p><p className="mt-1 text-xs text-[var(--dwello-muted)]">Homes available</p></div>
              <div><p className="text-2xl font-extrabold">{appliances.length + services.length}</p><p className="mt-1 text-xs text-[var(--dwello-muted)]">Essentials & services</p></div>
              <div><p className="text-2xl font-extrabold">6</p><p className="mt-1 text-xs text-[var(--dwello-muted)]">Living modules</p></div>
            </div>
          </div>
          <div className="relative">
            <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200" alt="Modern home" className="h-[360px] w-full rounded-3xl object-cover shadow-2xl sm:h-[460px]" />
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-[var(--dwello-surface)] p-4 shadow-xl">
              <ShieldCheck className="text-green-600" size={32} />
              <div><p className="font-bold">Find with confidence</p><p className="text-xs text-[var(--dwello-muted)]">Your urban living companion</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-1 max-w-6xl px-5">
        <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-5 shadow-xl">
          <div className="mb-4 flex flex-wrap gap-2">
            {["All", "Apartment", "PG", "Studio"].map(t => (
              <button key={t} onClick={() => { setFilter(t); navigate("properties"); }} className={`rounded-full px-4 py-2 text-xs font-semibold ${filter === t ? "bg-[var(--dwello-primary)] text-white" : "bg-[var(--dwello-sand)] text-[var(--dwello-muted)]"}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-[var(--dwello-border)] px-4 py-3">
              <MapPin className="text-[var(--dwello-secondary)]" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search location, sector or area..." className="w-full text-sm" />
            </div>
            <Button onClick={() => navigate("properties")}><Search className="mr-2 inline" size={17} /> Search homes</Button>
          </div>
          <p className="mt-3 text-xs text-[#A99578]">Popular: Greater Noida · Knowledge Park · Pari Chowk · Alpha 1</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <SectionTitle eyebrow="Everything you need" title="One platform. Every essential." subtitle="From finding a place to settling into your new home, Livora makes the entire journey simpler." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Home, "Find a home", "Flats, rooms and PGs", "properties", "bg-[#E5F3F0] text-[var(--dwello-secondary)]"],
            [Sofa, "Rent appliances", "Furniture and electronics", "appliances", "bg-[#E5F3F0] text-[var(--dwello-secondary)]"],
            [Wrench, "Local services", "Maid, cook and repairs", "services", "bg-[#FBE3DD] text-[var(--dwello-primary-dark)]"],
            [Users, "Split bills", "Share expenses easily", "bills", "bg-emerald-50 text-emerald-600"]
          ].map(([Icon, title, desc, target, color]) => (
            <button key={target} onClick={() => navigate(target)} className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 text-left transition hover:-translate-y-1 hover:shadow-xl">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color}`}><Icon size={27} /></div>
              <h3 className="mt-5 font-bold">{title}</h3>
              <p className="mt-2 text-sm text-[var(--dwello-muted)]">{desc}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--dwello-secondary)]">Explore <ArrowRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-[var(--dwello-surface)] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle eyebrow="Find your space" title="Homes you'll love" subtitle="Explore rental options in Greater Noida." />
            <button onClick={() => navigate("properties")} className="mb-8 text-sm font-bold text-[var(--dwello-secondary)]">View all properties →</button>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publicProperties.slice(0, 3).map(item => <PropertyCard key={item.id} item={item} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl bg-[var(--dwello-primary)] p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#CDEBE5]">Move in. Set up. Relax.</p>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">Your home essentials, without the big upfront cost.</h2>
            <p className="mt-4 leading-7 text-[#E5F3F0]">Rent refrigerators, washing machines and air conditioners for as long as you need them.</p>
            <button onClick={() => navigate("appliances")} className="mt-7 rounded-xl bg-[var(--dwello-surface)] px-5 py-3 font-bold text-[var(--dwello-secondary-dark)]">Explore appliances →</button>
          </div>
          <img src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1000" alt="Modern kitchen" className="h-64 w-full rounded-2xl object-cover md:h-80" />
        </div>
      </section>

      <section className="bg-[var(--dwello-surface)] py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:grid-cols-2 lg:px-8">
          <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1000" alt="Home cleaning" className="h-72 w-full rounded-3xl object-cover" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--dwello-primary-dark)]">Local help, made easy</p>
            <h2 className="mt-3 text-3xl font-extrabold">Get the right help for your home.</h2>
            <p className="mt-4 leading-7 text-[var(--dwello-muted)]">Find local professionals for everyday needs. Book a cook, maid, cleaner, electrician or plumber.</p>
            <button onClick={() => navigate("services")} className="mt-7 rounded-xl bg-[var(--dwello-primary)] px-5 py-3 font-bold text-white">Find local services →</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[var(--dwello-secondary-dark)] to-[var(--dwello-primary-dark)] px-6 py-14 text-center text-white">
          <h2 className="text-3xl font-extrabold">Make your next move a better one.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#E5F3F0]">Your new city is waiting. Let Livora take care of the essentials.</p>
          <Button onClick={() => navigate("auth")} variant="outline" className="mt-7">Get started <ArrowRight className="ml-2 inline" size={16} /></Button>
        </div>
      </section>
    </>
  );

  const PropertiesPage = () => (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <SectionTitle eyebrow="Homes & PGs" title="Find your next home" subtitle="Browse rental homes and PG accommodation around Greater Noida." />
      <div className="mb-8 grid gap-3 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-4 md:grid-cols-3">
        <div className="flex items-center gap-2 rounded-xl border px-3">
          <Search size={17} className="text-[#A99578]" />
          <input className="w-full py-3 text-sm" placeholder="Search by location or name" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="rounded-xl border px-3 py-3 text-sm" value={filter} onChange={e => setFilter(e.target.value)}>
          <option>All</option><option>Apartment</option><option>PG</option><option>Studio</option>
        </select>
        <div className="flex items-center gap-2 text-sm text-[var(--dwello-muted)]"><MapPin size={17} /> Greater Noida, Uttar Pradesh</div>
      </div>
      <p className="mb-5 text-sm text-[var(--dwello-muted)]">{filteredProperties.length} properties found</p>
      {filteredProperties.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map(item => <PropertyCard key={item.id} item={item} />)}
        </div>
      ) : <Empty title="No properties found" text="Try changing your search or filters." />}
    </main>
  );

  const PropertyDetailPage = () => selected ? (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <ReviewsSection
  resourceType="PROPERTY"
  resourceId={selected.id}
  user={user}
/>
      <button onClick={() => navigate("properties")} className="mb-6 text-sm font-semibold text-[var(--dwello-secondary)]">← Back to properties</button>
      <div className="grid gap-8 md:grid-cols-2">
        <img src={selected.image} alt={selected.title} className="h-80 w-full rounded-3xl object-cover" />
        <div>
          <span className="rounded-full bg-[#E5F3F0] px-3 py-1 text-xs font-bold text-[var(--dwello-secondary)]">{selected.type}</span>
          <h1 className="mt-4 text-3xl font-extrabold">{selected.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-[var(--dwello-muted)]"><MapPin size={17} />{selected.location}</p>
          <p className="mt-6 text-3xl font-extrabold text-[var(--dwello-secondary)]">{money(selected.price)}<span className="text-sm font-normal text-[#A99578]"> / month</span></p>
          <p className="mt-5 leading-7 text-[var(--dwello-muted)]">{selected.description}</p>
          <div className="mt-6 flex gap-5 text-sm text-[var(--dwello-muted)]"><span>⭐ {selected.rating} rating</span><span>🏠 {selected.beds} bedroom(s)</span></div>
          <Button onClick={() => bookItem(selected, "Property visit")} className="mt-8 w-full sm:w-auto">
            Request a visit <CalendarDays className="ml-2 inline" size={17} />
          </Button>
        </div>
      </div>
    </main>
  ) : <Empty title="No property selected" text="Choose a property to view its details." />;

  
const AppliancesPage = () => {
  const categories = [
    "All",
    ...new Set(applianceListings.map(item => item.category))
  ];

  const filteredAppliances = applianceListings.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(applianceSearch.toLowerCase()) ||
      item.description.toLowerCase().includes(applianceSearch.toLowerCase());

    const matchesCategory =
      applianceFilter === "All" || item.category === applianceFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">

      <SectionTitle
        eyebrow="Appliance rentals"
        title="Set up your home, affordably."
        subtitle="Find and rent essential home appliances with flexible monthly plans."
      />

      <div className="mb-8 grid gap-4 rounded-2xl bg-[#E5F3F0] p-6 sm:grid-cols-3">
        <div>
          <Refrigerator className="text-[var(--dwello-secondary)]" />
          <p className="mt-3 font-bold">No heavy investment</p>
          <p className="mt-1 text-xs text-[var(--dwello-muted)]">Pay monthly instead of buying.</p>
        </div>

        <div>
          <ShieldCheck className="text-[var(--dwello-secondary)]" />
          <p className="mt-3 font-bold">Convenient rental</p>
          <p className="mt-1 text-xs text-[var(--dwello-muted)]">Choose appliances easily.</p>
        </div>

        <div>
          <CheckCircle2 className="text-[var(--dwello-secondary)]" />
          <p className="mt-3 font-bold">Simple process</p>
          <p className="mt-1 text-xs text-[var(--dwello-muted)]">Submit a rental request in a few clicks.</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99578]" size={20} />

          <input
            type="text"
            value={applianceSearch}
            onChange={e => setApplianceSearch(e.target.value)}
            placeholder="Search refrigerators, ACs, washing machines..."
            className="w-full rounded-xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] py-4 pl-12 pr-4 text-[var(--dwello-text)] shadow-sm"
          />
        </div>
      </div>

      {/* Category filters */}
      <div className="mb-8 flex flex-wrap gap-3">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setApplianceFilter(category)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              applianceFilter === category
                ? "bg-[var(--dwello-primary)] text-white"
                : "border border-[var(--dwello-border)] bg-[var(--dwello-surface)] text-[#51483D] hover:bg-[#E5F3F0]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-[var(--dwello-text)]">
          Available appliances
        </h2>
        <span className="text-sm text-[var(--dwello-muted)]">
          {filteredAppliances.length} results
        </span>
      </div>

      {filteredAppliances.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredAppliances.map(item => (
            <ApplianceCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--dwello-surface)] p-12 text-center shadow-sm">
          <Search className="mx-auto mb-4 text-[#A99578]" size={40} />
          <h3 className="text-lg font-bold text-[var(--dwello-text)]">
            No appliances found
          </h3>
          <p className="mt-2 text-sm text-[var(--dwello-muted)]">
            Try another search or category.
          </p>
          <button
            onClick={() => {
              setApplianceSearch("");
              setApplianceFilter("All");
            }}
            className="mt-4 font-semibold text-[var(--dwello-secondary)]"
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  );
};

const ApplianceDetailPage = () => selectedAppliance ? (
  <main className="mx-auto max-w-6xl px-5 py-12">

    <button
      onClick={() => navigate("appliances")}
      className="mb-6 font-semibold text-[var(--dwello-secondary)]"
    >
      ← Back to appliances
    </button>
    <ReviewsSection
  resourceType="APPLIANCE"
  resourceId={selectedAppliance.id}
  user={user}
/>

    <div className="grid gap-8 md:grid-cols-2">

      <img
        src={selectedAppliance.image}
        alt={selectedAppliance.name}
        className="h-80 w-full rounded-3xl object-cover"
      />

      <div>
        <span className="rounded-full bg-[#E5F3F0] px-3 py-1 text-xs font-bold text-[var(--dwello-secondary)]">
          {selectedAppliance.category}
        </span>

        <h1 className="mt-4 text-3xl font-extrabold text-[var(--dwello-text)]">
          {selectedAppliance.name}
        </h1>

        <p className="mt-4 leading-7 text-[var(--dwello-muted)]">
          {selectedAppliance.description}
        </p>

        <p className="mt-6 text-3xl font-extrabold text-[var(--dwello-secondary)]">
          ₹{selectedAppliance.price}
          <span className="text-sm font-normal text-[#A99578]"> / month</span>
        </p>

        <div className="mt-6 rounded-xl bg-[#E5F3F0] p-4">
          <p className="font-semibold text-[var(--dwello-text)]">Rental information</p>
          <p className="mt-2 text-sm text-[var(--dwello-muted)]">
            Submit a rental request to enquire about availability and delivery.
          </p>
        </div>

        <Button
          onClick={() => bookItem(selectedAppliance, "Appliance rental")}
          className="mt-8 w-full sm:w-auto"
        >
          Rent this appliance
        </Button>
      </div>
    </div>
  </main>
) : (
  <Empty
    title="No appliance selected"
    text="Choose an appliance to view its details."
  />
);

const ServiceDetailPage = () => selectedService ? (
  <main className="mx-auto max-w-6xl px-5 py-12">

    <button
      type="button"
      onClick={() => navigate("services")}
      className="mb-6 font-semibold text-[var(--dwello-secondary)]"
    >
      ← Back to services
    </button>

    <ReviewsSection
      resourceType="LOCAL_SERVICE"
      resourceId={selectedService.id}
      user={user}
    />

    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex min-h-80 items-center justify-center rounded-3xl bg-[#E5F3F0]">
        {(() => {
  const Icon =
    typeof selectedService.icon === "function"
      ? selectedService.icon
      : Wrench;

  return <Icon size={110} className="text-[var(--dwello-secondary)]" />;
})()}
      </div>

      <div>
        <span className="rounded-full bg-[#E5F3F0] px-3 py-1 text-xs font-bold text-[var(--dwello-secondary-dark)]">
          {selectedService.category}
        </span>

        <h1 className="mt-4 text-3xl font-extrabold text-[var(--dwello-text)]">
          {selectedService.name}
        </h1>

        <div className="mt-3 flex items-center gap-2 text-sm text-[var(--dwello-muted)]">
          <Star size={17} className="fill-yellow-400 text-yellow-400" />
          <span className="font-bold">{selectedService.rating}</span>
          <span>Customer rating</span>
        </div>

        <p className="mt-5 leading-7 text-[var(--dwello-muted)]">
          {selectedService.description}
        </p>

        <p className="mt-7 text-3xl font-extrabold text-[var(--dwello-secondary)]">
          ₹{selectedService.price}
          <span className="text-sm font-normal text-[#A99578]">
            {" "} / starting price
          </span>
        </p>

        <div className="mt-7 rounded-xl bg-[#E5F3F0] p-5">
          <p className="font-semibold text-[var(--dwello-text)]">
            About this service
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--dwello-muted)]">
            Submit a service request to enquire about availability,
            pricing and scheduling with a local professional.
          </p>
        </div>

        <Button
          onClick={() => bookItem(selectedService, "Service booking")}
          className="mt-8 w-full sm:w-auto"
        >
          Request this service
        </Button>
      </div>
    </div>
  </main>
) : (
  <Empty
    title="No service selected"
    text="Choose a service to view its details."
  />
);


  
const ServicesPage = () => {
  const safeServices = Array.isArray(serviceListings)
    ? serviceListings.filter(item => item && typeof item === "object")
    : [];

  const categories = [
    "All",
    ...new Set(
      safeServices.map(item => item.category || "Other")
    )
  ];

  const searchText = serviceSearch.toLowerCase();

  const filteredServices = safeServices.filter(item => {
    const name = String(item.name || "");
    const description = String(item.description || "");
    const category = String(item.category || "Other");

    const matchesSearch =
      name.toLowerCase().includes(searchText) ||
      description.toLowerCase().includes(searchText) ||
      category.toLowerCase().includes(searchText);

    const matchesCategory =
      serviceFilter === "All" ||
      category === serviceFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <SectionTitle
        eyebrow="Local services"
        title="A little help goes a long way."
        subtitle="Find trusted professionals for your everyday household needs."
      />

      <div className="mb-8 flex flex-wrap gap-3">
        {["Verified providers", "Easy booking requests", "Convenient services"].map(x => (
          <span key={x} className="rounded-full bg-[#E5F3F0] px-4 py-2 text-xs font-semibold text-[var(--dwello-secondary-dark)]">
            <CheckCircle2 className="mr-1 inline" size={14} />
            {x}
          </span>
        ))}
      </div>

      <input
        type="text"
        value={serviceSearch}
        onChange={e => setServiceSearch(e.target.value)}
        placeholder="Search cooks, cleaners, electricians..."
        className="mb-7 w-full rounded-xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] px-5 py-4 shadow-sm"
      />

      <div className="mb-8 flex flex-wrap gap-3">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setServiceFilter(category)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold ${
              serviceFilter === category
                ? "bg-[var(--dwello-primary)] text-white"
                : "border border-[var(--dwello-border)] bg-[var(--dwello-surface)] text-[var(--dwello-muted)] hover:bg-[#E5F3F0]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredServices.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((item, index) => (
            <ServiceCard
              key={item.id ?? index}
              item={{
                ...item,
                name: item.name || "Home Service",
                category: item.category || "Other",
                description: item.description || "Professional home service available on Livora.",
                price: Number(item.price) || 0,
                ratingSummary: serviceRatings[String(item.id)] || null
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] py-16 text-center">
          <Sparkles size={38} className="mx-auto text-[#A99578]" />
          <h3 className="mt-4 text-lg font-bold text-[var(--dwello-text)]">
            No services found
          </h3>
          <p className="mt-2 text-sm text-[var(--dwello-muted)]">
            Try another search or category.
          </p>
          <button
            onClick={() => {
              setServiceSearch("");
              setServiceFilter("All");
            }}
            className="mt-5 font-semibold text-[var(--dwello-secondary)]"
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  );
};


  // --------------------------------------------------
  // ADVANCED BILL SPLITTER PAGE
  // --------------------------------------------------

  const BillsPage = () => (
    <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionTitle
          eyebrow="Smart bill splitter"
          title="Split bills, not friendships."
          subtitle="Create household groups, record shared expenses and track exactly who owes whom."
        />
        <Button onClick={() => setShowGroupForm(!showGroupForm)} className="mb-8 shrink-0">
          <Plus size={17} className="mr-2 inline" /> New group
        </Button>
      </div>

      {showGroupForm && (
        <form onSubmit={createGroup} className="mb-6 rounded-2xl border border-[var(--dwello-border)] bg-[#E5F3F0] p-5">
          <h3 className="font-bold text-[var(--dwello-text)]">Create a household group</h3>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              value={groupForm}
              onChange={e => setGroupForm(e.target.value)}
              placeholder="e.g. Alpha 1 Flatmates"
              className="min-w-0 flex-1 rounded-xl border bg-[var(--dwello-surface)] px-4 py-3 text-sm"
              required
            />
            <Button type="submit"><Plus size={16} className="mr-1 inline" /> Create group</Button>
            <Button variant="outline" onClick={() => setShowGroupForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="mb-7 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F3F0] text-[var(--dwello-secondary)]">
              <Users size={23} />
            </div>
            <div>
              <h3 className="font-extrabold">Your household groups</h3>
              <p className="mt-1 text-xs text-[var(--dwello-muted)]">Select a group to view its expenses and balances.</p>
            </div>
          </div>
          <select
            value={activeGroup?.id || ""}
            onChange={e => changeGroup(e.target.value)}
            className="rounded-xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] px-4 py-3 text-sm font-semibold"
          >
            {groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
          </select>
        </div>

        {activeGroup && (
          <div className="mt-5 border-t border-[var(--dwello-border)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[var(--dwello-text)]">{activeGroup.name}</p>
                <p className="mt-1 text-xs text-[var(--dwello-muted)]">{activeGroup.members.length} group members</p>
              </div>
              <Button variant="soft" onClick={() => setShowMemberForm(!showMemberForm)}>
                <UserPlus size={16} className="mr-2 inline" /> Add member
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {activeGroup.members.map((member, index) => (
                <span key={member.id} className="inline-flex items-center gap-2 rounded-full bg-[var(--dwello-sand)] px-3 py-2 text-xs font-semibold text-[#51483D]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FBE3DD] text-[var(--dwello-secondary-dark)]">
                    {member.name.charAt(0).toUpperCase()}
                  </span>
                  {member.name}
                  {index === 0 && <span className="text-[var(--dwello-secondary)]">·</span>}
                </span>
              ))}
            </div>

            {showMemberForm && (
              <form onSubmit={addMember} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  value={memberForm}
                  onChange={e => setMemberForm(e.target.value)}
                  placeholder="Enter roommate's name"
                  className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm"
                  required
                />
                <Button type="submit"><Plus size={16} className="mr-1 inline" /> Add member</Button>
                <Button variant="outline" onClick={() => setShowMemberForm(false)}>Cancel</Button>
              </form>
            )}
          </div>
        )}
      </div>

      {!activeGroup ? (
        <Empty title="No groups available" text="Create a household group to get started." />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total group expenses", value: money(groupTotal), icon: Receipt, color: "bg-[#E5F3F0] text-[var(--dwello-secondary)]" },
              { label: "Members", value: activeGroup.members.length, icon: Users, color: "bg-[#E5F3F0] text-[var(--dwello-secondary)]" },
              { label: "Expense records", value: groupExpenses.length, icon: Wallet, color: "bg-emerald-50 text-emerald-600" },
              { label: "Settlements recorded", value: groupSettlements.length, icon: Handshake, color: "bg-[#FBE3DD] text-[var(--dwello-primary-dark)]" }
            ].map(item => (
              <div key={item.label} className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-5 shadow-sm">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                  <item.icon size={21} />
                </div>
                <p className="mt-4 text-sm text-[var(--dwello-muted)]">{item.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-[var(--dwello-text)]">{item.value}</p>
              </div>
            ))}
          </section>

          <section className="mt-7 grid gap-6 lg:grid-cols-5">
            <form onSubmit={addExpense} className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm lg:col-span-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F3F0] text-[var(--dwello-secondary)]">
                  <Plus size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold">Add an expense</h3>
                  <p className="text-xs text-[var(--dwello-muted)]">Record a payment made by any group member.</p>
                </div>
              </div>

              <label className="mt-6 block text-sm font-semibold">Expense name</label>
              <input
                required
                value={expenseForm.title}
                onChange={e => setExpenseForm({ ...expenseForm, title: e.target.value })}
                placeholder="e.g. Electricity bill, groceries, Wi-Fi"
                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
              />

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold">Amount (₹)</label>
                  <input
                    required min="1" type="number" step="0.01"
                    value={expenseForm.amount}
                    onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    placeholder="Enter amount"
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold">Paid by</label>
                  <select
                    value={expenseForm.paidBy}
                    onChange={e => setExpenseForm({ ...expenseForm, paidBy: e.target.value })}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                  >
                    {activeGroup.members.map(member => (
                      <option key={member.id} value={member.id}>{member.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold">Split between</label>
                  <button
                    type="button"
                    onClick={() => setExpenseForm(old => ({
                      ...old,
                      splitBetween: activeGroup.members.map(m => m.id)
                    }))}
                    className="text-xs font-bold text-[var(--dwello-secondary)]"
                  >
                    Select everyone
                  </button>
                </div>
                <p className="mt-1 text-xs text-[var(--dwello-muted)]">Choose the people who share this expense.</p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeGroup.members.map(member => {
                    const checked = expenseForm.splitBetween.includes(member.id);
                    return (
                      <label key={member.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${checked ? "border-[var(--dwello-primary)] bg-[#E5F3F0]" : "border-[var(--dwello-border)] hover:bg-[var(--dwello-sand)]"}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSplitMember(member.id)}
                          className="h-4 w-4 accent-indigo-600"
                        />
                        <span className="text-sm font-semibold text-[#51483D]">{member.name}</span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs font-medium text-[var(--dwello-secondary)]">
                  {expenseForm.splitBetween.length} member(s) selected
                  {expenseForm.amount && expenseForm.splitBetween.length > 0 &&
                    ` · ${money(Number(expenseForm.amount) / expenseForm.splitBetween.length)} per person`}
                </p>
              </div>

              <Button type="submit" className="mt-6 w-full">
                <Plus size={17} className="mr-2 inline" /> Add expense
              </Button>
            </form>

            <div className="rounded-2xl bg-gradient-to-br from-[var(--dwello-secondary-dark)] to-[var(--dwello-primary-dark)] p-6 text-white lg:col-span-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dwello-surface)]/15">
                <Wallet size={25} />
              </div>
              <p className="mt-5 text-sm text-[#E5F3F0]">Total household spending</p>
              <p className="mt-2 text-4xl font-extrabold">{money(groupTotal)}</p>
              <div className="mt-6 rounded-xl bg-[var(--dwello-surface)]/10 p-4">
                <p className="text-sm text-[#E5F3F0]">Average expense per member</p>
                <p className="mt-2 text-2xl font-bold">
                  {money(activeGroup.members.length ? groupTotal / activeGroup.members.length : 0)}
                </p>
              </div>
              <div className="mt-4 rounded-xl bg-[var(--dwello-surface)]/10 p-4">
                <p className="text-sm text-[#E5F3F0]">Total payments recorded</p>
                <p className="mt-2 text-2xl font-bold">{money(totalPaid)}</p>
              </div>
              <p className="mt-5 text-xs leading-5 text-[#E5F3F0]">
                Expenses are split equally among the members selected for each expense. This demo records settlements but does not process real payments.
              </p>
            </div>
          </section>

          <section className="mt-7 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold">Member balances</h3>
                <p className="mt-1 text-sm text-[var(--dwello-muted)]">See how much each member paid, owes or should receive.</p>
              </div>
              <span className="rounded-full bg-[#E5F3F0] px-3 py-1.5 text-xs font-bold text-[var(--dwello-secondary-dark)]">
                {activeGroup.members.length} members
              </span>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-[var(--dwello-surface)] text-xs uppercase tracking-wide text-[var(--dwello-muted)]">
                    <th className="rounded-l-lg px-4 py-3">Member</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Share</th>
                    <th className="rounded-r-lg px-4 py-3">Net balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {balances.map(person => (
                    <tr key={person.id}>
                      <td className="px-4 py-4 font-semibold text-[var(--dwello-text)]">{person.name}</td>
                      <td className="px-4 py-4">{money(person.paid)}</td>
                      <td className="px-4 py-4">{money(person.share)}</td>
                      <td className={`px-4 py-4 font-bold ${person.balance > 0.009 ? "text-emerald-600" : person.balance < -0.009 ? "text-red-500" : "text-[var(--dwello-muted)]"}`}>
                        {Math.abs(person.balance) < 0.009
                          ? "Settled"
                          : person.balance > 0
                            ? `Gets ${money(person.balance)}`
                            : `Owes ${money(Math.abs(person.balance))}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-[#A99578]">
              Positive balance means the member should receive money. Negative balance means the member owes money.
            </p>
          </section>

          <section className="mt-7 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ArrowDownUp size={22} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold">Who owes whom?</h3>
                <p className="mt-1 text-sm text-[var(--dwello-muted)]">Suggested payments to settle all outstanding balances.</p>
              </div>
            </div>

            {debts.length ? (
              <div className="mt-5 space-y-3">
                {debts.map((debt, index) => (
                  <div key={`${debt.from}-${debt.to}-${index}`} className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--dwello-border)] p-4 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span className="rounded-lg bg-red-50 px-3 py-2 text-red-600">{debt.fromName}</span>
                      <ArrowRight size={17} className="text-[#A99578]" />
                      <span className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">{debt.toName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-lg font-extrabold text-[var(--dwello-text)]">{money(debt.amount)}</p>
                      <button
                        onClick={() => recordSettlement(debt.from, debt.to, debt.amount)}
                        className="rounded-lg bg-[var(--dwello-primary)] px-3 py-2 text-xs font-bold text-white hover:bg-[var(--dwello-primary-dark)]"
                      >
                        Mark settled
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-emerald-50 p-5 text-center">
                <CheckCircle2 size={30} className="mx-auto text-emerald-600" />
                <p className="mt-2 font-bold text-emerald-800">Everyone is settled up!</p>
                <p className="mt-1 text-sm text-emerald-700">There are no outstanding payments in this group.</p>
              </div>
            )}
          </section>

          <section className="mt-7 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
              <h3 className="text-lg font-extrabold">Record a settlement</h3>
              <p className="mt-1 text-sm text-[var(--dwello-muted)]">Record a payment made between two group members.</p>

              <form onSubmit={submitSettlement} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold">Paid by</label>
                  <select
                    required
                    value={settlementForm.from}
                    onChange={e => setSettlementForm(old => ({ ...old, from: e.target.value }))}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                  >
                    <option value="">Select member</option>
                    {activeGroup.members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold">Paid to</label>
                  <select
                    required
                    value={settlementForm.to}
                    onChange={e => setSettlementForm(old => ({ ...old, to: e.target.value }))}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                  >
                    <option value="">Select member</option>
                    {activeGroup.members.filter(member => member.id !== settlementForm.from).map(member => (
                      <option key={member.id} value={member.id}>{member.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold">Amount (₹)</label>
                  <input
                    required min="0.01" step="0.01" type="number"
                    value={settlementForm.amount}
                    onChange={e => setSettlementForm(old => ({ ...old, amount: e.target.value }))}
                    placeholder="Enter amount"
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                  />
                </div>
                <Button type="submit" className="w-full">
                  <CheckCircle2 size={17} className="mr-2 inline" /> Record payment
                </Button>
              </form>
            </div>

            <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold">Settlement history</h3>
                  <p className="mt-1 text-sm text-[var(--dwello-muted)]">Payments recorded for this group.</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {groupSettlements.length} records
                </span>
              </div>

              {groupSettlements.length ? (
                <div className="mt-5 space-y-3">
                  {[...groupSettlements].reverse().map(item => {
                    const from = activeGroup.members.find(m => m.id === item.from)?.name || "Member";
                    const to = activeGroup.members.find(m => m.id === item.to)?.name || "Member";
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dwello-border)] p-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--dwello-text)]">{from} <ArrowRight size={13} className="mx-1 inline" /> {to}</p>
                          <p className="mt-1 text-xs text-[var(--dwello-muted)]">{item.date}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-emerald-600">{money(item.amount)}</span>
                          <button onClick={() => deleteSettlement(item.id)} aria-label="Delete settlement" className="rounded-lg p-2 text-red-400 hover:bg-red-50">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty title="No settlements yet" text="Recorded payments will appear here." />
              )}
            </div>
          </section>

          <section className="mt-7 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold">Expense history</h3>
                <p className="mt-1 text-sm text-[var(--dwello-muted)]">All expenses added to {activeGroup.name}.</p>
              </div>
              <span className="rounded-full bg-[var(--dwello-sand)] px-3 py-1.5 text-xs font-semibold text-[var(--dwello-muted)]">
                {groupExpenses.length} records
              </span>
            </div>

            {groupExpenses.length ? (
              <div className="mt-5 divide-y">
                {[...groupExpenses].reverse().map(item => {
                  const payer = item.paidBy || activeGroup.members.find(m => m.id === item.paidById)?.name || "Unknown";
                  const splitCount = item.splitBetween?.length || Number(item.split) || 1;
                  return (
                    <div key={item.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="font-bold text-[var(--dwello-text)]">{item.title}</p>
                        <p className="mt-1 text-xs text-[var(--dwello-muted)]">
                          Paid by {payer} · Split between {splitCount} member(s) · {item.date || "Previous record"}
                        </p>
                        <p className="mt-1 text-xs text-[#A99578]">
                          {money(Number(item.amount) / splitCount)} per person
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-lg font-extrabold text-[var(--dwello-text)]">{money(item.amount)}</p>
                        <button onClick={() => deleteExpense(item.id)} aria-label="Delete expense" className="rounded-lg p-2 text-red-500 hover:bg-red-50">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <Empty title="No expenses yet" text="Add your first shared household expense." />
            )}
          </section>
        </>
      )}
    </main>
  );

  const AuthPage = () => (
    <main className="mx-auto grid max-w-5xl gap-8 px-5 py-14 md:grid-cols-2 md:items-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--dwello-secondary)]">Welcome to Livora</p>
        <h1 className="mt-4 text-4xl font-extrabold">Your new city starts here.</h1>
        <p className="mt-4 leading-7 text-[var(--dwello-muted)]">Sign in or create an account to manage your home, bookings and shared expenses.</p>
        <div className="mt-8 space-y-4 text-sm text-[var(--dwello-muted)]">
          <p><ShieldCheck className="mr-2 inline text-[var(--dwello-secondary)]" />Manage your rental requests</p>
          <p><Heart className="mr-2 inline text-[var(--dwello-secondary)]" />Save your favourite properties</p>
          <p><Wallet className="mr-2 inline text-[var(--dwello-secondary)]" />Track household expenses</p>
        </div>
      </div>
      <form onSubmit={handleAuth} className="rounded-3xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-8 shadow-xl">
        <div className="flex gap-2 rounded-xl bg-[var(--dwello-sand)] p-1">
          <button type="button" onClick={() => setAuthMode("login")} className={`flex-1 rounded-lg py-2 text-sm font-bold ${authMode === "login" ? "bg-[var(--dwello-surface)] text-[var(--dwello-secondary)] shadow" : "text-[var(--dwello-muted)]"}`}>Login</button>
          <button type="button" onClick={() => setAuthMode("register")} className={`flex-1 rounded-lg py-2 text-sm font-bold ${authMode === "register" ? "bg-[var(--dwello-surface)] text-[var(--dwello-secondary)] shadow" : "text-[var(--dwello-muted)]"}`}>Register</button>
        </div>
        <h2 className="mt-7 text-2xl font-extrabold">{authMode === "login" ? "Welcome back!" : "Create your account"}</h2>
        {authMode === "register" && (
          <>
            <label className="mt-5 block text-sm font-semibold">Full name</label>
            <input name="name" required placeholder="Your name" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
            <label className="mt-5 block text-sm font-semibold">I am joining as</label>
            <select name="role" defaultValue="customer" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm">
              <option value="customer">Customer</option>
              <option value="provider">Provider</option>
            </select>
          </>
        )}
        <label className="mt-5 block text-sm font-semibold">Email address</label>
        <input name="email" type="email" required placeholder="you@example.com" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
        <label className="mt-5 block text-sm font-semibold">Password</label>
        <input name="password" type="password" required minLength="8" placeholder="At least 8 characters" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
        <Button type="submit" className="mt-7 w-full">
          {authMode === "login" ? "Login to Livora" : "Create account"} <ArrowRight className="ml-2 inline" size={17} />
        </Button>
        <p className="mt-4 text-center text-xs text-[#A99578]">
  Your account is securely authenticated using Livora's backend.
</p>
      </form>
    </main>
  );

  const DashboardPage = () => {
    const savedProperties = properties.filter(p => favorites.includes(p.id));
    const customerBookings = bookings;
    const pendingBookings = customerBookings.filter(item => (item.status || "Pending") === "Pending");

   
const recentActivity = [
  ...customerBookings.map(item => ({
    id: `booking-${item.id}`,
    title: item.title,
    description: `${item.kind} · ${item.date}`,
    type: "booking",
    timestamp: Number(item.id) || 0
  })),

  ...expenses.map(item => ({
    id: `expense-${item.id}`,
    title: item.title,
    description: `Expense added · Paid by ${item.paidBy}`,
    type: "expense",
    timestamp: Number(item.id) || 0
  }))
].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);


    const dashboardStats = [
      { label: "Saved properties", value: favorites.length, icon: Heart, color: "bg-[#FBE3DD] text-[var(--dwello-primary-dark)]" },
      { label: "Total bookings", value: customerBookings.length, icon: CalendarDays, color: "bg-[#E5F3F0] text-[var(--dwello-secondary)]" },
      { label: "Pending requests", value: pendingBookings.length, icon: Wallet, color: "bg-amber-50 text-amber-600" },
      { label: "Household expenses", value: money(totalExpenses), icon: IndianRupee, color: "bg-emerald-50 text-emerald-600" }
    ];

    return (
      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[var(--dwello-secondary-dark)] via-[var(--dwello-secondary)] to-[var(--dwello-primary-dark)] p-7 text-white shadow-lg sm:p-10">
          <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#CDEBE5]">Your Livora dashboard</p>
              <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Welcome back, {user?.name?.split(" ")[0] || "there"}!</h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#E5F3F0]">Keep track of your home search, bookings and shared household expenses — all from one place.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button onClick={() => navigate("properties")} className="bg-[var(--dwello-surface)] !text-[var(--dwello-secondary-dark)] hover:!bg-[#E5F3F0]">Explore homes <ArrowRight className="ml-2 inline" size={16} /></Button>
                <Button onClick={() => navigate("bills")} variant="outline" className="!border-white/30 !bg-[var(--dwello-surface)]/10 !text-white hover:!bg-[var(--dwello-surface)]/20">Split a bill</Button>
              </div>
            </div>
            <div className="min-w-0 rounded-2xl border border-white/15 bg-[var(--dwello-surface)]/10 p-5 backdrop-blur sm:min-w-[245px]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--dwello-surface)]/15 text-xl font-extrabold">{(user?.name || "D").charAt(0).toUpperCase()}</div>
              <p className="mt-4 font-bold">{user?.name || "Livora User"}</p>
              <p className="mt-1 break-all text-sm text-[#E5F3F0]">{user?.email || "Welcome to Livora"}</p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-100"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Account active</span>
            </div>
          </div>
        </section>

        <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon size={21} /></div>
              <p className="mt-4 text-sm font-medium text-[var(--dwello-muted)]">{label}</p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--dwello-text)]">{value}</p>
            </div>
          ))}
        </section>

        <section className="mt-9 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-lg font-extrabold text-[var(--dwello-text)]">Booking history</h2><p className="mt-1 text-sm text-[var(--dwello-muted)]">Your property visits, rentals and service requests.</p></div>
              <span className="rounded-full bg-[#E5F3F0] px-3 py-1.5 text-xs font-bold text-[var(--dwello-secondary-dark)]">{customerBookings.length} requests</span>
            </div>
            {customerBookings.length ? (
              <div className="mt-5 space-y-3">
                {customerBookings.slice(0, 5).map(item => (
                  <div key={item.id} className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--dwello-border)] p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F3F0] text-[var(--dwello-secondary)]"><CalendarDays size={19} /></div>
                      <div className="min-w-0"><p className="truncate font-bold text-[var(--dwello-text)]">{item.title}</p><p className="mt-1 text-xs text-[var(--dwello-muted)]">{item.kind} · {item.rentalMonths ? `${item.rentalMonths} month rental` : item.appointmentDate ? `Requested ${item.appointmentDate}` : item.date}</p></div>
                    </div>
                    <span className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-bold ${item.status === "Completed" ? "bg-green-50 text-green-700" : item.status === "Cancelled" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{item.status || "Pending"}</span>
                    {(item.status || "Pending") === "Pending" && <button onClick={() => updateBookingStatus(item.id, "Cancelled")} className="w-fit rounded-lg border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50">Cancel</button>}
                  </div>
                ))}
              </div>
            ) : <Empty title="No bookings yet" text="Your property visits, appliance rentals and service requests will appear here." />}
            <button onClick={() => navigate("properties")} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--dwello-secondary)]">Explore homes <ArrowRight size={16} /></button>
          </div>

          <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[var(--dwello-text)]">Quick actions</h2>
            <p className="mt-1 text-sm text-[var(--dwello-muted)]">Jump back into Livora.</p>
            <div className="mt-5 space-y-3">
              {[
                [Building2, "Find a home", "properties"],
                [Sofa, "Rent an appliance", "appliances"],
                [Wrench, "Book a service", "services"],
                [Wallet, "Manage shared bills", "bills"],
                [Plus, "Open Provider Portal", "provider"]
              ].map(([Icon, label, target]) => (
                <button key={target} onClick={() => navigate(target)} className="flex w-full items-center gap-3 rounded-xl border border-[var(--dwello-border)] p-3 text-left transition hover:border-[var(--dwello-border)] hover:bg-[#E5F3F0]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5F3F0] text-[var(--dwello-secondary)]"><Icon size={18} /></span>
                  <span className="flex-1 text-sm font-semibold text-[#51483D]">{label}</span>
                  <ChevronRight size={17} className="text-[#A99578]" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="text-lg font-extrabold text-[var(--dwello-text)]">Saved homes</h2><p className="mt-1 text-sm text-[var(--dwello-muted)]">Properties you have added to favourites.</p></div>
              <span className="rounded-full bg-[#FBE3DD] px-3 py-1 text-xs font-bold text-[var(--dwello-primary-dark)]">{savedProperties.length} saved</span>
            </div>
            {savedProperties.length ? (
              <div className="mt-5 space-y-4">
                {savedProperties.slice(0, 4).map(property => (
                  <div key={property.id} className="flex items-center gap-3">
                    <button onClick={() => { setSelected(property); navigate("property-detail"); }} className="h-16 w-20 shrink-0 overflow-hidden rounded-xl"><img src={property.image} alt={property.title} className="h-full w-full object-cover" /></button>
                    <button onClick={() => { setSelected(property); navigate("property-detail"); }} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-sm font-bold text-[var(--dwello-text)]">{property.title}</p>
                      <p className="mt-1 truncate text-xs text-[var(--dwello-muted)]">{property.location}</p>
                      <p className="mt-1 text-sm font-extrabold text-[var(--dwello-secondary)]">{money(property.price)}<span className="font-normal text-[#A99578]">/month</span></p>
                    </button>
                    <button onClick={() => toggleFavorite(property.id)} aria-label="Remove saved property" className="rounded-lg p-2 text-[var(--dwello-primary)] hover:bg-[#FBE3DD]"><Heart size={18} className="fill-current" /></button>
                  </div>
                ))}
              </div>
            ) : <Empty title="No saved homes" text="Tap the heart icon on a property to keep it here for later." />}
          </div>

          <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="text-lg font-extrabold text-[var(--dwello-text)]">Recent activity</h2><p className="mt-1 text-sm text-[var(--dwello-muted)]">Your latest actions on Livora.</p></div>
              <span className="rounded-full bg-[var(--dwello-sand)] px-3 py-1 text-xs font-semibold text-[var(--dwello-muted)]">Latest 5</span>
            </div>
            {recentActivity.length ? (
              <div className="mt-5 space-y-4">
                {recentActivity.map(activity => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activity.type === "booking" ? "bg-[#E5F3F0] text-[var(--dwello-secondary)]" : "bg-emerald-50 text-emerald-600"}`}>
                      {activity.type === "booking" ? <CalendarDays size={17} /> : <Wallet size={17} />}
                    </div>
                    <div className="min-w-0"><p className="text-sm font-bold text-[var(--dwello-text)]">{activity.title}</p><p className="mt-1 text-xs text-[var(--dwello-muted)]">{activity.description}</p></div>
                  </div>
                ))}
              </div>
            ) : <Empty title="Nothing to show yet" text="Your bookings and expenses will appear here as you use Livora." />}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div><h2 className="text-lg font-extrabold text-[var(--dwello-text)]">Household expense snapshot</h2><p className="mt-1 text-sm text-[var(--dwello-muted)]">A quick look at the expenses you are tracking.</p></div>
            <Button onClick={() => navigate("bills")}>Open bill splitter <ArrowRight className="ml-2 inline" size={16} /></Button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[var(--dwello-surface)] p-4"><p className="text-xs font-medium text-[var(--dwello-muted)]">Total expenses</p><p className="mt-2 text-xl font-extrabold text-[var(--dwello-text)]">{money(totalExpenses)}</p></div>
            <div className="rounded-xl bg-[var(--dwello-surface)] p-4"><p className="text-xs font-medium text-[var(--dwello-muted)]">Expense records</p><p className="mt-2 text-xl font-extrabold text-[var(--dwello-text)]">{expenses.length}</p></div>
            <div className="rounded-xl bg-[var(--dwello-surface)] p-4"><p className="text-xs font-medium text-[var(--dwello-muted)]">Average per record</p><p className="mt-2 text-xl font-extrabold text-[var(--dwello-text)]">{money(expenses.length ? totalExpenses / expenses.length : 0)}</p></div>
          </div>
        </section>
      </main>
    );
  };

  
const ProviderPage = () => {
  if (!user || user.role !== "provider") {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 text-center">
        <Building2 size={44} className="mx-auto text-[var(--dwello-secondary)]" />
        <h1 className="mt-5 text-3xl font-extrabold">Provider access required</h1>
        <p className="mx-auto mt-3 max-w-lg text-[var(--dwello-muted)]">Log in with a provider account to manage your listings and incoming customer requests.</p>
        <Button onClick={() => { setAuthMode("login"); navigate("auth"); }} className="mt-7">Log in as provider</Button>
      </main>
    );
  }

  const providerProfile = providerProfiles[user.id] || {
    businessName: "",
    contactName: user.name,
    email: user.email,
    phone: ""
  };
  const setProviderProfile = updater => setProviderProfiles(old => ({
    ...old,
    [user.id]: typeof updater === "function" ? updater(old[user.id] || providerProfile) : updater
  }));
  const myListings = properties.filter(item => String(item.providerId) === String(user.id));
  const myCatalogListings = [
    ...applianceListings.filter(item => String(item.providerId) === String(user.id)),
    ...serviceListings.filter(item => String(item.providerId) === String(user.id))
  ];
  const providerBookings = bookings;

  const allProviderListings = [...myListings, ...myCatalogListings];
  const availableCount = allProviderListings.filter(item => item.available !== false).length;
  const unavailableCount = allProviderListings.length - availableCount;

  const handleSubmit = e => {
    if (editingListingId !== null) {
      updateListing(e);
    } else {
      addListing(e);
    }
  };

  const catalogPayload = (kind, form, available = true) => {
    if (kind === "appliance") {
      return {
        category: form.category,
        title: form.name.trim(),
        description: form.description.trim(),
        monthlyRent: Number(form.price),
        securityDeposit: 0,
        city: form.city.trim() || "Greater Noida",
        condition: "GOOD",
        ...(catalogEdit ? { available } : {})
      };
    }
    return {
      category: form.category,
      title: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      city: form.city.trim() || "Greater Noida",
      experienceYears: 0,
      ...(catalogEdit ? { available } : {})
    };
  };

  const addCatalogItem = async e => {
    e.preventDefault();
    if (!catalogForm.name.trim() || !catalogForm.category.trim() || Number(catalogForm.price) <= 0) {
      return notify("Enter valid catalogue details");
    }
    if (!catalogForm.city.trim()) return notify("Enter the city for this listing");
    const kind = catalogForm.kind;
    const base = kind === "service" ? "/services" : "/appliances";
    try {
      let response;
      if (catalogEdit) {
        response = await api.put(`${base}/${catalogEdit.id}`, catalogPayload(kind, catalogForm, catalogEdit.available));
      } else {
        response = await api.post(base, catalogPayload(kind, catalogForm));
      }
      const normalized = kind === "service" ? normalizeService(response.data) : normalizeAppliance(response.data);
      if (kind === "service") {
        setServiceListings(old => catalogEdit
          ? old.map(item => String(item.id) === String(catalogEdit.id) ? normalized : item)
          : [normalized, ...old]);
      } else {
        setApplianceListings(old => catalogEdit
          ? old.map(item => String(item.id) === String(catalogEdit.id) ? normalized : item)
          : [normalized, ...old]);
      }
      setCatalogEdit(null);
      setCatalogForm({ kind, name: "", category: "", price: "", description: "", image: "", city: "Greater Noida" });
      notify(catalogEdit ? "Catalogue listing updated!" : "Catalogue item published to marketplace!");
    } catch (error) {
      notify(error.response?.data?.message || "Could not save catalogue item. Check the selected category.");
    }
  };

  const editCatalogItem = item => {
    const kind = item._resourceType === "LOCAL_SERVICE" ? "service" : "appliance";
    setCatalogEdit({ id: item.id, kind, available: item.available !== false });
    setCatalogForm({
      kind,
      name: item.title || item.name || "",
      category: String(item.category || "").toUpperCase().replaceAll(" ", "_"),
      price: String(item.price || ""),
      description: item.description || "",
      image: item.image || "",
      city: item.city || item.location || "Greater Noida"
    });
    document.getElementById("catalog-form-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleCatalogAvailability = async item => {
    const kind = item._resourceType === "LOCAL_SERVICE" ? "service" : "appliance";
    const base = kind === "service" ? "/services" : "/appliances";
    const available = item.available === false;
    const form = {
      name: item.title || item.name,
      category: String(item.category || "").toUpperCase().replaceAll(" ", "_"),
      price: item.price,
      description: item.description || "",
      city: item.city || item.location || "Greater Noida"
    };
    try {
      const response = await api.put(`${base}/${item.id}`, {
        ...catalogPayload(kind, form, available),
        available,
        ...(kind === "appliance" ? { condition: item.condition || "GOOD" } : { experienceYears: item.experienceYears || 0 })
      });
      const normalized = kind === "service" ? normalizeService(response.data) : normalizeAppliance(response.data);
      if (kind === "service") setServiceListings(old => old.map(row => String(row.id) === String(item.id) ? normalized : row));
      else setApplianceListings(old => old.map(row => String(row.id) === String(item.id) ? normalized : row));
      notify("Availability updated!");
    } catch (error) {
      notify(error.response?.data?.message || "Could not update availability.");
    }
  };

  const deleteCatalogItem = async item => {
    if (!window.confirm("Delete this catalogue listing?")) return;
    const kind = item._resourceType === "LOCAL_SERVICE" ? "service" : "appliance";
    try {
      await api.delete(`${kind === "service" ? "/services" : "/appliances"}/${item.id}`);
      if (kind === "service") setServiceListings(old => old.filter(row => String(row.id) !== String(item.id)));
      else setApplianceListings(old => old.filter(row => String(row.id) !== String(item.id)));
      notify("Catalogue listing deleted.");
    } catch (error) {
      notify(error.response?.data?.message || "Could not delete listing.");
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">

      <SectionTitle
        eyebrow="Partner portal"
        title="Provider Portal"
        subtitle="Manage properties, appliances, local services and customer booking requests from one place."
      />

      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--dwello-border)] bg-[#E5F3F0] p-5">
        <div>
          <p className="text-sm font-bold text-[var(--dwello-text)]">Welcome, {providerProfile.contactName || user?.name || "Provider"}</p>
          <p className="mt-1 text-xs text-[var(--dwello-secondary-dark)]">Your provider workspace is connected to the Livora marketplace.</p>
        </div>
        <span className="rounded-full bg-[var(--dwello-surface)] px-3 py-2 text-xs font-bold text-[var(--dwello-secondary-dark)]">Provider workspace</span>
      </div>

      {/* Statistics */}
      <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
          <p className="text-sm font-medium text-[var(--dwello-muted)]">Total Listings</p>
          <h3 className="mt-3 text-3xl font-extrabold text-[var(--dwello-text)]">
            {allProviderListings.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
          <p className="text-sm font-medium text-[var(--dwello-muted)]">Available Listings</p>
          <h3 className="mt-3 text-3xl font-extrabold text-green-600">
            {availableCount}
          </h3>
        </div>

        <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
          <p className="text-sm font-medium text-[var(--dwello-muted)]">Unavailable Listings</p>
          <h3 className="mt-3 text-3xl font-extrabold text-[var(--dwello-primary-dark)]">
            {unavailableCount}
          </h3>
        </div>
        <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm">
          <p className="text-sm font-medium text-[var(--dwello-muted)]">Customer Requests</p>
          <h3 className="mt-3 text-3xl font-extrabold text-[var(--dwello-secondary)]">{providerBookings.length}</h3>
          <p className="mt-1 text-xs text-[#A99578]">{providerBookings.filter(item => (item.status || "Pending") === "Pending").length} pending</p>
        </div>
      </div>

      {/* Provider Profile */}
      <section className="mb-10 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-[var(--dwello-text)]">Provider Profile</h2>
          <p className="mt-1 text-sm text-[var(--dwello-muted)]">Keep your business and contact information up to date.</p>
        </div>
        <form onSubmit={saveProviderProfile} className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold">Business / provider name</label>
            <input value={providerProfile.businessName} onChange={e => setProviderProfile(old => ({ ...old, businessName: e.target.value }))} placeholder="e.g. Sharma Properties" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
          </div>
          <div>
            <label className="text-sm font-semibold">Contact person *</label>
            <input required value={providerProfile.contactName} onChange={e => setProviderProfile(old => ({ ...old, contactName: e.target.value }))} placeholder={user?.name || "Your full name"} className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
          </div>
          <div>
            <label className="text-sm font-semibold">Email address *</label>
            <input required type="email" value={providerProfile.email} onChange={e => setProviderProfile(old => ({ ...old, email: e.target.value }))} placeholder={user?.email || "provider@example.com"} className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
          </div>
          <div>
            <label className="text-sm font-semibold">Phone number</label>
            <input type="tel" value={providerProfile.phone} onChange={e => setProviderProfile(old => ({ ...old, phone: e.target.value }))} placeholder="Your contact number" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" />
          </div>
          <div className="sm:col-span-2"><Button type="submit">Save Provider Profile</Button></div>
        </form>
      </section>

      {/* Customer Requests */}
      <section className="mb-10 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-xl font-extrabold text-[var(--dwello-text)]">Customer Requests</h2><p className="mt-1 text-sm text-[var(--dwello-muted)]">Review booking requests for all your published listings.</p></div>
          <span className="rounded-full bg-[#E5F3F0] px-3 py-2 text-xs font-bold text-[var(--dwello-secondary-dark)]">{providerBookings.length} total</span>
        </div>
        {providerBookings.length ? (
          <div className="space-y-3">
            {providerBookings.map(request => (
              <article key={request.id} className="flex flex-col gap-4 rounded-xl border border-[var(--dwello-border)] p-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-[var(--dwello-text)]">{request.title || "Property enquiry"}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${(request.status || "Pending") === "Pending" ? "bg-amber-50 text-amber-700" : (request.status === "Accepted" ? "bg-emerald-50 text-emerald-700" : "bg-[var(--dwello-sand)] text-[var(--dwello-muted)]")}`}>{request.status || "Pending"}</span></div>
                  <p className="mt-1 text-sm text-[var(--dwello-muted)]">{request.customerName || "Customer"} {request.customerEmail ? `· ${request.customerEmail}` : ""}</p>
                  <p className="mt-1 text-xs text-[#A99578]">{request.location || request.kind || "Property visit"} · {request.rentalMonths ? `${request.rentalMonths} month rental` : request.appointmentDate ? `Requested ${request.appointmentDate}` : request.date || "Date not available"}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {(request.status || "Pending") === "Pending" && <>
                    <button type="button" onClick={() => updateBookingStatus(request.id, "Accepted")} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700">Accept</button>
                    <button type="button" onClick={() => updateBookingStatus(request.id, "Declined")} className="rounded-lg border border-[var(--dwello-border)] px-3 py-2 text-xs font-bold text-[#51483D] hover:bg-[var(--dwello-sand)]">Decline</button>
                  </>}
                  {request.status === "Accepted" && <button type="button" onClick={() => updateBookingStatus(request.id, "Completed")} className="rounded-lg border border-[var(--dwello-border)] px-3 py-2 text-xs font-bold text-[var(--dwello-secondary-dark)] hover:bg-[#E5F3F0]">Complete</button>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--dwello-surface)] px-5 py-10 text-center"><CalendarDays size={30} className="mx-auto text-[#A99578]" /><p className="mt-3 font-bold text-[var(--dwello-text)]">No customer requests yet</p><p className="mt-1 text-sm text-[var(--dwello-muted)]">New customer booking requests will appear here.</p></div>
        )}
      </section>

      {/* Add / Edit Form */}
      <section
        id="listing-form-section"
      className="scroll-mt-24 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-7 shadow-sm"
      >

        <h2 className="text-xl font-extrabold text-[var(--dwello-text)]">
          {editingListingId !== null ? "Edit Property" : "Publish a New Property"}
        </h2>

        <p className="mt-2 text-sm text-[var(--dwello-muted)]">
          Add your property details below.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="text-sm font-semibold">Property title *</label>
              <input
                required
                value={listingForm.title}
                onChange={e => setListingForm({ ...listingForm, title: e.target.value })}
                placeholder="e.g. 2 BHK furnished flat"
                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Location *</label>
              <input
                required
                value={listingForm.location}
                onChange={e => setListingForm({ ...listingForm, location: e.target.value })}
                placeholder="e.g. Alpha 1, Greater Noida"
                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Monthly rent (₹) *</label>
              <input
                required
                type="number"
                min="1"
                value={listingForm.price}
                onChange={e => setListingForm({ ...listingForm, price: e.target.value })}
                placeholder="15000"
                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Property type</label>
              <select
                value={listingForm.type}
                onChange={e => setListingForm({ ...listingForm, type: e.target.value })}
                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
              >
                <option>Apartment</option>
                <option>PG</option>
                <option>Studio</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold">Image URL (optional)</label>
              <input
                value={listingForm.image}
                onChange={e => setListingForm({ ...listingForm, image: e.target.value })}
                placeholder="https://example.com/property.jpg"
                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
              />
            </div>

          </div>

          <div className="mt-6 flex flex-wrap gap-3">

            <Button type="submit">
              <Plus className="mr-2 inline" size={17} />
              {editingListingId !== null ? "Save Changes" : "Publish Listing"}
            </Button>

            {editingListingId !== null && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingListingId(null);
                  setListingForm({
                    title: "",
                    location: "",
                    price: "",
                    type: "Apartment",
                    image: ""
                  });
                }}
              >
                Cancel Edit
              </Button>
            )}

          </div>
        </form>
      </section>

      <section id="catalog-form-section" className="mt-10 scroll-mt-24 rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-7 shadow-sm">
        <h2 className="text-xl font-extrabold text-[var(--dwello-text)]">{catalogEdit ? "Edit appliance or service" : "Publish an appliance or service"}</h2>
        <p className="mt-2 text-sm text-[var(--dwello-muted)]">Add catalogue items that customers can rent or book from the public marketplace.</p>
        <form onSubmit={addCatalogItem} className="mt-5 grid gap-4 sm:grid-cols-2">
          <select value={catalogForm.kind} disabled={!!catalogEdit} onChange={e => setCatalogForm(old => ({ ...old, kind: e.target.value, category: "" }))} className="rounded-xl border px-4 py-3 text-sm"><option value="appliance">Appliance rental</option><option value="service">Local service</option></select>
          <input required value={catalogForm.name} onChange={e => setCatalogForm(old => ({ ...old, name: e.target.value }))} placeholder="Item or service name" className="rounded-xl border px-4 py-3 text-sm" />
          <select required value={catalogForm.category} onChange={e => setCatalogForm(old => ({ ...old, category: e.target.value }))} className="rounded-xl border px-4 py-3 text-sm">
            <option value="">Select category</option>
            {(catalogForm.kind === "appliance"
              ? [["AC","Air Conditioner"],["REFRIGERATOR","Refrigerator"],["WASHING_MACHINE","Washing Machine"],["TELEVISION","Television"],["MICROWAVE","Microwave"],["FURNITURE","Furniture"],["OTHER","Other"]]
              : [["COOK","Cook"],["MAID","Maid"],["CLEANER","Cleaner"],["ELECTRICIAN","Electrician"],["PLUMBER","Plumber"],["CARPENTER","Carpenter"],["PAINTER","Painter"],["AC_REPAIR","AC Repair"],["PEST_CONTROL","Pest Control"],["PACKERS_MOVERS","Packers & Movers"],["OTHER","Other"]]
            ).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <input required min="1" type="number" value={catalogForm.price} onChange={e => setCatalogForm(old => ({ ...old, price: e.target.value }))} placeholder="Starting monthly price (₹)" className="rounded-xl border px-4 py-3 text-sm" />
          <input value={catalogForm.image} onChange={e => setCatalogForm(old => ({ ...old, image: e.target.value }))} placeholder="Image URL (optional)" className="rounded-xl border px-4 py-3 text-sm" />
          <input value={catalogForm.description} onChange={e => setCatalogForm(old => ({ ...old, description: e.target.value }))} placeholder="Short description" className="rounded-xl border px-4 py-3 text-sm" />
          <input required value={catalogForm.city} onChange={e => setCatalogForm(old => ({ ...old, city: e.target.value }))} placeholder="City (e.g. Greater Noida)" className="rounded-xl border px-4 py-3 text-sm" />
          <div className="sm:col-span-2 flex flex-wrap gap-3"><Button type="submit">{catalogEdit ? "Save catalogue changes" : "Publish catalogue item"}</Button>{catalogEdit && <Button type="button" variant="outline" onClick={() => { setCatalogEdit(null); setCatalogForm({ kind: "appliance", name: "", category: "", price: "", description: "", image: "", city: "Greater Noida" }); }}>Cancel edit</Button>}</div>
        </form>
      </section>

      {/* My Listings */}
      <section className="mt-12">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--dwello-text)]">My Listings</h2>
            <p className="mt-1 text-sm text-[var(--dwello-muted)]">
              Manage all your published listings.
            </p>
          </div>

          <span className="rounded-full bg-[#E5F3F0] px-4 py-2 text-sm font-bold text-[var(--dwello-secondary)]">
            {allProviderListings.length} Listings
          </span>
        </div>

        {myListings.length > 0 ? (

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {myListings.map(property => {

              const isAvailable = property.available !== false;

              return (
                <article
                  key={property.id}
                  className="overflow-hidden rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] shadow-sm"
                >

                  <div className="relative">
                    <img
                      src={property.image}
                      alt={property.title}
                      className="h-48 w-full object-cover"
                    />

                    <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                      isAvailable
                        ? "bg-green-100 text-green-700"
                        : "bg-[#FBE3DD] text-[var(--dwello-primary-dark)]"
                    }`}>
                      {isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <div className="p-5">

                    <h3 className="text-lg font-bold text-[var(--dwello-text)]">
                      {property.title}
                    </h3>

                    <p className="mt-2 text-sm text-[var(--dwello-muted)]">
                      {property.location}
                    </p>

                    <p className="mt-3 text-xl font-extrabold text-[var(--dwello-secondary)]">
                      ₹{Number(property.price).toLocaleString("en-IN")}
                      <span className="text-xs font-normal text-[#A99578]"> /month</span>
                    </p>

                    <p className="mt-1 text-xs text-[#A99578]">
                      {property.type || "Apartment"}
                    </p>

                    

<div className="mt-5 flex flex-wrap gap-2">

  {/* Edit Listing */}
  <button
    type="button"
    onClick={() => startEditListing(property)}
    className="flex-1 rounded-xl bg-[var(--dwello-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--dwello-primary-dark)]"
  >
    Edit
  </button>

  {/* Toggle Availability */}
  <button
    type="button"
    onClick={() => toggleListingAvailability(property.id)}
    className="flex-1 rounded-xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] px-3 py-3 text-sm font-semibold text-[#51483D] hover:border-[var(--dwello-primary)]"
  >
    {isAvailable ? "Mark Unavailable" : "Mark Available"}
  </button>

  {/* Delete Listing */}
  <button
    type="button"
    onClick={() => deleteListing(property.id)}
    className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
  >
    <Trash2 size={15} className="mr-2 inline" />
    Delete Listing
  </button>

</div>



                  </div>
                </article>
              );
            })}

          </div>

        ) : (

          <div className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] py-16 text-center">
            <Home size={42} className="mx-auto text-[#A99578]" />
            <h3 className="mt-4 text-lg font-bold text-[var(--dwello-text)]">
              No listings yet
            </h3>
            <p className="mt-2 text-sm text-[var(--dwello-muted)]">
              Publish your first property using the form above.
            </p>
          </div>

        )}

      </section>

      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--dwello-text)]">My Appliances & Services</h2>
            <p className="mt-1 text-sm text-[var(--dwello-muted)]">Manage your published catalogue listings.</p>
          </div>
          <span className="rounded-full bg-[#E5F3F0] px-4 py-2 text-sm font-bold text-[var(--dwello-secondary)]">{myCatalogListings.length} Listings</span>
        </div>
        {myCatalogListings.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {myCatalogListings.map(item => (
              <article key={`${item._resourceType}-${item.id}`} className="rounded-2xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wide text-[var(--dwello-secondary)]">{item._resourceType === "LOCAL_SERVICE" ? "Local service" : "Appliance"}</span>
                    <h3 className="mt-2 font-bold text-[var(--dwello-text)]">{item.title}</h3>
                    <p className="mt-1 text-sm text-[var(--dwello-muted)]">{item.category} · {item.city || item.location}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${item.available === false ? "bg-[#FBE3DD] text-[var(--dwello-primary-dark)]" : "bg-green-100 text-green-700"}`}>{item.available === false ? "Unavailable" : "Available"}</span>
                </div>
                <p className="mt-4 text-xl font-extrabold text-[var(--dwello-secondary)]">₹{Number(item.price || 0).toLocaleString("en-IN")}<span className="text-xs font-normal text-[#A99578]"> /month</span></p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => editCatalogItem(item)} className="flex-1 rounded-xl bg-[var(--dwello-primary)] px-3 py-2.5 text-sm font-semibold text-white">Edit</button>
                  <button type="button" onClick={() => toggleCatalogAvailability(item)} className="flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold">{item.available === false ? "Make available" : "Unavailable"}</button>
                  <button type="button" onClick={() => deleteCatalogItem(item)} className="w-full rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600">Delete listing</button>
                </div>
              </article>
            ))}
          </div>
        ) : <div className="rounded-2xl border border-dashed border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-10 text-center text-sm text-[var(--dwello-muted)]">You have not published any appliances or services yet.</div>}
      </section>

      {/* Partner Benefits */}
      <div className="mt-10 rounded-2xl bg-[#E5F3F0] p-6">
        <h3 className="font-bold text-[var(--dwello-text)]">Partner benefits</h3>
        <p className="mt-2 text-sm leading-6 text-[var(--dwello-secondary-dark)]">
          Showcase your properties, appliances and services to customers.
          Manage listings, availability and booking requests directly through Livora.
        </p>
      </div>

    </main>
  );
};


  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="sticky top-0 z-50 border-b border-[var(--dwello-border)] bg-[var(--dwello-surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <button onClick={() => navigate("home")} className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dwello-primary)] text-white"><Home size={22} /></span>
            <span className="text-2xl font-extrabold tracking-tight">livora<span className="text-[var(--dwello-secondary)]">.</span></span>
          </button>

          <nav className="hidden items-center gap-6 lg:flex">
            {navItems.map(([label, target]) => (
              <button key={target} onClick={() => navigate(target)} className={`text-sm font-semibold transition hover:text-[var(--dwello-secondary)] ${page === target ? "text-[var(--dwello-secondary)]" : "text-[var(--dwello-muted)]"}`}>
                {label}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button onClick={() => navigate("provider")} className="text-sm font-semibold text-[var(--dwello-muted)] hover:text-[var(--dwello-secondary)]">Provider Portal</button>
            {user ? (
              <>
                <button onClick={() => navigate(user.role === "provider" ? "provider" : "dashboard")} className="flex items-center gap-2 rounded-xl bg-[#E5F3F0] px-4 py-2.5 text-sm font-bold text-[var(--dwello-secondary-dark)]"><User size={16} />{user.name.split(" ")[0]}</button>
                <button
                  onClick={() => {
                    localStorage.removeItem("livora-token");
                    localStorage.removeItem("dwello-user");
                    setUser(null);
                    navigate("home");
                    notify("Logged out");
                  }}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--dwello-muted)] hover:bg-[var(--dwello-sand)]"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <button onClick={() => { setAuthMode("login"); navigate("auth"); }} className="text-sm font-semibold text-[var(--dwello-muted)]">Login</button>
                <Button onClick={() => { setAuthMode("register"); navigate("auth"); }}>Get started</Button>
              </>
            )}
          </div>

          <button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-lg p-2 lg:hidden">
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t bg-[var(--dwello-surface)] px-5 py-4 lg:hidden">
            {navItems.map(([label, target]) => (
              <button key={target} onClick={() => navigate(target)} className="block w-full border-b py-3 text-left text-sm font-semibold">{label}</button>
            ))}
            <button onClick={() => navigate("provider")} className="block w-full py-3 text-left text-sm font-semibold">Provider Portal</button>
            <button onClick={() => navigate(user ? (user.role === "provider" ? "provider" : "dashboard") : "auth")} className="mt-2 w-full rounded-xl bg-[var(--dwello-primary)] py-3 font-bold text-white">{user ? "My dashboard" : "Login / Register"}</button>
          </div>
        )}
      </header>
{page === "home" && HomePage()}
{page === "properties" && PropertiesPage()}
{page === "property-detail" && PropertyDetailPage()}
{page === "appliances" && AppliancesPage()}
{page === "appliance-detail" && ApplianceDetailPage()}
{page === "services" && ServicesPage()}
{page === "service-detail" && ServiceDetailPage()}
{page === "bills" && BillsPage()}
{page === "auth" && AuthPage()}
{page === "dashboard" && (user ? (user.role === "provider" ? ProviderPage() : DashboardPage()) : AuthPage())}
{page === "provider" && ProviderPage()}

      <footer className="bg-[#28241F] px-5 py-12 text-[#D8CDBB]">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <button onClick={() => navigate("home")} className="text-2xl font-extrabold text-white">livora<span className="text-[#72C3B9]">.</span></button>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#A99578]">Making urban living simpler, one move at a time.</p>
          </div>
          <div>
            <h3 className="font-bold text-white">Explore</h3>
            {navItems.slice(1).map(([label, target]) => (
              <button key={target} onClick={() => navigate(target)} className="mt-3 block text-sm text-[#A99578] hover:text-white">{label}</button>
            ))}
          </div>
          <div>
            <h3 className="font-bold text-white">Your account</h3>
            <button onClick={() => navigate("dashboard")} className="mt-3 block text-sm text-[#A99578] hover:text-white">Dashboard</button>
            <button onClick={() => navigate("auth")} className="mt-3 block text-sm text-[#A99578] hover:text-white">Login / Register</button>
            <button onClick={() => navigate("provider")} className="mt-3 block text-sm text-[#A99578] hover:text-white">Provider Portal</button>
          </div>
          <div>
            <h3 className="font-bold text-white">Made for urban living</h3>
            <p className="mt-3 text-sm leading-7 text-[#A99578]">Find rentals, home essentials, local help and shared expense tools in one place.</p>
            <p className="mt-3 text-sm text-[#A99578]"><MapPin className="mr-1 inline" size={14} />Greater Noida, India</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-[#51483D] pt-6 text-center text-xs text-[var(--dwello-muted)]">
          © 2026 Livora. University project demo. All rights reserved.
        </div>
      </footer>

      {notice && (
        <div className="fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-xl bg-[#28241F] px-5 py-3 text-sm font-semibold text-white shadow-2xl">
          <CheckCircle2 size={18} className="text-green-400" />{notice}
        </div>
      )}
    </div>
  );
}

export default App;
