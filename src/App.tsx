import React, { useState, useEffect } from "react";
import { 
  Cpu, BookOpen, Sparkles, Terminal, Shield, User, LogIn, LogOut, Search, 
  CheckCircle2, Clock, Play, FileText, Award, DollarSign, Users, Menu, X, 
  ChevronLeft, ArrowRight, BarChart2, Zap, Settings, RefreshCw, AlertCircle,
  HelpCircle, ExternalLink, ThumbsUp, Send, Check, Bookmark, Layers
} from "lucide-react";
import { INITIAL_COURSES, INITIAL_LESSONS, INITIAL_PROMPTS, PRICING_PLANS } from "./data/mockData";
import { Course, Lesson, PromptItem, UserProfile, PurchaseOrder, ContentItem } from "./types";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"home" | "courses" | "prompts" | "playground" | "pricing" | "admin" | "profile" | "course-detail" | "contact">("home");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  
  // Auth state
  const [authMe, setAuthMe] = useState<{ actorId: string; role: string; user: any | null } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "owner">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authInterest, setAuthInterest] = useState("تولید محتوا و هوش مصنوعی");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [needsProfileModal, setNeedsProfileModal] = useState(false);

  // Mobile menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // App data states (backed by db or mock fallback)
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [prompts, setPrompts] = useState<PromptItem[]>(INITIAL_PROMPTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("همه");

  // Playground AI state
  const [aiPromptInput, setAiPromptInput] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHistory, setAiHistory] = useState<{ prompt: string; answer: string; time: string }[]>([]);

  // Purchases & Admin
  const [myPurchases, setMyPurchases] = useState<PurchaseOrder[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminPurchases, setAdminPurchases] = useState<PurchaseOrder[]>([]);
  const [adminContent, setAdminContent] = useState<ContentItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Check auth on mount
  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      setAuthLoading(true);
      // @ts-ignore
      const me = await (window.auth ? window.auth.me() : Promise.resolve({ actorId: "local-guest", role: "member", user: null }));
      setAuthMe(me);
      if (me && me.user && me.user.needsProfile) {
        setNeedsProfileModal(true);
      }
      if (me && me.user) {
        loadUserData(me.user.email);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const loadUserData = async (email: string) => {
    try {
      // @ts-ignore
      if (window.db) {
        // @ts-ignore
        const pList = await window.db.query("purchases", { where: { userEmail: email } });
        if (pList && pList.rows) setMyPurchases(pList.rows);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      // @ts-ignore
      if (authMode === "owner") {
        // Owner Sorkh login
        // @ts-ignore
        const res = await window.auth.login({ email: authEmail, password: authPassword });
        await checkUserSession();
        showToast("ورود مدیر با موفقیت انجام شد.");
        setShowAuthModal(false);
        setCurrentTab("admin");
      } else if (authMode === "login") {
        // @ts-ignore
        const res = await window.auth.login({ email: authEmail, password: authPassword });
        await checkUserSession();
        showToast("با موفقیت وارد حساب خود شدید.");
        setShowAuthModal(false);
      } else {
        // register
        // @ts-ignore
        const res = await window.auth.register({
          name: authName || "کاربر گرامی",
          email: authEmail,
          password: authPassword,
          profile: { interest: authInterest, level: "مقدماتی" }
        });
        await checkUserSession();
        showToast("حساب کاربری شما با موفقیت ساخته شد.");
        setShowAuthModal(false);
      }
    } catch (err: any) {
      setAuthError(err?.message || "خطا در احراز هویت. لطفا مجدد تلاش کنید.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    setAuthBusy(true);
    try {
      // @ts-ignore
      const res = await window.auth.loginWithGoogle();
      await checkUserSession();
      showToast("ورود با گوگل موفقیت‌آمیز بود.");
      setShowAuthModal(false);
      // check if needs profile
      // @ts-ignore
      const me = await window.auth.me();
      if (me?.user?.needsProfile) {
        setNeedsProfileModal(true);
      } else if (me?.role === "owner") {
        setCurrentTab("admin");
      }
    } catch (err: any) {
      setAuthError(err?.message || "خطا در ورود با گوگل.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      // @ts-ignore
      if (window.auth) await window.auth.logout();
      setAuthMe({ actorId: "local-guest", role: "member", user: null });
      setMyPurchases([]);
      showToast("با موفقیت خارج شدید.");
      setCurrentTab("home");
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // @ts-ignore
      await window.auth.updateProfile({ name: authName, profile: { interest: authInterest } });
      setNeedsProfileModal(false);
      await checkUserSession();
      showToast("پروفایل شما با موفقیت تکمیل شد.");
    } catch (err: any) {
      showToast("خطا در بروزرسانی پروفایل");
    }
  };

  // Purchase plan handler
  const handlePurchasePlan = async (plan: typeof PRICING_PLANS[0]) => {
    if (!authMe || !authMe.user) {
      setShowAuthModal(true);
      showToast("لطفاً ابتدا وارد حساب کاربری خود شوید.");
      return;
    }
    try {
      // @ts-ignore
      if (window.auth && window.auth.purchasePlan) {
        // @ts-ignore
        await window.auth.purchasePlan({
          planId: plan.id,
          planName: plan.name,
          amount: plan.price,
          currency: "IRT"
        });
      }
      // also record in db
      // @ts-ignore
      if (window.db) {
        // @ts-ignore
        await window.db.insert("purchases", {
          userEmail: authMe.user.email,
          userName: authMe.user.name || "کاربر",
          planName: plan.name,
          price: plan.price,
          currency: "تومان",
          status: "pending",
          date: new Date().toLocaleDateString("fa-IR")
        });
      }
      showToast(`درخواست خرید ${plan.name} ثبت شد و در انتظار تأیید است.`);
      loadUserData(authMe.user.email);
      setCurrentTab("profile");
    } catch (e) {
      showToast("خطا در ثبت درخواست خرید پلن.");
    }
  };

  // AI Playground generator
  const runAiPlayground = async () => {
    if (!aiPromptInput.trim()) return;
    setAiLoading(true);
    setAiResponse("");
    try {
      // @ts-ignore
      if (window.ai) {
        // @ts-ignore
        const res = await window.ai.generate(`شما دستیار هوش مصنوعی تخصصی Danix هستید. به سوال یا درخواست زیر به زبان فارسی، علمی، ساختاریافته و مفید پاسخ دهید: ${aiPromptInput}`);
        setAiResponse(res);
        setAiHistory(prev => [{ prompt: aiPromptInput, answer: res, time: new Date().toLocaleTimeString("fa-IR") }, ...prev]);
      } else {
        const dummy = `پاسخ شبیه‌سازی شده برای: "${aiPromptInput}". هوش مصنوعی Danix آماده است تا به شما در پروژه‌ها کمک کند.`;
        setAiResponse(dummy);
        setAiHistory(prev => [{ prompt: aiPromptInput, answer: dummy, time: new Date().toLocaleTimeString("fa-IR") }, ...prev]);
      }
    } catch (e) {
      setAiResponse("خطا در ارتباط با هوش مصنوعی. لطفاً دوباره تلاش کنید.");
    } finally {
      setAiLoading(false);
    }
  };

  // Load Admin Data if Owner
  useEffect(() => {
    if (currentTab === "admin" && authMe?.role === "owner") {
      fetchAdminData();
    }
  }, [currentTab, authMe]);

  const fetchAdminData = async () => {
    try {
      // @ts-ignore
      if (window.auth) {
        // @ts-ignore
        const users = await window.auth.listUsers("");
        setAdminUsers(users || []);
        // @ts-ignore
        const purchases = await window.auth.listPurchases();
        setAdminPurchases(purchases || []);
        // @ts-ignore
        const contents = await window.auth.listContent();
        setAdminContent(contents || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Categories for courses
  const categories = ["همه", "مبتدی", "برنامه‌نویسی", "تولید محتوا", "کسب‌وکار", "دانشجویی"];
  const filteredCourses = courses.filter(c => {
    const matchCat = selectedCategory === "همه" || c.category === selectedCategory;
    const matchSearch = c.title.includes(searchQuery) || c.description.includes(searchQuery);
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-dvh bg-[#0F172A] text-[#F8FAFC] flex flex-col font-sans" dir="rtl">
      
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#6366F1] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#0F172A]/90 backdrop-blur-md border-b border-[#0F172A] px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab("home")}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#6366F1] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#6366F1]/20">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-[#F8FAFC] to-[#6366F1] bg-clip-text text-transparent">
                Danix.ai
              </span>
              <span className="block text-[10px] text-slate-400 tracking-wider">آکادمی هوش مصنوعی</span>
            </div>
          </div>

          {/* Navigation Items (4-6 items) */}
          <nav className="hidden md:flex items-center gap-1 bg-[#0F172A]/60 p-1.5 rounded-full border border-[#0F172A]">
            <button 
              onClick={() => setCurrentTab("home")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${currentTab === "home" ? "bg-[#6366F1] text-white shadow-md" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              صفحه اصلی
            </button>
            <button 
              onClick={() => setCurrentTab("courses")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${currentTab === "courses" ? "bg-[#6366F1] text-white shadow-md" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              دوره‌های آموزشی
            </button>
            <button 
              onClick={() => setCurrentTab("prompts")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${currentTab === "prompts" ? "bg-[#6366F1] text-white shadow-md" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              کتابخانه پرامپت
            </button>
            <button 
              onClick={() => setCurrentTab("playground")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${currentTab === "playground" ? "bg-[#6366F1] text-white shadow-md" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              پلی‌گراند هوش مصنوعی
            </button>
            <button 
              onClick={() => setCurrentTab("pricing")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${currentTab === "pricing" ? "bg-[#6366F1] text-white shadow-md" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              تعرفه‌ها و اشتراک
            </button>
          </nav>

          {/* Header Action buttons */}
          <div className="flex items-center gap-3">
            {/* Always visible Admin Panel Action */}
            <button 
              onClick={() => {
                if (authMe?.role === "owner") {
                  setCurrentTab("admin");
                } else {
                  setAuthMode("owner");
                  setShowAuthModal(true);
                }
              }}
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0F172A] hover:bg-slate-700 text-[#6366F1] border border-[#6366F1]/30 transition-all"
            >
              <Shield className="w-4 h-4" />
              <span>پنل مدیریت</span>
            </button>

            {/* Auth status */}
            {authLoading ? (
              <div className="w-8 h-8 rounded-full bg-[#0F172A] animate-pulse" />
            ) : authMe && authMe.user ? (
              <button 
                onClick={() => setCurrentTab("profile")}
                className="flex items-center gap-2.5 bg-[#0F172A] border border-[#0F172A] hover:border-[#6366F1]/50 px-3 py-1.5 rounded-2xl transition-all"
                title="پروفایل کاربری"
              >
                <div className="w-8 h-8 rounded-full bg-[#6366F1]/30 border border-[#6366F1]/50 flex items-center justify-center text-[#F8FAFC] font-bold text-xs">
                  {authMe.user.name ? authMe.user.name.charAt(0) : <User className="w-4 h-4" />}
                </div>
                <div className="hidden sm:block text-start">
                  <span className="block text-xs font-semibold text-slate-200">{authMe.user.name || "کاربر"}</span>
                  <span className="block text-[10px] text-slate-400">{authMe.role === "owner" ? "مدیر کل" : "عضو آکادمی"}</span>
                </div>
              </button>
            ) : (
              <button 
                onClick={() => { setAuthMode("login"); setShowAuthModal(true); }}
                className="flex items-center gap-2 bg-[#6366F1] hover:bg-[#6366F1] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-lg shadow-[#6366F1]/20 transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>ورود / ثبت‌نام</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-[#0F172A] text-slate-200 hover:text-white"
              aria-label="منو"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#0F172A] flex flex-col gap-2 pb-2">
            <button 
              onClick={() => { setCurrentTab("home"); setMobileMenuOpen(false); }}
              className="px-4 py-2 rounded-xl text-sm font-medium text-start text-slate-200 hover:bg-[#0F172A]"
            >
              صفحه اصلی
            </button>
            <button 
              onClick={() => { setCurrentTab("courses"); setMobileMenuOpen(false); }}
              className="px-4 py-2 rounded-xl text-sm font-medium text-start text-slate-200 hover:bg-[#0F172A]"
            >
              دوره‌های آموزشی
            </button>
            <button 
              onClick={() => { setCurrentTab("prompts"); setMobileMenuOpen(false); }}
              className="px-4 py-2 rounded-xl text-sm font-medium text-start text-slate-200 hover:bg-[#0F172A]"
            >
              کتابخانه پرامپت
            </button>
            <button 
              onClick={() => { setCurrentTab("playground"); setMobileMenuOpen(false); }}
              className="px-4 py-2 rounded-xl text-sm font-medium text-start text-slate-200 hover:bg-[#0F172A]"
            >
              پلی‌گراند هوش مصنوعی
            </button>
            <button 
              onClick={() => { setCurrentTab("pricing"); setMobileMenuOpen(false); }}
              className="px-4 py-2 rounded-xl text-sm font-medium text-start text-slate-200 hover:bg-[#0F172A]"
            >
              تعرفه‌ها و اشتراک
            </button>
            <button 
              onClick={() => { 
                if (authMe?.role === "owner") { setCurrentTab("admin"); } 
                else { setAuthMode("owner"); setShowAuthModal(true); }
                setMobileMenuOpen(false);
              }}
              className="px-4 py-2 rounded-xl text-sm font-medium text-start text-[#6366F1] hover:bg-[#0F172A] flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              <span>پنل مدیریت</span>
            </button>
          </div>
        )}
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
        
        {/* ================= HOME TAB ================= */}
        {currentTab === "home" && (
          <div className="space-y-16">
            
            {/* Hero Section */}
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#F8FAFC] text-xs font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span>آکادمی پیشرو هوش مصنوعی و اتوماسیون</span>
                </div>
                <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                  مسیر حرفه‌ای شدن در <span className="bg-gradient-to-r from-[#6366F1] via-[#6366F1] to-white bg-clip-text text-transparent">هوش مصنوعی</span> از اینجا آغاز می‌شود
                </h1>
                <p className="text-slate-300 text-base lg:text-lg leading-relaxed">
                  با دوره‌های تخصصی، تمرینات ابری پایتون، کتابخانه پرامپت‌های تست شده و پلی‌گراند هوش مصنوعی، مهارت‌های آینده را امروز بیاموزید و کسب‌وکار خود را متحول کنید.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button 
                    onClick={() => setCurrentTab("courses")}
                    className="flex items-center gap-2 bg-[#6366F1] hover:bg-[#6366F1] text-white px-6 py-3.5 rounded-xl font-bold shadow-lg shadow-[#6366F1]/30 transition-all"
                  >
                    <span>مشاهده دوره‌ها</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setCurrentTab("playground")}
                    className="flex items-center gap-2 bg-[#0F172A] hover:bg-slate-700 text-slate-200 px-6 py-3.5 rounded-xl font-bold border border-slate-700 transition-all"
                  >
                    <Zap className="w-5 h-5 text-[#6366F1]" />
                    <span>تست پلی‌گراند AI</span>
                  </button>
                </div>

                {/* Key stats */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#0F172A]">
                  <div>
                    <span className="block text-2xl font-extrabold text-white">۶+</span>
                    <span className="text-xs text-slate-400">دوره تخصصی و کاربردی</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-extrabold text-white">۱,۲۰۰+</span>
                    <span className="text-xs text-slate-400">دانشجوی فعال آکادمی</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-extrabold text-white">۱۰۰٪</span>
                    <span className="text-xs text-slate-400">پروژه‌محور و ابری</span>
                  </div>
                </div>
              </div>

              {/* Hero Image */}
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#6366F1] to-[#6366F1] rounded-3xl blur-xl opacity-30 animate-pulse" />
                <div className="relative rounded-3xl overflow-hidden border border-slate-700 shadow-2xl bg-[#0F172A]">
                  <img 
                    src="/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg" 
                    alt="هوش مصنوعی و برنامه‌نویسی" 
                    className="w-full h-[400px] object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-6 right-6 left-6 p-4 bg-[#0F172A]/80 backdrop-blur-md rounded-2xl border border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#6366F1] flex items-center justify-center text-white font-bold">
                        AI
                      </div>
                      <div>
                        <span className="block text-sm font-bold text-white">محیط یادگیری هوشمند</span>
                        <span className="text-xs text-slate-300">مبتنی بر مدل‌های زبانی پیشرفته</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-[#6366F1]/20 text-[#F8FAFC] border border-[#6366F1]/30 rounded-full text-xs font-semibold">
                      فعال
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="space-y-8 pt-8">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <h2 className="text-3xl font-bold">چرا آکادمی Danix را انتخاب کنیم؟</h2>
                <p className="text-slate-300 text-sm">تمام ابزارها، آموزش‌ها و راهنمایی‌هایی که برای ورود به دنیای هوش مصنوعی نیاز دارید.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-[#0F172A]/60 border border-[#0F172A] p-6 rounded-2xl space-y-4 hover:border-[#6366F1]/50 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1]/20 border border-[#6366F1]/30 flex items-center justify-center text-[#F8FAFC]">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold">دوره‌های تخصصی گام‌به‌گام</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    از مفاهیم مقدماتی تا مهندسی پرامپت و اتوماسیون پیشرفته پایتون با تمرین‌های عملی و چک‌لیست یادگیری.
                  </p>
                </div>

                <div className="bg-[#0F172A]/60 border border-[#0F172A] p-6 rounded-2xl space-y-4 hover:border-[#6366F1]/50 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1]/20 border border-[#6366F1]/30 flex items-center justify-center text-[#F8FAFC]">
                    <Terminal className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold">کتابخانه پرامپت‌های تست‌شده</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    ده‌ها دستور آماده برای خلاصه‌سازی، تولید محتوا، برنامه‌نویسی و تحلیل داده با قابلیت کپی فوری.
                  </p>
                </div>

                <div className="bg-[#0F172A]/60 border border-[#0F172A] p-6 rounded-2xl space-y-4 hover:border-[#6366F1]/50 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1]/20 border border-[#6366F1]/30 flex items-center justify-center text-[#F8FAFC]">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold">پلی‌گراند هوشمند AI</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    محیط آنلاین تعاملی برای آزمایش پرامپت‌ها و دریافت پاسخ‌های دقیق و ساختاریافته هوش مصنوعی در لحظه.
                  </p>
                </div>
              </div>
            </div>

            {/* Popular Courses Preview */}
            <div className="space-y-6 pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">دوره‌های برتر آکادمی</h2>
                  <p className="text-slate-300 text-sm">محبوب‌ترین دوره‌های آموزشی این هفته</p>
                </div>
                <button 
                  onClick={() => setCurrentTab("courses")}
                  className="text-[#6366F1] hover:text-[#6366F1] text-sm font-semibold flex items-center gap-1"
                >
                  <span>مشاهده همه دوره‌ها</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {courses.slice(0, 3).map(course => (
                  <div 
                    key={course.id}
                    onClick={() => { setSelectedCourse(course); setCurrentTab("course-detail"); }}
                    className="bg-[#0F172A] border border-[#0F172A] rounded-2xl overflow-hidden hover:border-[#6366F1]/50 transition-all cursor-pointer flex flex-col group"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={course.coverImage} 
                        alt={course.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-3 right-3 px-3 py-1 bg-[#0F172A]/80 backdrop-blur-md border border-slate-700 text-xs font-semibold rounded-full text-[#6366F1]">
                        {course.category}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{course.lessonsCount} درس تخصصی</span>
                          <span>•</span>
                          <span>سطح {course.level}</span>
                        </div>
                        <h3 className="text-base font-bold text-white group-hover:text-[#6366F1] transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-slate-300 text-xs line-clamp-2">
                          {course.description}
                        </p>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1.5 pt-3 border-t border-[#0F172A]">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">پیشرفت یادگیری</span>
                          <span className="font-bold text-[#6366F1]">{course.progress || 0}٪</span>
                        </div>
                        <div className="w-full h-2 bg-[#0F172A] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-[#6366F1] to-[#6366F1] rounded-full transition-all duration-500"
                            style={{ width: `${course.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ================= COURSES TAB ================= */}
        {currentTab === "courses" && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">دوره‌های آموزشی تخصصی</h1>
                <p className="text-slate-300 text-sm">آموزش گام‌به‌گام هوش مصنوعی، برنامه‌نویسی و ابزارهای ابری</p>
              </div>

              {/* Search input */}
              <div className="relative w-full md:w-80">
                <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder="جستجو در دوره‌ها…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl pr-10 pl-4 py-2 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${selectedCategory === cat ? "bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/30" : "bg-[#0F172A] border border-[#0F172A] text-slate-300 hover:text-white"}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Course Grid */}
            {filteredCourses.length === 0 ? (
              <div className="text-center py-20 bg-[#0F172A]/40 border border-[#0F172A] rounded-3xl space-y-4">
                <div className="w-16 h-16 bg-[#0F172A] rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                  <BookOpen className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold">دوره‌ای یافت نشد</h3>
                <p className="text-slate-300 text-sm">لطفاً کلیدواژه دیگری را جستجو کنید یا همه دسته‌ها را انتخاب نمایید.</p>
                <button 
                  onClick={() => { setSearchQuery(""); setSelectedCategory("همه"); }}
                  className="px-4 py-2 bg-[#6366F1] hover:bg-[#6366F1] text-white rounded-xl text-sm font-semibold transition-all"
                >
                  مشاهده همه دوره‌ها
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                  <div 
                    key={course.id}
                    onClick={() => { setSelectedCourse(course); setCurrentTab("course-detail"); }}
                    className="bg-[#0F172A] border border-[#0F172A] rounded-2xl overflow-hidden hover:border-[#6366F1]/50 transition-all cursor-pointer flex flex-col group"
                  >
                    <div className="relative h-52 overflow-hidden">
                      <img 
                        src={course.coverImage} 
                        alt={course.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-3 right-3 px-3 py-1 bg-[#0F172A]/80 backdrop-blur-md border border-slate-700 text-xs font-semibold rounded-full text-[#6366F1]">
                        {course.category}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{course.lessonsCount} درس</span>
                          <span>•</span>
                          <span>سطح {course.level}</span>
                        </div>
                        <h3 className="text-base font-bold text-white group-hover:text-[#6366F1] transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-slate-300 text-xs line-clamp-2">
                          {course.description}
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-3 border-t border-[#0F172A]">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">پیشرفت یادگیری</span>
                          <span className="font-bold text-[#6366F1]">{course.progress || 0}٪</span>
                        </div>
                        <div className="w-full h-2 bg-[#0F172A] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-[#6366F1] to-[#6366F1] rounded-full"
                            style={{ width: `${course.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= COURSE DETAIL TAB ================= */}
        {currentTab === "course-detail" && selectedCourse && (
          <div className="space-y-8">
            <button 
              onClick={() => setCurrentTab("courses")}
              className="flex items-center gap-2 text-slate-400 hover:text-white text-sm font-semibold transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت به فهرست دوره‌ها</span>
            </button>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Info */}
              <div className="lg:col-span-2 space-y-6">
                <div className="relative rounded-3xl overflow-hidden border border-[#0F172A] h-72">
                  <img src={selectedCourse.coverImage} alt={selectedCourse.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-6 right-6 left-6 space-y-2">
                    <span className="px-3 py-1 bg-[#6366F1] text-white rounded-full text-xs font-semibold">
                      {selectedCourse.category}
                    </span>
                    <h1 className="text-2xl lg:text-3xl font-extrabold text-white">{selectedCourse.title}</h1>
                  </div>
                </div>

                <div className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-bold">درباره این دوره</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{selectedCourse.description}</p>
                </div>

                {/* Lessons list */}
                <div className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-bold">سرفصل‌ها و درس‌های دوره</h3>
                  <div className="space-y-3">
                    {(INITIAL_LESSONS[selectedCourse.id] || [
                      { id: "def-1", courseId: selectedCourse.id, title: "مقدمه و آشنایی با مباحث", duration: "۲۰ دقیقه", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", checklistItems: ["درک مفاهیم پایه", "نصب ابزارهای لازم"] },
                      { id: "def-2", courseId: selectedCourse.id, title: "پیاده‌سازی عملی و پروژه", duration: "۳۰ دقیقه", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", checklistItems: ["ساخت پروژه نمونه", "تست و ارزیابی"] }
                    ]).map((lesson, idx) => (
                      <div 
                        key={lesson.id} 
                        onClick={() => setSelectedLesson(lesson)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${selectedLesson?.id === lesson.id ? "bg-[#6366F1]/10 border-[#6366F1]" : "bg-[#0F172A]/50 border-[#0F172A] hover:border-slate-700"}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#6366F1]/20 text-[#F8FAFC] flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </div>
                          <div>
                            <span className="block text-sm font-bold text-white">{lesson.title}</span>
                            <span className="text-xs text-slate-400">{lesson.duration}</span>
                          </div>
                        </div>
                        <Play className="w-4 h-4 text-[#6366F1]" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar Lesson Player & Checklist */}
              <div className="space-y-6">
                <div className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-6 space-y-6 sticky top-24">
                  <h3 className="text-lg font-bold">پخش درس انتخابی</h3>
                  {selectedLesson ? (
                    <div className="space-y-4">
                      <div className="rounded-xl overflow-hidden border border-slate-700 bg-black">
                        <video 
                          src={selectedLesson.videoUrl} 
                          controls 
                          preload="none" 
                          className="w-full h-48 object-cover"
                        />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-bold text-sm text-[#6366F1]">{selectedLesson.title}</h4>
                        <span className="text-xs text-slate-400">مدت زمان: {selectedLesson.duration}</span>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-[#0F172A]">
                        <span className="text-xs font-bold text-slate-300">چک‌لیست یادگیری این درس:</span>
                        <ul className="space-y-2">
                          {selectedLesson.checklistItems.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                              <CheckCircle2 className="w-4 h-4 text-[#6366F1] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-3">
                      <Play className="w-10 h-10 text-slate-600 mx-auto" />
                      <p className="text-xs text-slate-400">لطفاً از سرفصل‌های روبه‌رو یک درس را انتخاب کنید تا ویدیو و جزئیات نمایش داده شود.</p>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#0F172A]">
                    <button 
                      onClick={() => {
                        showToast("تبریک! این درس به عنوان تکمیل‌شده ثبت شد.");
                      }}
                      className="w-full py-3 bg-[#6366F1] hover:bg-[#6366F1] text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-[#6366F1]/30 flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>تکمیل و ثبت پیشرفت درس</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= PROMPTS TAB ================= */}
        {currentTab === "prompts" && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">کتابخانه پرامپت‌های تخصصی AI</h1>
                <p className="text-slate-300 text-sm">دستورات بهینه‌شده برای تولید محتوا، پژوهش، برنامه‌نویسی و کسب‌وکار</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {prompts.map(p => (
                <div key={p.id} className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-[#6366F1]/50 transition-all">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 bg-[#6366F1]/10 text-[#F8FAFC] border border-[#6366F1]/20 text-xs font-semibold rounded-full">
                        {p.category}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <ThumbsUp className="w-3.5 h-3.5 text-[#6366F1]" />
                        <span>{p.likes}</span>
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-white">{p.title}</h3>
                    <div className="bg-[#0F172A] p-3.5 rounded-xl border border-[#0F172A] text-xs text-slate-300 font-mono leading-relaxed max-h-32 overflow-y-auto">
                      {p.content}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#0F172A]">
                    <span className="text-xs text-slate-400">نویسنده: {p.author}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(p.content);
                        showToast("پرامپت با موفقیت در کلیپ‌بورد کپی شد.");
                      }}
                      className="px-3.5 py-2 bg-[#6366F1] hover:bg-[#6366F1] text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>کپی پرامپت</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= PLAYGROUND TAB ================= */}
        {currentTab === "playground" && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-[#6366F1]/20 border border-[#6366F1]/30 rounded-2xl flex items-center justify-center mx-auto text-[#F8FAFC]">
                <Zap className="w-6 h-6" />
              </div>
              <h1 className="text-3xl font-bold">پلی‌گراند هوشمند هوش مصنوعی</h1>
              <p className="text-slate-300 text-sm">درخواست یا سوال خود را بنویسید تا دستیار AI در لحظه به شما پاسخ دهد.</p>
            </div>

            <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl p-6 space-y-6 shadow-xl">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">متن درخواست یا پرامپت شما:</label>
                <textarea 
                  rows={4}
                  value={aiPromptInput}
                  onChange={(e) => setAiPromptInput(e.target.value)}
                  placeholder="مثال: ساختار یک پروپوزال استارتاپی در حوزه هوش مصنوعی را برای من بنویس..."
                  className="w-full bg-[#0F172A] border border-[#0F172A] rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-[#6366F1] resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={runAiPlayground}
                  disabled={aiLoading || !aiPromptInput.trim()}
                  className="px-6 py-3 bg-[#6366F1] hover:bg-[#6366F1] disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-lg shadow-[#6366F1]/30 flex items-center gap-2 transition-all"
                >
                  {aiLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>در حال پردازش هوش مصنوعی…</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>ارسال به هوش مصنوعی</span>
                    </>
                  )}
                </button>
              </div>

              {/* AI Response Box */}
              {(aiResponse || aiLoading) && (
                <div className="pt-6 border-t border-[#0F172A] space-y-3">
                  <span className="text-xs font-bold text-[#6366F1] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>پاسخ هوش مصنوعی Danix:</span>
                  </span>
                  <div className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-5 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {aiLoading ? (
                      <div className="flex items-center gap-3 text-slate-400 py-6">
                        <RefreshCw className="w-5 h-5 animate-spin text-[#6366F1]" />
                        <span>دستیار در حال تحلیل و تولید پاسخ است…</span>
                      </div>
                    ) : aiResponse}
                  </div>
                </div>
              )}
            </div>

            {/* History */}
            {aiHistory.length > 0 && (
              <div className="space-y-4 pt-6">
                <h3 className="text-lg font-bold">تاریخچه جستجوهای این جلسه</h3>
                <div className="space-y-3">
                  {aiHistory.map((item, idx) => (
                    <div key={idx} className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-4 space-y-2">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span className="font-semibold text-[#6366F1]">پرسش: {item.prompt}</span>
                        <span>{item.time}</span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{item.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= PRICING TAB ================= */}
        {currentTab === "pricing" && (
          <div className="space-y-12 max-w-5xl mx-auto">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <h1 className="text-3xl lg:text-4xl font-extrabold">تعرفه‌های اشتراک و پلن‌های آکادمی</h1>
              <p className="text-slate-300 text-sm">پلن متناسب با نیاز خود را انتخاب کنید و از دسترسی نامحدود بهره‌مند شوید.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {PRICING_PLANS.map(plan => (
                <div 
                  key={plan.id}
                  className={`bg-[#0F172A] border rounded-3xl p-8 flex flex-col justify-between space-y-6 relative ${plan.popular ? "border-[#6366F1] shadow-xl shadow-[#6366F1]/10" : "border-[#0F172A]"}`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 right-1/2 translate-x-1/2 px-4 py-1 bg-[#6366F1] text-white rounded-full text-xs font-bold shadow-md">
                      محبوب‌ترین انتخاب
                    </span>
                  )}

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{plan.description}</p>
                    </div>

                    <div className="flex items-baseline gap-1 pt-2">
                      <span className="text-3xl lg:text-4xl font-extrabold text-white">{(plan.price / 10).toLocaleString("fa-IR")}</span>
                      <span className="text-xs text-slate-400">تومان / {plan.period}</span>
                    </div>

                    <ul className="space-y-3 pt-4 border-t border-[#0F172A]">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="flex items-center gap-2.5 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-[#6366F1] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button 
                    onClick={() => handlePurchasePlan(plan)}
                    className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow-lg ${plan.popular ? "bg-[#6366F1] hover:bg-[#6366F1] text-white shadow-[#6366F1]/30" : "bg-[#0F172A] hover:bg-slate-700 text-slate-200"}`}
                  >
                    خرید اشتراک {plan.name}
                  </button>
                </div>
              ))}
            </div>

            {/* FAQ section */}
            <div className="space-y-6 pt-8 border-t border-[#0F172A]">
              <h2 className="text-2xl font-bold text-center">سؤالات متداول</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#0F172A] border border-[#0F172A] p-6 rounded-2xl space-y-2">
                  <h3 className="font-bold text-sm text-white">چگونه پس از خرید به دوره‌ها دسترسی پیدا می‌کنم؟</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">پس از ثبت درخواست خرید، درخواست شما توسط تیم مالی بررسی و تایید می‌شود و به صورت خودکار به دوره‌ها دسترسی خواهید داشت.</p>
                </div>
                <div className="bg-[#0F172A] border border-[#0F172A] p-6 rounded-2xl space-y-2">
                  <h3 className="font-bold text-sm text-white">آیا گواهی پایان دوره ارائه می‌شود؟</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">بله، در پلن‌های نقره‌ای و طلایی پس از تکمیل درس‌ها و آزمون‌ها، گواهی معتبر آکادمی صادر می‌شود.</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ================= PROFILE TAB ================= */}
        {currentTab === "profile" && (
          <div className="space-y-8 max-w-3xl mx-auto">
            <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl p-8 space-y-6 shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#6366F1]/20 border border-[#6366F1]/40 flex items-center justify-center text-[#F8FAFC] text-2xl font-bold">
                  {authMe?.user?.name ? authMe.user.name.charAt(0) : "ک"}
                </div>
                <div className="space-y-1">
                  <h1 className="text-2xl font-bold text-white">{authMe?.user?.name || "کاربر گرامی"}</h1>
                  <span className="text-xs text-slate-400 block">{authMe?.user?.email || "user@example.com"}</span>
                  <span className="inline-block px-3 py-1 bg-[#6366F1]/20 text-[#F8FAFC] border border-[#6366F1]/30 rounded-full text-[10px] font-semibold mt-1">
                    {authMe?.role === "owner" ? "مدیر کل سیستم" : "عضو آکادمی"}
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#0F172A]">
                <div className="bg-[#0F172A] p-4 rounded-2xl border border-[#0F172A] space-y-1">
                  <span className="text-xs text-slate-400">حوزه علایق یادگیری</span>
                  <span className="text-sm font-bold text-white block">{authMe?.user?.profile?.interest || "هوش مصنوعی و اتوماسیون"}</span>
                </div>
                <div className="bg-[#0F172A] p-4 rounded-2xl border border-[#0F172A] space-y-1">
                  <span className="text-xs text-slate-400">وضعیت حساب</span>
                  <span className="text-sm font-bold text-[#6366F1] block">فعال و تایید شده</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#0F172A] flex justify-between items-center">
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#6366F1]/10 hover:bg-[#6366F1]/20 text-[#F8FAFC] border border-[#6366F1]/30 rounded-xl text-xs font-semibold transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>خروج از حساب کاربری</span>
                </button>
              </div>
            </div>

            {/* My Purchases / Requests */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold">درخواست‌های خرید و اشتراک من</h3>
              {myPurchases.length === 0 ? (
                <div className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-8 text-center space-y-3">
                  <DollarSign className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400">هنوز سفارشی ثبت نکرده‌اید. برای دسترسی به دوره‌ها می‌توانید از صفحه تعرفه‌ها پلن خود را انتخاب کنید.</p>
                  <button 
                    onClick={() => setCurrentTab("pricing")}
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#6366F1] text-white rounded-xl text-xs font-semibold"
                  >
                    مشاهده تعرفه‌ها
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myPurchases.map(p => (
                    <div key={p.id} className="bg-[#0F172A] border border-[#0F172A] rounded-2xl p-5 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="font-bold text-sm text-white">{p.planName}</span>
                        <span className="block text-xs text-slate-400">تاریخ: {p.date} • مبلغ: {(p.price / 10).toLocaleString("fa-IR")} تومان</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${p.status === "approved" ? "bg-[#6366F1]/20 text-[#F8FAFC] border border-[#6366F1]/30" : p.status === "rejected" ? "bg-[#6366F1]/20 text-[#F8FAFC] border border-[#6366F1]/30" : "bg-[#6366F1]/20 text-[#F8FAFC] border border-[#6366F1]/30"}`}>
                        {p.status === "approved" ? "تایید شده" : p.status === "rejected" ? "رد شده" : "در انتظار تایید مدیر"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= ADMIN TAB (Owner Only) ================= */}
        {currentTab === "admin" && (
          <div className="space-y-8">
            {authMe?.role !== "owner" ? (
              <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto">
                <Shield className="w-16 h-16 text-[#6366F1] mx-auto" />
                <h2 className="text-2xl font-bold">دسترسی محدود به مدیر کل</h2>
                <p className="text-slate-300 text-sm">برای ورود به پنل مدیریت لازم است با حساب کاربری مدیریت (Owner) وارد شوید.</p>
                <button 
                  onClick={() => { setAuthMode("owner"); setShowAuthModal(true); }}
                  className="px-6 py-3 bg-[#6366F1] hover:bg-[#6366F1] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#6366F1]/30"
                >
                  ورود با حساب مدیر کل
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold">پنل مدیریت آکادمی Danix</h1>
                    <p className="text-slate-300 text-sm">مدیریت کاربران، بررسی درخواست‌های خرید اشتراک و محتوای آموزشی</p>
                  </div>
                  <button 
                    onClick={fetchAdminData}
                    className="flex items-center gap-2 px-4 py-2 bg-[#0F172A] hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>بروزرسانی داده‌ها</span>
                  </button>
                </div>

                {/* Dashboard Stats */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-[#0F172A] border border-[#0F172A] p-6 rounded-2xl space-y-2">
                    <span className="text-xs text-slate-400">کل کاربران ثبت‌نامی</span>
                    <span className="text-3xl font-extrabold text-white block">{adminUsers.length || 1}</span>
                  </div>
                  <div className="bg-[#0F172A] border border-[#0F172A] p-6 rounded-2xl space-y-2">
                    <span className="text-xs text-slate-400">درخواست‌های خرید اشتراک</span>
                    <span className="text-3xl font-extrabold text-[#6366F1] block">{adminPurchases.length}</span>
                  </div>
                  <div className="bg-[#0F172A] border border-[#0F172A] p-6 rounded-2xl space-y-2">
                    <span className="text-xs text-slate-400">دوره‌های فعال آکادمی</span>
                    <span className="text-3xl font-extrabold text-[#6366F1] block">{courses.length}</span>
                  </div>
                </div>

                {/* SVG Chart for analytics */}
                <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">نمودار رشد ثبت‌نام و درآمد ماهانه</h3>
                      <p className="text-xs text-slate-400">آمار مقایسه‌ای ماه‌های اخیر آکادمی</p>
                    </div>
                    <BarChart2 className="w-5 h-5 text-[#6366F1]" />
                  </div>

                  {/* Real SVG Chart with axes, labels and legend */}
                  <div className="w-full h-64 bg-[#0F172A] rounded-2xl p-4 border border-[#0F172A] flex flex-col justify-between">
                    <div className="flex justify-between text-[10px] text-slate-400 border-b border-[#0F172A] pb-2">
                      <span>محور عمودی: میزان درآمد (میلیون تومان) / تعداد کاربران</span>
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-[#6366F1] rounded-sm inline-block" /> درآمد</span>
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-[#6366F1] rounded-sm inline-block" /> کاربران</span>
                      </div>
                    </div>

                    <div className="relative h-40 flex items-end justify-between px-6 pt-4">
                      {/* Grid lines */}
                      <div className="absolute inset-x-0 top-0 border-t border-[#0F172A]/50" />
                      <div className="absolute inset-x-0 top-1/2 border-t border-[#0F172A]/50" />
                      <div className="absolute inset-x-0 bottom-0 border-t border-[#0F172A]" />

                      {[
                        { month: "فروردین", rev: 35, users: 40 },
                        { month: "اردیبهشت", rev: 55, users: 70 },
                        { month: "خرداد", rev: 80, users: 110 },
                        { month: "تیر", rev: 120, users: 150 },
                        { month: "مرداد", rev: 160, users: 210 },
                        { month: "شهریور", rev: 220, users: 310 },
                      ].map((bar, i) => (
                        <div key={i} className="flex flex-col items-center gap-2 z-10">
                          <div className="flex items-end gap-1 h-32">
                            <div 
                              className="w-4 bg-[#6366F1] rounded-t-md transition-all hover:bg-[#6366F1]"
                              style={{ height: `${bar.rev}%` }}
                              title={`درآمد: ${bar.rev} میلیون`}
                            />
                            <div 
                              className="w-4 bg-[#6366F1] rounded-t-md transition-all hover:bg-[#6366F1]"
                              style={{ height: `${bar.users / 2.5}%` }}
                              title={`کاربران: ${bar.users}`}
                            />
                          </div>
                          <span className="text-[11px] text-slate-400">{bar.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Users Management Table */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold">مدیریت کاربران آکادمی</h3>
                  <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#0F172A] text-slate-400 border-b border-[#0F172A]">
                          <tr>
                            <th className="p-4">نام کاربر</th>
                            <th className="p-4">ایمیل</th>
                            <th className="p-4">علاقه / سطح</th>
                            <th className="p-4">نقش</th>
                            <th className="p-4">وضعیت</th>
                            <th className="p-4">عملیات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#0F172A]">
                          {adminUsers.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-6 text-center text-slate-400">کاربری یافت نشد.</td>
                            </tr>
                          ) : (
                            adminUsers.map(u => (
                              <tr key={u.id} className="hover:bg-[#0F172A]/40">
                                <td className="p-4 font-bold text-white">{u.name || "بدون نام"}</td>
                                <td className="p-4 text-slate-300">{u.email}</td>
                                <td className="p-4 text-slate-300">{u.interest || "هوش مصنوعی"}</td>
                                <td className="p-4">
                                  <span className="px-2.5 py-1 bg-[#6366F1]/20 text-[#F8FAFC] rounded-full font-semibold">
                                    {u.role}
                                  </span>
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-1 rounded-full font-semibold ${u.status === "suspended" ? "bg-[#6366F1]/20 text-[#F8FAFC]" : "bg-[#6366F1]/20 text-[#F8FAFC]"}`}>
                                    {u.status === "suspended" ? "مسدود" : "فعال"}
                                  </span>
                                </td>
                                <td className="p-4">
                                  <button 
                                    onClick={async () => {
                                      const nextStatus = u.status === "suspended" ? "active" : "suspended";
                                      // @ts-ignore
                                      if (window.auth && window.auth.setUserStatus) {
                                        // @ts-ignore
                                        await window.auth.setUserStatus(u.id, nextStatus);
                                        fetchAdminData();
                                        showToast(`وضعیت کاربر به ${nextStatus} تغییر یافت.`);
                                      }
                                    }}
                                    className="px-3 py-1.5 bg-[#0F172A] hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold"
                                  >
                                    {u.status === "suspended" ? "فعالسازی" : "تعلیق حساب"}
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Purchases Review Table */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold">بررسی درخواست‌های خرید اشتراک</h3>
                  <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#0F172A] text-slate-400 border-b border-[#0F172A]">
                          <tr>
                            <th className="p-4">کاربر</th>
                            <th className="p-4">پلن درخواستی</th>
                            <th className="p-4">مبلغ (تومان)</th>
                            <th className="p-4">تاریخ</th>
                            <th className="p-4">وضعیت</th>
                            <th className="p-4">اقدام مدیر</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#0F172A]">
                          {adminPurchases.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-6 text-center text-slate-400">درخواست خرید جدیدی ثبت نشده است.</td>
                            </tr>
                          ) : (
                            adminPurchases.map(p => (
                              <tr key={p.id} className="hover:bg-[#0F172A]/40">
                                <td className="p-4">
                                  <span className="font-bold text-white block">{p.userName}</span>
                                  <span className="text-slate-400 text-[10px]">{p.userEmail}</span>
                                </td>
                                <td className="p-4 font-bold text-[#6366F1]">{p.planName}</td>
                                <td className="p-4 text-slate-200">{(p.price / 10).toLocaleString("fa-IR")}</td>
                                <td className="p-4 text-slate-400">{p.date}</td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-1 rounded-full font-semibold ${p.status === "approved" ? "bg-[#6366F1]/20 text-[#F8FAFC]" : p.status === "rejected" ? "bg-[#6366F1]/20 text-[#F8FAFC]" : "bg-[#6366F1]/20 text-[#F8FAFC]"}`}>
                                    {p.status === "approved" ? "تایید شده" : p.status === "rejected" ? "رد شده" : "در انتظار"}
                                  </span>
                                </td>
                                <td className="p-4 flex items-center gap-2">
                                  {p.status === "pending" && (
                                    <>
                                      <button 
                                        onClick={async () => {
                                          // @ts-ignore
                                          if (window.auth && window.auth.reviewPurchase) {
                                            // @ts-ignore
                                            await window.auth.reviewPurchase(p.id, "approved", "تایید توسط مدیریت کل");
                                            fetchAdminData();
                                            showToast("درخواست خرید با موفقیت تایید شد.");
                                          }
                                        }}
                                        className="px-3 py-1.5 bg-[#6366F1] hover:bg-[#6366F1] text-white rounded-lg font-semibold"
                                      >
                                        تایید
                                      </button>
                                      <button 
                                        onClick={async () => {
                                          // @ts-ignore
                                          if (window.auth && window.auth.reviewPurchase) {
                                            // @ts-ignore
                                            await window.auth.reviewPurchase(p.id, "rejected", "رد به دلیل عدم تکمیل وجه");
                                            fetchAdminData();
                                            showToast("درخواست خرید رد شد.");
                                          }
                                        }}
                                        className="px-3 py-1.5 bg-[#6366F1] hover:bg-[#6366F1] text-white rounded-lg font-semibold"
                                      >
                                        رد
                                      </button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

      </main>

      {/* AUTH MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl w-full max-w-md p-8 space-y-6 relative shadow-2xl animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-6 left-6 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 text-center">
              <div className="w-12 h-12 bg-[#6366F1]/20 border border-[#6366F1]/30 rounded-2xl flex items-center justify-center mx-auto text-[#F8FAFC] mb-2">
                <Cpu className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold">
                {authMode === "owner" ? "ورود مدیر کل آکادمی" : authMode === "login" ? "ورود به حساب کاربری" : "ثبت‌نام در آکادمی Danix"}
              </h2>
              <p className="text-slate-300 text-xs">برای دسترسی به دوره‌ها و امکانات پیشرفته وارد شوید.</p>
            </div>

            {/* Google Sign-in Button */}
            <div className="space-y-4">
              <button 
                onClick={handleGoogleLogin}
                disabled={authBusy}
                className="w-full bg-white hover:bg-slate-100 text-[#0F172A] font-semibold py-3 px-4 rounded-xl border border-[#6366F1] flex items-center justify-center gap-3 transition-all"
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#F8FAFC" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                  <path fill="#6366F1" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
                  <path fill="#6366F1" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
                  <path fill="#F8FAFC" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
                </svg>
                <span>ورود با گوگل</span>
              </button>

              <div className="flex items-center gap-4 text-xs text-slate-500">
                <div className="flex-1 border-t border-[#0F172A]" />
                <span>یا</span>
                <div className="flex-1 border-t border-[#0F172A]" />
              </div>
            </div>

            {authError && (
              <div className="p-3 bg-[#6366F1]/10 border border-[#6366F1]/30 text-[#F8FAFC] rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              {authMode === "register" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">نام و نام خانوادگی:</label>
                  <input 
                    type="text"
                    required
                    placeholder="مثال: علی رضایی"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">ایمیل:</label>
                <input 
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">رمز عبور:</label>
                <input 
                  type="password"
                  required={authMode !== "owner"}
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              {authMode === "register" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">حوزه علاقه مندی تخصصی:</label>
                  <select 
                    value={authInterest}
                    onChange={(e) => setAuthInterest(e.target.value)}
                    className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                  >
                    <option value="تولید محتوا و هوش مصنوعی">تولید محتوا و هوش مصنوعی</option>
                    <option value="برنامه‌نویسی و پایتون">برنامه‌نویسی و پایتون</option>
                    <option value="کسب‌وکار و اتوماسیون">کسب‌وکار و اتوماسیون</option>
                    <option value="پژوهش و دانشگاهی">پژوهش و دانشگاهی</option>
                  </select>
                </div>
              )}

              <button 
                type="submit"
                disabled={authBusy}
                className="w-full py-3.5 bg-[#6366F1] hover:bg-[#6366F1] text-white font-bold rounded-xl text-sm shadow-lg shadow-[#6366F1]/30 transition-all flex items-center justify-center gap-2"
              >
                {authBusy ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                <span>{authMode === "owner" ? "ورود به پنل مدیریت" : authMode === "login" ? "ورود به حساب" : "تکمیل ثبت‌نام"}</span>
              </button>
            </form>

            <div className="text-center pt-2 border-t border-[#0F172A] flex justify-between items-center text-xs">
              {authMode === "login" ? (
                <>
                  <span className="text-slate-400">حساب کاربری ندارید؟</span>
                  <button onClick={() => setAuthMode("register")} className="text-[#6366F1] hover:text-[#6366F1] font-bold">ثبت‌نام کنید</button>
                </>
              ) : (
                <>
                  <span className="text-slate-400">قبلاً ثبت‌نام کرده‌اید؟</span>
                  <button onClick={() => setAuthMode("login")} className="text-[#6366F1] hover:text-[#6366F1] font-bold">وارد شوید</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NEEDS PROFILE MODAL */}
      {needsProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-[#0F172A] rounded-3xl w-full max-w-md p-8 space-y-6 shadow-2xl">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">تکمیل مشخصات اولیه</h2>
              <p className="text-xs text-slate-300">لطفاً نام و علاقه تخصصی خود را برای شخصی‌سازی محیط آکادمی وارد کنید.</p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">نام و نام خانوادگی:</label>
                <input 
                  type="text"
                  required
                  placeholder="نام شما"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">حوزه علاقه تخصصی:</label>
                <select 
                  value={authInterest}
                  onChange={(e) => setAuthInterest(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#0F172A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                >
                  <option value="تولید محتوا و هوش مصنوعی">تولید محتوا و هوش مصنوعی</option>
                  <option value="برنامه‌نویسی و پایتون">برنامه‌نویسی و پایتون</option>
                  <option value="کسب‌وکار و اتوماسیون">کسب‌وکار و اتوماسیون</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-3.5 bg-[#6366F1] hover:bg-[#6366F1] text-white font-bold rounded-xl text-sm shadow-lg shadow-[#6366F1]/30"
              >
                ذخیره و ورود به آکادمی
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-[#0F172A] border-t border-[#0F172A] py-12 px-4 lg:px-8 mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#6366F1] flex items-center justify-center text-white font-bold text-sm">
                AI
              </div>
              <span className="text-lg font-bold text-white">Danix.ai</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              آکادمی تخصصی آموزش هوش مصنوعی، ابزارهای اتوماسیون ابری و مهندسی پرامپت برای توسعه فردی و کسب‌وکارها.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white tracking-wider">دسترسی سریع</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><button onClick={() => setCurrentTab("courses")} className="hover:text-white transition-colors">دوره‌های آموزشی</button></li>
              <li><button onClick={() => setCurrentTab("prompts")} className="hover:text-white transition-colors">کتابخانه پرامپت</button></li>
              <li><button onClick={() => setCurrentTab("playground")} className="hover:text-white transition-colors">پلی‌گراند هوش مصنوعی</button></li>
              <li><button onClick={() => setCurrentTab("pricing")} className="hover:text-white transition-colors">تعرفه‌ها و اشتراک</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white tracking-wider">حوزه‌های یادگیری</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><span>مقدمات هوش مصنوعی و LLM</span></li>
              <li><span>پایتون کاربردی و اتوماسیون</span></li>
              <li><span>مهندسی پرامپت پیشرفته</span></li>
              <li><span>تحقیقات علمی با AI</span></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white tracking-wider">پشتیبانی و ارتباط</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              تیم پشتیبانی آکادمی Danix همواره آماده پاسخگویی به سوالات شماست.
            </p>
            <button 
              onClick={() => showToast("پشتیبانی آنلاین: support@danix.ai")}
              className="px-4 py-2 bg-[#0F172A] border border-[#0F172A] hover:border-[#6366F1] rounded-xl text-xs font-semibold text-[#6366F1] transition-all flex items-center gap-2"
            >
              <HelpCircle className="w-4 h-4" />
              <span>ارتباط با پشتیبانی</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-[#0F172A] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <span>© ۱۴۰۳ Danix.ai — تمام حقوق محفوظ است.</span>
          <div className="flex gap-4">
            <span>حریم خصوصی</span>
            <span>قوانین استفاده</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
