"use client";

import { activities as initialActivities, news as initialNews, galleryImages as initialGallery } from "@/lib/data";
import { supabase } from "@/lib/supabaseClient";
import { 
  Plus, Edit, Trash2, Users, Check, X, 
  LayoutDashboard, Settings, Bell, Image as ImageIcon, 
  TrendingUp, Calendar, ArrowUpRight, Search, LogOut, Save,
  ArrowLeft, Star, Trophy, BookOpen, Zap, Shield, Monitor,
  Sun, Moon, Hash, User, Lock, Menu
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function UnifiedPage() {
  const [isAdminView, setIsAdminView] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // --- DATA STATES ---
  const [activities, setActivities] = useState(initialActivities);
  const [gallery, setGallery] = useState(initialGallery);
  const [leaderboard, setLeaderboard] = useState<{name: string, points: number, grade: string}[]>([]);
  const [settings, setSettings] = useState({
    schoolName: "مدرسة التميز الثانوية",
    schoolYear: "2024 - 2025",
    contactEmail: "info@school.edu",
    registrationOpen: true,
    allowGuestBrowsing: true
  });
  const [registrations, setRegistrations] = useState([
    { id: 1, student: "سارة خالد", activity: "نادي الروبوت", date: "2024-05-01", status: "pending", grade: "ثاني ثانوي", attendanceConfirmed: false },
    { id: 2, student: "محمد فهد", activity: "دوري كرة القدم", date: "2024-05-02", status: "approved", grade: "ثالث ثانوي", attendanceConfirmed: false },
    { id: 3, student: "نورة علي", activity: "مسابقة الشعر", date: "2024-05-02", status: "pending", grade: "أول ثانوي", attendanceConfirmed: false },
  ]);

  // --- MODAL STATES ---
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isGalleryModalOpen, setGalleryModalOpen] = useState(false);
  const [isRegisterModalOpen, setRegisterModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [editingActivity, setEditingActivity] = useState<any>(null);

  const [studentInfo, setStudentInfo] = useState({ name: "", section: "" });

  const [newActivity, setNewActivity] = useState({
    title: "",
    category: "رياضي",
    date: "",
    seats: 20,
    description: "",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070"
  });

  const [newGalleryImage, setNewGalleryImage] = useState({
    title: "",
    url: "",
    category: "فعالية"
  });

  // --- DARK MODE LOGIC ---
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // --- PERSISTENCE & DATA FETCHING ---
  useEffect(() => {
    fetchData();
    if (localStorage.getItem('is_admin_logged') === 'true') {
      setIsLoggedIn(true);
    }
  }, []);

  const fetchData = async () => {
    try {
      // Fetch Activities
      const { data: acts, error: actsErr } = await supabase.from('activities').select('*').order('created_at', { ascending: false });
      if (acts && !actsErr) setActivities(acts.length > 0 ? acts : initialActivities);

      // Fetch Registrations
      const { data: regs, error: regsErr } = await supabase.from('registrations').select('*').order('created_at', { ascending: false });
      if (regs && !regsErr) setRegistrations(regs.map(r => ({
        id: r.id,
        student: r.student_name,
        activity: r.activity_title,
        date: r.created_at.split('T')[0],
        status: r.status,
        grade: r.class_number,
        attendanceConfirmed: r.attendance_confirmed
      })));

      // Fetch Gallery
      const { data: gall, error: gallErr } = await supabase.from('gallery').select('*').order('created_at', { ascending: false });
      if (gall && !gallErr) setGallery(gall.length > 0 ? gall : initialGallery);

      // Fetch Leaderboard
      const { data: lead, error: leadErr } = await supabase.from('leaderboard').select('*').order('points', { ascending: false });
      if (lead && !leadErr) setLeaderboard(lead.map(l => ({
        name: l.student_name,
        points: l.points,
        grade: l.grade
      })));

      // Fetch Settings
      const { data: sett, error: settErr } = await supabase.from('settings').select('*').single();
      if (sett && !settErr) setSettings({
        schoolName: sett.school_name,
        schoolYear: "2024 - 2025",
        contactEmail: sett.contact_email,
        registrationOpen: true,
        allowGuestBrowsing: true
      });

    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // --- HANDLERS ---
  const handleApprove = async (id: any) => {
    const { error } = await supabase.from('registrations').update({ status: 'approved' }).eq('id', id);
    if (!error) {
      setRegistrations(prev => prev.map(reg => reg.id === id ? { ...reg, status: 'approved' } : reg));
    }
  };

  const handleConfirmAttendance = async (id: any, studentName: string, grade: string) => {
    // 1. Update Leaderboard
    const { data: existing } = await supabase.from('leaderboard').select('*').eq('student_name', studentName).single();
    
    if (existing) {
      await supabase.from('leaderboard').update({ points: existing.points + 10 }).eq('student_name', studentName);
    } else {
      await supabase.from('leaderboard').insert([{ student_name: studentName, points: 10, grade: grade }]);
    }

    // 2. Update Registration
    const { error } = await supabase.from('registrations').update({ attendance_confirmed: true }).eq('id', id);
    
    if (!error) {
      fetchData(); // Refresh all data
      alert(`تم إضافة 10 نقاط للطالب ${studentName}`);
    }
  };

  const handleReject = async (id: any) => {
    const { error } = await supabase.from('registrations').delete().eq('id', id);
    if (!error) {
      setRegistrations(prev => prev.filter(reg => reg.id !== id));
    }
  };

  const handleDeleteActivity = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا النشاط؟")) {
      const { error } = await supabase.from('activities').delete().eq('id', id);
      if (!error) setActivities(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذه الصورة؟")) {
      const { error } = await supabase.from('gallery').delete().eq('id', id);
      if (!error) setGallery(prev => prev.filter(img => img.id !== id));
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.from('gallery').insert([newGalleryImage]).select();
    if (!error && data) {
      setGallery(prev => [data[0], ...prev]);
      setGalleryModalOpen(false);
      setNewGalleryImage({ title: "", url: "", category: "فعالية" });
    }
  };

  const handleUpdateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('activities').update({
      title: editingActivity.title,
      category: editingActivity.category,
      description: editingActivity.description || editingActivity.details,
      image: editingActivity.image
    }).eq('id', editingActivity.id);

    if (!error) {
      setActivities(prev => prev.map(a => a.id === editingActivity.id ? editingActivity : a));
      setEditModalOpen(false);
      setEditingActivity(null);
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.from('activities').insert([{
      title: newActivity.title,
      category: newActivity.category,
      seats: newActivity.seats,
      description: newActivity.description,
      image: newActivity.image
    }]).select();

    if (!error && data) {
      setActivities(prev => [data[0], ...prev]);
      setAddModalOpen(false);
      setNewActivity({ title: "", category: "رياضي", date: "", seats: 20, description: "", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070" });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // فحص إذا كان الـ ID عبارة عن UUID صحيح (لتجنب أخطاء الأنشطة الافتراضية القديمة)
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(selectedActivity.id);
    
    const registrationData: any = {
      student_name: studentInfo.name,
      class_number: `شعبة ${studentInfo.section}`,
      activity_title: selectedActivity.title,
      status: "pending"
    };

    // أضف الـ ID فقط إذا كان صحيحاً
    if (isUUID) {
      registrationData.activity_id = selectedActivity.id;
    }

    const { data, error } = await supabase.from('registrations').insert([registrationData]).select();

    if (!error && data) {
      const newReg = {
        id: data[0].id,
        student: studentInfo.name,
        activity: selectedActivity.title,
        date: new Date().toISOString().split('T')[0],
        status: "pending",
        grade: `شعبة ${studentInfo.section}`,
        attendanceConfirmed: false
      };
      setRegistrations(prev => [newReg, ...prev]);
      setRegisterModalOpen(false);
      setStudentInfo({ name: "", section: "" });
      alert("تم إرسال طلبك بنجاح!");
    } else {
      console.error("Supabase Error:", error);
      alert("حدث خطأ أثناء التسجيل. يرجى التأكد من إضافة النشاط من لوحة التحكم أولاً.");
    }
  };

  const handleUpdateSettings = async () => {
    const { error } = await supabase.from('settings').upsert({
      id: 1,
      school_name: settings.schoolName,
      contact_email: settings.contactEmail
    });
    if (!error) alert("تم حفظ الإعدادات بنجاح!");
  };

  const handleEditClick = (activity: any) => {
    setEditingActivity(activity);
    setEditModalOpen(true);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginData.username === "admin" && loginData.password === "123") {
      setIsLoggedIn(true);
      setLoginError("");
      localStorage.setItem('is_admin_logged', 'true');
    } else {
      setLoginError("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('is_admin_logged');
    setIsAdminView(false);
  };

  const stats = [
    { title: "إجمالي الطلاب", value: "1,240", icon: <Users />, color: "bg-indigo-500" },
    { title: "الأنشطة النشطة", value: activities.length.toString(), icon: <Calendar />, color: "bg-cyan-500" },
    { title: "طلبات معلقة", value: registrations.filter(r => r.status === 'pending').length.toString(), icon: <Bell />, color: "bg-rose-500" },
    { title: "الصور في المعرض", value: gallery?.length.toString() || "0", icon: <ImageIcon />, color: "bg-purple-500" },
  ];

  const menuItems = [
    { id: "overview", label: "نظرة عامة", icon: <LayoutDashboard size={20} /> },
    { id: "activities", label: "إدارة الأنشطة", icon: <Calendar size={20} /> },
    { id: "registrations", label: "طلبات التسجيل", icon: <Users size={20} /> },
    { id: "leaderboard", label: "لوحة الشرف", icon: <Trophy size={20} /> },
    { id: "gallery", label: "معرض الصور", icon: <ImageIcon size={20} /> },
    { id: "settings", label: "الإعدادات", icon: <Settings size={20} /> },
  ];

  const features = [
    { title: "أنشطة رياضية", desc: "دوريات كرة قدم، سلة، وألعاب قوى", icon: <Trophy className="text-white" />, color: "from-orange-400 to-rose-500" },
    { title: "أنشطة ثقافية", desc: "مسابقات أدبية، شعر، ومسرح", icon: <BookOpen className="text-white" />, color: "from-blue-400 to-indigo-600" },
    { title: "أنشطة علمية", desc: "ابتكار، روبوت، وتجارب علمية", icon: <Zap className="text-white" />, color: "from-yellow-400 to-orange-500" },
    { title: "أنشطة تطوعية", desc: "خدمة المجتمع والبيئة", icon: <Users className="text-white" />, color: "from-green-400 to-emerald-600" },
  ];

  return (
    <div className={`min-h-screen font-cairo transition-colors duration-500 ${isDarkMode ? 'dark bg-slate-950' : 'bg-slate-50'}`}>
      
      {isAdminView ? (
        // --- ADMIN VIEW ---
        !isLoggedIn ? (
          <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
             {/* Simple Header for Login Page */}
            <div className="fixed top-0 left-0 right-0 h-20 px-8 flex items-center justify-between z-[100]">
                <h1 className="text-xl font-bold dark:text-white">{settings.schoolName}</h1>
                <button 
                    onClick={toggleDarkMode}
                    className="p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl shadow-lg hover:scale-110 transition-all border border-slate-200 dark:border-slate-700"
                >
                    {isDarkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-indigo-600" />}
                </button>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-md text-center"
            >
              <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl text-white"><Shield size={40} /></div>
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">دخول المشرفين</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-10 font-bold">يرجى إدخال بيانات الاعتماد للمتابعة</p>
              
              <form onSubmit={handleAdminLogin} className="space-y-6 text-right">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 mr-2"><User size={16} className="text-indigo-500" /> اسم المستخدم</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full p-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500"
                    value={loginData.username}
                    onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 mr-2"><Lock size={16} className="text-indigo-500" /> كلمة المرور</label>
                  <input 
                    required 
                    type="password" 
                    className="w-full p-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  />
                </div>
                {loginError && <p className="text-rose-500 text-sm font-bold text-center">{loginError}</p>}
                <button type="submit" className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-indigo-500/30 transition-all">دخول</button>
                <button type="button" onClick={() => setIsAdminView(false)} className="w-full py-2 text-slate-400 font-bold hover:text-slate-600 transition-all text-sm">العودة للرئيسية</button>
              </form>
            </motion.div>
          </div>
        ) : (
          <div className="flex min-h-screen">
            <aside className={`bg-slate-900 dark:bg-black text-white transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-72' : 'w-20'}`}>
              <div className="p-6 flex items-center justify-between">
                {isSidebarOpen && <h2 className="text-xl font-bold bg-gradient-to-l from-indigo-400 to-cyan-400 bg-clip-text text-transparent">بوابة المشرف</h2>}
                <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-800 rounded-lg"><LayoutDashboard size={20} /></button>
              </div>
              <nav className="flex-1 mt-4 px-3 space-y-1">
                {menuItems.map((item) => (
                  <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                    {item.icon} {isSidebarOpen && <span className="font-medium">{item.label}</span>}
                  </button>
                ))}
              </nav>
              <div className="p-4 border-t border-slate-700">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl">
                  <LogOut size={20} /> {isSidebarOpen && <span className="font-medium">تسجيل الخروج</span>}
                </button>
              </div>
            </aside>

          <main className="flex-1 flex flex-col overflow-hidden">
            <header className="bg-transparent h-20 flex items-center justify-between px-8 sticky top-0 z-50 transition-all duration-300">
              <div className="flex items-center gap-6">
                <div className="h-10 w-1 bg-gradient-to-b from-indigo-500 to-cyan-500 rounded-full hidden lg:block"></div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {menuItems.find(item => item.id === activeTab)?.label || "لوحة التحكم"}
                </h2>
                <div className="relative hidden md:block group ml-4">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    placeholder="ابحث عن بيانات..." 
                    className="w-64 pr-12 pl-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 rounded-xl focus:ring-4 focus:ring-indigo-500/5 text-sm text-slate-900 dark:text-white transition-all outline-none" 
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 p-1.5 bg-slate-100/50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/30 dark:border-slate-700/30">
                  <button 
                      onClick={toggleDarkMode}
                      className="p-2.5 bg-white/80 dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl hover:scale-105 transition-all shadow-sm"
                  >
                      {isDarkMode ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-indigo-600" />}
                  </button>

                  <div className="relative">
                    <button className="p-2.5 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all relative">
                      <Bell size={20} />
                      <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-slate-700">
                  <div className="text-right hidden sm:block leading-tight">
                    <p className="text-sm font-black text-slate-900 dark:text-white">أحمد محمد</p>
                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter">مشرف النشاط</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20 group cursor-pointer overflow-hidden">
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    أ
                  </div>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30 dark:bg-slate-950/30">
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && (
                  <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                      {stats.map((stat, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 group hover:shadow-xl transition-all">
                          <div className={`p-3 w-fit rounded-2xl ${stat.color} text-white mb-4 shadow-lg`}>{stat.icon}</div>
                          <h3 className="text-slate-500 dark:text-slate-400 text-sm mb-1">{stat.title}</h3>
                          <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-slate-900 dark:text-white mb-6 text-xl">أحدث طلبات التسجيل</h3>
                      <div className="space-y-4">
                        {registrations.slice(0, 4).map(reg => (
                          <div key={reg.id} className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">{reg.student.charAt(0)}</div>
                              <div><p className="font-bold text-slate-900 dark:text-white">{reg.student}</p><p className="text-xs text-slate-500">{reg.activity}</p></div>
                            </div>
                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${reg.status === 'approved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/20' : 'bg-orange-100 text-orange-600 dark:bg-orange-900/20'}`}>{reg.status === 'approved' ? 'مقبول' : 'معلق'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'activities' && (
                  <motion.div key="activities" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">إدارة الأنشطة ({activities.length})</h2>
                      <button onClick={() => setAddModalOpen(true)} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 transition-all"><Plus size={20} /> إضافة نشاط</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {activities.map(activity => (
                        <div key={activity.id} className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between group">
                          <div className="flex items-center gap-4">
                            <img src={activity.image} className="w-16 h-16 rounded-2xl object-cover shadow-md" />
                            <div><h4 className="font-bold text-slate-900 dark:text-white">{activity.title}</h4><span className="text-xs font-bold text-indigo-500">{activity.category}</span></div>
                          </div>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => handleEditClick(activity)} className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"><Edit size={18} /></button>
                            <button onClick={() => handleDeleteActivity(activity.id)} className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-600 hover:text-white transition-all"><Trash2 size={18} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'registrations' && (
                  <motion.div key="registrations" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">طلبات التسجيل ({registrations.filter(r => r.status === 'pending').length})</h2>
                    <div className="grid grid-cols-1 gap-4">
                      {registrations.map(reg => (
                        <div key={reg.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:scale-[1.01] transition-all">
                          <div className="flex items-center gap-6">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl">{reg.student.charAt(0)}</div>
                            <div><h4 className="font-bold text-slate-900 dark:text-white text-lg">{reg.student}</h4><p className="text-sm text-slate-500 font-bold">النشاط: <span className="text-indigo-600 dark:text-indigo-400">{reg.activity}</span> | {reg.grade}</p></div>
                          </div>
                          <div className="flex items-center gap-3">
                            {reg.status === 'pending' ? (
                              <><button onClick={() => handleApprove(reg.id)} className="bg-emerald-500 hover:bg-emerald-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-all"><Check size={22} /></button><button onClick={() => handleReject(reg.id)} className="bg-rose-500 hover:bg-rose-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-500/20 transition-all"><X size={22} /></button></>
                            ) : (
                              <div className="flex items-center gap-2">
                                {reg.attendanceConfirmed ? (
                                  <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-xl text-xs font-black border border-emerald-100 dark:border-emerald-800">
                                    <Check size={14} />
                                    تم منح النقاط
                                  </div>
                                ) : (
                                  <button 
                                    onClick={() => handleConfirmAttendance(reg.id, reg.student, reg.grade)}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                                    title="تأكيد الحضور ومنح نقاط"
                                  >
                                    <Trophy size={14} />
                                    تأكيد الحضور
                                  </button>
                                )}
                                <button onClick={() => handleReject(reg.id)} className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 p-3 rounded-xl transition-all"><Trash2 size={20} /></button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'gallery' && (
                  <motion.div key="gallery" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="flex justify-between items-center"><h2 className="text-2xl font-bold text-slate-900 dark:text-white">معرض الصور ({gallery?.length || 0})</h2><button onClick={() => setGalleryModalOpen(true)} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg"><Plus size={20} /> إضافة صورة</button></div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {gallery.map(img => (
                        <div key={img.id} className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 group relative aspect-square"><img src={img.url} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" /><div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-end p-4"><p className="text-white font-bold truncate">{img.title}</p></div><button onClick={() => handleDeleteGallery(img.id)} className="absolute top-4 left-4 p-2 bg-rose-500 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-lg"><Trash2 size={16} /></button></div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'leaderboard' && (
                  <motion.div key="leaderboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">إدارة لوحة الشرف</h2>
                      <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-xl font-bold text-sm">
                        إجمالي الطلاب المكرمين: {leaderboard.length}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
                      <table className="w-full text-right">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                          <tr>
                            <th className="px-8 py-5 font-black text-slate-900 dark:text-white">الطالب</th>
                            <th className="px-8 py-5 font-black text-slate-900 dark:text-white text-center">النقاط</th>
                            <th className="px-8 py-5 font-black text-slate-900 dark:text-white text-center">العمليات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                          {leaderboard.sort((a,b) => b.points - a.points).map((student, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">{i+1}</div>
                                  <div>
                                    <p className="font-bold text-slate-900 dark:text-white">{student.name}</p>
                                    <p className="text-xs text-slate-500 font-bold">{student.grade}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-5 text-center">
                                <span className="inline-block px-4 py-1.5 bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full font-black">
                                  {student.points} نقطة
                                </span>
                              </td>
                              <td className="px-8 py-5 text-center">
                                <button 
                                  onClick={() => {
                                    if(confirm("هل تريد تصفير نقاط هذا الطالب؟")) {
                                      setLeaderboard(prev => prev.filter(s => s.name !== student.name));
                                    }
                                  }}
                                  className="text-rose-500 hover:text-rose-600 font-bold text-sm"
                                >
                                  حذف من اللوحة
                                </button>
                              </td>
                            </tr>
                          ))}
                          {leaderboard.length === 0 && (
                            <tr>
                              <td colSpan={3} className="px-8 py-20 text-center text-slate-400 font-bold italic">لا يوجد طلاب في لوحة الشرف حالياً</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'settings' && (
                  <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl space-y-8">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">إعدادات المنصة</h2>
                    <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3"><label className="text-sm font-bold text-slate-900 dark:text-white">اسم المدرسة</label><input type="text" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500" value={settings.schoolName} onChange={(e) => setSettings({...settings, schoolName: e.target.value})} /></div>
                        <div className="space-y-3"><label className="text-sm font-bold text-slate-900 dark:text-white">بريد التواصل</label><input type="email" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500" value={settings.contactEmail} onChange={(e) => setSettings({...settings, contactEmail: e.target.value})} /></div>
                      </div>
                      <button onClick={handleUpdateSettings} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-indigo-500/30 transition-all"><Save size={20} /> حفظ الإعدادات</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </main>
        </div>
      )
    ) : (
      // --- STUDENT VIEW ---
        <div className="flex flex-col">
          {/* Student Navbar */}
          <nav className="fixed top-0 left-0 right-0 h-20 bg-transparent z-[200] px-8 flex items-center justify-between">
            <div className="flex items-center gap-8">
                <h1 className="text-2xl font-black bg-gradient-to-l from-indigo-600 to-cyan-500 bg-clip-text text-transparent">{settings.schoolName}</h1>
                <div className="hidden md:flex items-center gap-6">
                    <a href="#activities" className="text-slate-600 dark:text-slate-400 font-bold hover:text-indigo-600 dark:hover:text-indigo-400 transition-all">الأنشطة</a>
                    <a href="#news" className="text-slate-600 dark:text-slate-400 font-bold hover:text-indigo-600 dark:hover:text-indigo-400 transition-all">الأخبار</a>
                    <a href="#gallery" className="text-slate-600 dark:text-slate-400 font-bold hover:text-indigo-600 dark:hover:text-indigo-400 transition-all">المعرض</a>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <button 
                    onClick={toggleDarkMode}
                    className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl hover:scale-110 transition-all border border-slate-200 dark:border-slate-700 shadow-sm"
                >
                    {isDarkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-indigo-600" />}
                </button>
                <button className="md:hidden p-2 text-slate-600 dark:text-slate-400">
                    <Menu size={24} />
                </button>
            </div>
          </nav>

          {/* Hero Section */}
          <section className="relative h-[850px] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-950">
               <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
            </div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center mt-20">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
                <span className="inline-block px-6 py-2 bg-indigo-500/20 backdrop-blur-md border border-indigo-400/30 text-indigo-300 rounded-full text-sm font-bold mb-8 tracking-widest uppercase">مرحباً بكم في منصة النشاط</span>
                <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight text-white">{settings.schoolName} <br /><span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent px-2">أطلق إبداعك</span></h1>
                <p className="text-xl md:text-2xl mb-12 text-slate-300 max-w-3xl mx-auto font-medium leading-relaxed">اكتشف مواهبك، شارك في الأنشطة المدرسية المتميزة، وابنِ مستقبلك مع برامجنا المتنوعة.</p>
                <div className="flex flex-wrap justify-center gap-6">
                  <a href="#activities" className="bg-gradient-to-l from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-12 py-5 rounded-[2rem] font-bold text-xl transition-all shadow-2xl shadow-indigo-500/40 flex items-center gap-3 transform hover:-translate-y-1">ابدأ الرحلة الآن <ArrowLeft size={24} /></a>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-32 bg-white dark:bg-slate-950 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-24">
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">ماذا نقدم لطلابنا؟</h2>
                <div className="w-24 h-2 bg-indigo-600 mx-auto rounded-full"></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {features.map((f, i) => (
                  <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className={`bg-gradient-to-br ${f.color} p-12 rounded-[3rem] text-center shadow-2xl hover:shadow-indigo-500/20 hover:-translate-y-3 transition-all duration-500 group`}>
                    <div className="w-24 h-24 rounded-[2rem] bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-8 group-hover:rotate-12 transition-transform duration-500">{f.icon}</div>
                    <h3 className="text-2xl font-bold text-white mb-4">{f.title}</h3>
                    <p className="text-white/90 font-bold leading-relaxed">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Activities Section */}
          <section id="activities" className="py-32 bg-slate-50 dark:bg-slate-900/50 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-20">
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">الأنشطة المتاحة حالياً</h2>
                <div className="w-24 h-2 bg-cyan-500 mx-auto rounded-full"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {activities.map((activity, index) => (
                  <motion.div key={activity.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-white dark:bg-slate-900 rounded-[3rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all group flex flex-col">
                    <div className="relative h-64 overflow-hidden">
                      <img src={activity.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                      <div className="absolute top-6 right-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-5 py-2 rounded-2xl text-sm font-black text-indigo-600 dark:text-indigo-400 shadow-xl uppercase tracking-wider">{activity.category}</div>
                    </div>
                    <div className="p-10 flex-1 flex flex-col">
                      <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-5 group-hover:text-indigo-600 transition-colors">{activity.title}</h3>
                      <p className="text-slate-600 dark:text-slate-400 text-lg mb-10 line-clamp-3 leading-relaxed font-bold">{activity.description}</p>
                      <div className="mt-auto space-y-6">
                        <div className="flex items-center justify-between text-sm text-slate-700 dark:text-slate-300 font-black bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700">
                          <div className="flex items-center gap-3"><Calendar size={20} className="text-indigo-500" /><span>{activity.date}</span></div>
                          <div className="flex items-center gap-3"><Users size={20} className="text-indigo-500" /><span>{activity.seats} مقعد</span></div>
                        </div>
                        <button 
                          onClick={() => { setSelectedActivity(activity); setRegisterModalOpen(true); }}
                          className="w-full bg-gradient-to-l from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white py-5 rounded-[2rem] font-black text-xl transition-all shadow-xl shadow-indigo-500/20"
                        >
                          سجل في النشاط
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* News Section */}
          <section id="news" className="py-32 bg-white dark:bg-slate-950 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-24">
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">آخر الأخبار والفعاليات</h2>
                <div className="w-24 h-2 bg-rose-500 mx-auto rounded-full"></div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {initialNews.map((item, i) => (
                  <motion.div key={i} className="flex flex-col md:flex-row gap-8 p-8 bg-slate-50 dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl transition-all group">
                    <div className="w-full md:w-48 h-48 shrink-0 rounded-[2rem] overflow-hidden shadow-lg"><img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-1000" /></div>
                    <div className="flex flex-col justify-center">
                      <span className="text-xs font-black text-rose-500 mb-3 tracking-widest">{item.date}</span>
                      <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{item.title}</h4>
                      <p className="text-slate-600 dark:text-slate-400 text-lg font-bold line-clamp-2 leading-relaxed">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Gallery Section */}
          <section id="gallery" className="py-32 bg-slate-50 dark:bg-slate-900/50 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">معرض اللحظات المميزة</h2>
              <div className="w-24 h-2 bg-indigo-600 mx-auto rounded-full mb-24"></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {gallery.map((img) => (
                  <motion.div key={img.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="relative aspect-square rounded-[2.5rem] overflow-hidden group shadow-2xl">
                    <img src={img.url} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-1000" />
                    <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end justify-center p-8 backdrop-blur-[2px]"><p className="text-white font-black text-xl translate-y-4 group-hover:translate-y-0 transition-all duration-500">{img.title}</p></div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Honor Roll Section */}
          <section className="py-32 bg-white dark:bg-slate-950 transition-colors overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-24 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full"></div>
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">لوحة الشرف</h2>
                <p className="text-slate-500 dark:text-slate-400 font-bold text-lg mb-8">نجوم تألقوا في أنشطتنا المدرسية</p>
                <div className="w-24 h-2 bg-gradient-to-l from-indigo-600 to-cyan-400 mx-auto rounded-full"></div>
              </div>

              {leaderboard.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-end">
                  {/* Top 3 Podium */}
                  <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {leaderboard.sort((a,b) => b.points - a.points).slice(0, 3).map((student, i) => {
                      const positions = [
                        { color: "from-amber-300 to-yellow-600", size: "scale-110 z-10", medal: "🥇", pos: "الأول" },
                        { color: "from-slate-300 to-slate-500", size: "scale-100", medal: "🥈", pos: "الثاني" },
                        { color: "from-orange-300 to-orange-700", size: "scale-95", medal: "🥉", pos: "الثالث" }
                      ];
                      const style = positions[i === 0 ? 0 : i === 1 ? 1 : 2];
                      return (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          className={`relative bg-gradient-to-br ${style.color} p-1 rounded-[3rem] shadow-2xl ${style.size}`}
                        >
                          <div className="bg-white dark:bg-slate-900 rounded-[2.8rem] p-10 text-center h-full">
                            <span className="text-5xl mb-6 block">{style.medal}</span>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{student.name}</h3>
                            <p className="text-indigo-600 dark:text-indigo-400 font-black mb-4">{student.grade}</p>
                            <div className="inline-block px-6 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl font-black text-slate-900 dark:text-white">
                              {student.points} نقطة
                            </div>
                            <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">{style.pos}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Rest of Leaderboard */}
                  {leaderboard.length > 3 && (
                    <div className="lg:col-span-3 bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] p-8 border border-slate-100 dark:border-slate-800">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {leaderboard.sort((a,b) => b.points - a.points).slice(3, 7).map((student, i) => (
                          <div key={i} className="flex items-center justify-between p-6 bg-white dark:bg-slate-900 rounded-3xl shadow-sm">
                            <div className="flex items-center gap-4">
                              <span className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-500">{i + 4}</span>
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">{student.name}</p>
                                <p className="text-xs text-slate-500 font-bold">{student.grade}</p>
                              </div>
                            </div>
                            <span className="font-black text-indigo-600 dark:text-indigo-400">{student.points} نقطة</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <Trophy size={64} className="mx-auto text-slate-300 mb-6" />
                  <p className="text-slate-400 font-bold text-xl italic">لوحة الشرف بانتظار أبطالها الأوائل...</p>
                </div>
              )}
            </div>
          </section>

          {/* Footer */}
          <footer className="py-12 bg-slate-900 text-white text-center border-t border-white/10">
            <div className="max-w-7xl mx-auto px-4">
                <h2 className="text-2xl font-black mb-4">{settings.schoolName}</h2>
                <p className="text-slate-400 font-bold mb-8">جميع الحقوق محفوظة © {new Date().getFullYear()}</p>
                <div className="flex justify-center gap-6">
                    <button onClick={() => setIsAdminView(true)} className="text-sm text-slate-500 hover:text-white transition-all">لوحة تحكم الإدارة</button>
                </div>
            </div>
          </footer>
        </div>
      )}

      {/* --- MODALS --- */}
      <AnimatePresence>
        {/* Student Register Modal */}
        {isRegisterModalOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setRegisterModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden p-12 text-center border border-white/10">
              <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-500/30 text-white"><User size={40} /></div>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-4">تسجيل طالب جديد</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-10 font-bold italic">النشاط: {selectedActivity?.title}</p>
              
              <form onSubmit={handleRegister} className="space-y-6 text-right">
                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><User size={16} className="text-indigo-500" /> اسم الطالب الرباعي</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="أدخل اسمك الكامل هنا..."
                    className="w-full p-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500"
                    value={studentInfo.name}
                    onChange={(e) => setStudentInfo({...studentInfo, name: e.target.value})}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Hash size={16} className="text-indigo-500" /> رقم الشعبة</label>
                  <input 
                    required 
                    type="number" 
                    placeholder="مثال: 101"
                    className="w-full p-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500"
                    value={studentInfo.section}
                    onChange={(e) => setStudentInfo({...studentInfo, section: e.target.value})}
                  />
                </div>
                <button type="submit" className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-indigo-500/30 transition-all mt-6">تأكيد التسجيل</button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Admin Add/Edit/Gallery Modals with updated Dark UI */}
        {(isAddModalOpen || isEditModalOpen || isGalleryModalOpen) && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setAddModalOpen(false); setEditModalOpen(false); setGalleryModalOpen(false); }} className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-white/10">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">{isAddModalOpen ? "إضافة نشاط" : isEditModalOpen ? "تعديل نشاط" : "إضافة صورة"}</h3>
                <button onClick={() => { setAddModalOpen(false); setEditModalOpen(false); setGalleryModalOpen(false); }} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-all text-slate-400"><X size={24} /></button>
              </div>
              <div className="p-10 max-h-[70vh] overflow-y-auto">
                {isGalleryModalOpen ? (
                   <form onSubmit={handleAddGallery} className="space-y-6 text-right">
                    <div className="space-y-2"><label className="text-sm font-black text-slate-900 dark:text-white">عنوان الصورة</label><input required type="text" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold" value={newGalleryImage.title} onChange={(e) => setNewGalleryImage({...newGalleryImage, title: e.target.value})} /></div>
                    <div className="space-y-2"><label className="text-sm font-black text-slate-900 dark:text-white">رابط الصورة</label><input required type="url" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold" value={newGalleryImage.url} onChange={(e) => setNewGalleryImage({...newGalleryImage, url: e.target.value})} /></div>
                    <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xl shadow-xl transition-all">إضافة للمعرض</button>
                  </form>
                ) : (
                  <form onSubmit={isAddModalOpen ? handleAddActivity : handleUpdateActivity} className="space-y-6 text-right">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2"><label className="text-sm font-black text-slate-900 dark:text-white">الاسم</label><input required type="text" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold" value={isAddModalOpen ? newActivity.title : editingActivity?.title} onChange={(e) => isAddModalOpen ? setNewActivity({...newActivity, title: e.target.value}) : setEditingActivity({...editingActivity, title: e.target.value})} /></div>
                      <div className="space-y-2"><label className="text-sm font-black text-slate-900 dark:text-white">التصنيف</label><select className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold" value={isAddModalOpen ? newActivity.category : editingActivity?.category} onChange={(e) => isAddModalOpen ? setNewActivity({...newActivity, category: e.target.value as any}) : setEditingActivity({...editingActivity, category: e.target.value as any})}><option value="رياضي">رياضي</option><option value="ثقافي">ثقافي</option><option value="علمي">علمي</option><option value="تطوعي">تطوعي</option></select></div>
                    </div>
                    <div className="space-y-2"><label className="text-sm font-black text-slate-900 dark:text-white">الوصف</label><textarea required rows={3} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold resize-none" value={isAddModalOpen ? newActivity.description : (editingActivity?.description || editingActivity?.details)} onChange={(e) => isAddModalOpen ? setNewActivity({...newActivity, description: e.target.value}) : setEditingActivity({...editingActivity, description: e.target.value, details: e.target.value})} /></div>
                    <div className="space-y-2"><label className="text-sm font-black text-slate-900 dark:text-white">رابط الصورة</label><input required type="url" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white font-bold" value={isAddModalOpen ? newActivity.image : editingActivity?.image} onChange={(e) => isAddModalOpen ? setNewActivity({...newActivity, image: e.target.value}) : setEditingActivity({...editingActivity, image: e.target.value})} /></div>
                    <button type="submit" className={`w-full py-5 ${isAddModalOpen ? 'bg-indigo-600' : 'bg-emerald-600'} text-white rounded-[2rem] font-black text-xl shadow-xl transition-all`}>{isAddModalOpen ? "حفظ النشاط" : "تحديث البيانات"}</button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
