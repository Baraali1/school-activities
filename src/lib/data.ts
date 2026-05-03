export interface Activity {
  id: string;
  title: string;
  category: "رياضي" | "ثقافي" | "علمي" | "تطوعي";
  description: string;
  image: string;
  date: string;
  seats: number;
  remainingSeats: number;
  details: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  date: string;
  image: string;
  category: "إعلان" | "خبر" | "تنبيه";
}

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  category: string;
}

export const activities: Activity[] = [
  {
    id: "1",
    title: "دوري كرة القدم المدرسي",
    category: "رياضي",
    description: "البطولة السنوية لكرة القدم لطلاب المرحلة الثانوية.",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=2093",
    date: "2026-05-15",
    seats: 50,
    remainingSeats: 12,
    details: "ستقام البطولة على ملعب المدرسة الرئيسي. التسجيل متاح للفرق والمشاركين الفرديين. سيتم تقسيم الطلاب إلى مجموعات حسب الفئات العمرية."
  },
  {
    id: "2",
    title: "مسابقة الشعر العربي",
    category: "ثقافي",
    description: "فرصة لإظهار مواهب الإلقاء وكتابة الشعر.",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=1973",
    date: "2026-05-20",
    seats: 30,
    remainingSeats: 25,
    details: "المسابقة تشمل الشعر الفصيح والنبطي. سيتم تقييم المشاركين من قبل لجنة من معلمي اللغة العربية."
  },
  {
    id: "3",
    title: "نادي الروبوت والذكاء الاصطناعي",
    category: "علمي",
    description: "تعلم أساسيات البرمجة وتركيب الروبوتات.",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=2070",
    date: "2026-05-10",
    seats: 20,
    remainingSeats: 5,
    details: "ورش عمل أسبوعية تهدف إلى تعليم الطلاب كيفية بناء وبرمجة الروبوتات للمشاركة في المسابقات الوطنية."
  },
  {
    id: "4",
    title: "حملة تنظيف البيئة المدرسية",
    category: "تطوعي",
    description: "مبادرة لتعزيز الوعي البيئي والمحافظة على جمال المدرسة.",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=2070",
    date: "2026-05-25",
    seats: 100,
    remainingSeats: 80,
    details: "نشاط تطوعي يساهم في تحسين البيئة المدرسية وزراعة شتلات جديدة."
  }
];

export const news: NewsItem[] = [
  {
    id: "1",
    title: "انطلاق فعاليات أسبوع الموهبة",
    content: "تبدأ المدرسة الأسبوع القادم سلسلة من الفعاليات المخصصة لاكتشاف وتنمية مواهب الطلاب في مختلف المجالات العلمية والفنية.",
    date: "2024-05-03",
    image: "https://images.unsplash.com/photo-1524178232363-1fb28f74b0cd?q=80&w=2070",
    category: "خبر"
  },
  {
    id: "2",
    title: "تعديل مواعيد تدريبات فريق كرة القدم",
    content: "نحيطكم علماً بأنه تم تعديل موعد تدريب فريق المدرسة ليصبح يومي الاثنين والأربعاء الساعة 3:30 مساءً.",
    date: "2024-05-02",
    image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=1972",
    category: "تنبيه"
  },
  {
    id: "3",
    title: "فتح باب التسجيل في رحلة مجمع الملك عبد العزيز للمكتبات الوقفية",
    content: "تعلن إدارة النشاط عن تنظيم رحلة ثقافية للمكتبات الوقفية بالمدينة المنورة، التسجيل متاح عبر البوابة.",
    date: "2024-05-01",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=2070",
    category: "إعلان"
  }
];

export const galleryImages: GalleryImage[] = [
  { id: "1", url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2020", title: "نهائي دوري المدرسة", category: "رياضي" },
  { id: "2", url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=2070", title: "كواليس المسرحية المدرسية", category: "ثقافي" },
  { id: "3", url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2104", title: "معمل الفيزياء الجديد", category: "علمي" },
  { id: "4", url: "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?q=80&w=2069", title: "حفل التخرج السنوي", category: "اجتماعي" },
  { id: "5", url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=2022", title: "ورشة عمل الروبوت", category: "علمي" },
  { id: "6", url: "https://images.unsplash.com/photo-1577412647305-991150c7d163?q=80&w=2070", title: "توزيع جوائز التفوق", category: "ثقافي" },
];
