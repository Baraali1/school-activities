"use client";

import { activities } from "@/lib/data";
import { useParams, useRouter } from "next/navigation";
import { Calendar, Users, MapPin, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function ActivityDetails() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const activity = activities.find(a => a.id === id);
  const [isRegistered, setIsRegistered] = useState(false);

  if (!activity) return <div className="py-20 text-center">النشاط غير موجود</div>;

  const handleRegister = () => {
    // In a real app, check auth and send to API
    setIsRegistered(true);
    setTimeout(() => {
      alert("تم تسجيلك في النشاط بنجاح!");
    }, 500);
  };

  return (
    <div className="py-12 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-500 hover:text-school-primary mb-8 transition-colors"
        >
          <ArrowRight size={20} />
          <span>العودة للأنشطة</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="relative h-[400px] rounded-3xl overflow-hidden mb-8 shadow-lg">
                <img 
                  src={activity.image} 
                  alt={activity.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-6 right-6 bg-school-primary text-white px-4 py-2 rounded-xl font-bold">
                  {activity.category}
                </div>
              </div>

              <h1 className="text-4xl font-bold text-school-dark mb-6">{activity.title}</h1>
              
              <div className="prose prose-lg max-w-none text-gray-600 mb-12">
                <p className="text-xl mb-4 leading-relaxed">{activity.description}</p>
                <h3 className="text-2xl font-bold text-school-dark mb-4">تفاصيل إضافية</h3>
                <p className="leading-relaxed">{activity.details}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <div className="bg-school-light p-6 rounded-2xl flex items-center gap-4">
                  <div className="bg-white p-3 rounded-xl text-school-primary shadow-sm">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">تاريخ النشاط</p>
                    <p className="font-bold text-school-dark">{activity.date}</p>
                  </div>
                </div>
                <div className="bg-school-light p-6 rounded-2xl flex items-center gap-4">
                  <div className="bg-white p-3 rounded-xl text-school-primary shadow-sm">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">المقاعد المتاحة</p>
                    <p className="font-bold text-school-dark">{activity.remainingSeats} من أصل {activity.seats}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar / Registration */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-xl sticky top-28">
              <h3 className="text-xl font-bold text-school-dark mb-6">سجل الآن</h3>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-green-500" />
                  <span>متاح لجميع الطلاب</span>
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-green-500" />
                  <span>شهادة حضور ومشاركة</span>
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-green-500" />
                  <span>نقاط إضافية في النشاط</span>
                </li>
              </ul>

              {isRegistered ? (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center justify-center gap-2 font-bold mb-4">
                  <CheckCircle2 size={20} />
                  تم التسجيل بنجاح
                </div>
              ) : (
                <button
                  onClick={handleRegister}
                  className="w-full bg-school-primary hover:bg-school-secondary text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-blue-200"
                >
                  تأكيد التسجيل
                </button>
              )}
              
              <p className="text-center text-sm text-gray-500 mt-4">
                بضغطك على التسجيل، أنت توافق على شروط النشاط المدرسي.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
