import { Course, Lesson, PromptItem } from "../types";

export const CATEGORY_LABELS: Record<string, string> = {
  beginner: "مبتدی",
  programming: "برنامه‌نویسی",
  content: "تولید محتوا",
  business: "کسب‌وکار",
  academic: "دانشجویی",
  research: "پژوهشی",
  marketing: "مارکتینگ",
  ideation: "ایده‌پردازی"
};

export const LEVEL_LABELS: Record<string, string> = {
  introductory: "مقدماتی",
  intermediate: "متوسط",
  advanced: "پیشرفته"
};

export const INITIAL_COURSES: Course[] = [
  {
    id: "course-1",
    title: "مقدمه‌ای بر هوش مصنوعی و مدل‌های زبانی",
    description: "آشنایی پایه با مفاهیم هوش مصنوعی، یادگیری ماشین و نحوه تعامل موثر با چت‌بات‌های پیشرفته برای کارهای روزمره و تحقیقاتی.",
    coverImage: "/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg",
    category: "beginner",
    level: "introductory",
    lessonsCount: 5,
    progress: 40
  },
  {
    id: "course-2",
    title: "پایتون کاربردی برای هوش مصنوعی و اتوماسیون",
    description: "یادگیری پایتون از صفر تا پروژه‌های کاربردی هوش مصنوعی، کار با کتابخانه‌های کلیدی و اسکریپت‌نویسی خودکار.",
    coverImage: "/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg",
    category: "programming",
    level: "intermediate",
    lessonsCount: 8,
    progress: 12
  },
  {
    id: "course-3",
    title: "مهندسی پرامپت پیشرفته برای تولید محتوا و مارکتینگ",
    description: "تکنیک‌های حرفه‌ای ساخت پرامپت، تولید محتوای متنی، مقاله‌نویسی سئو و سناریونویسی ویدیویی با هوش مصنوعی.",
    coverImage: "/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg",
    category: "content",
    level: "advanced",
    lessonsCount: 6,
    progress: 0
  },
  {
    id: "course-4",
    title: "اتوماسیون کسب‌وکار با ابزارهای ابری AI",
    description: "راهکارهای عملی برای مدیران و صاحبان کسب‌وکار جهت کاهش هزینه‌ها و افزایش بهره‌وری با کمک هوش مصنوعی ابری.",
    coverImage: "/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg",
    category: "business",
    level: "intermediate",
    lessonsCount: 7,
    progress: 0
  },
  {
    id: "course-5",
    title: "تحقیقات علمی و دانشگاهی با دستیار هوش مصنوعی",
    description: "روش‌های جستجوی پیشرفته مقالات، خلاصه‌سازی متون سنگین، تحلیل داده‌های پژوهشی و نگارش پایان‌نامه با ابزارهای AI.",
    coverImage: "/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg",
    category: "academic",
    level: "introductory",
    lessonsCount: 4,
    progress: 75
  },
  {
    id: "course-6",
    title: "اصول پرامپت‌نویسی برای برنامه‌نویسان",
    description: "چگونه به کمک هوش مصنوعی کدهای تمیزتر بنویسیم، باگ‌ها را سریع‌تر رفع کنیم و معماری سیستم‌ها را بهبود ببخشیم.",
    coverImage: "/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg",
    category: "programming",
    level: "advanced",
    lessonsCount: 6,
    progress: 0
  }
];

export const INITIAL_LESSONS: Record<string, Lesson[]> = {
  "course-1": [
    {
      id: "l-1",
      courseId: "course-1",
      title: "۱.۱ - هوش مصنوعی چیست و چگونه کار می‌کند؟",
      duration: "۱۵ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "درک مفهوم شبکه عصبی و مدل‌های زبانی بزرگ (LLM)",
        "آشنایی با تاریخچه پیدایش هوش مصنوعی مولد",
        "تفاوت هوش مصنوعی عمومی و تخصصی"
      ]
    },
    {
      id: "l-2",
      courseId: "course-1",
      title: "۱.۲ - اولین مکالمه حرفه‌ای با مدل‌های زبانی",
      duration: "۲۰ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "آموزش اصول ساختار دادن به درخواست‌ها (Context + Instruction)",
        "تمرین زنده پرسش و پاسخ هدفمند",
        "جلوگیری از پاسخ‌های نادرست (Hallucination)"
      ]
    },
    {
      id: "l-3",
      courseId: "course-1",
      title: "۱.۳ - کاربردهای هوش مصنوعی در تحقیقات",
      duration: "۲۵ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "جستجوی مقالات و استخراج نکات کلیدی",
        "سازمان‌دهی اطلاعات پژوهشی"
      ]
    },
    {
      id: "l-4",
      courseId: "course-1",
      title: "۱.۴ - ابزارهای رایگان ابری و دسترسی‌ها",
      duration: "۱۸ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "مقایسه سرویس‌های ابری معتبر",
        "نکات امنیتی و حریم خصوصی در استفاده از AI"
      ]
    },
    {
      id: "l-5",
      courseId: "course-1",
      title: "۱.۵ - جمع‌بندی و پروژه پایانی فصل اول",
      duration: "۳۰ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "ساخت یک دستیار شخصی برای کارهای روزمره",
        "ارائه پروژه و ارزیابی"
      ]
    }
  ],
  "course-2": [
    {
      id: "l-21",
      courseId: "course-2",
      title: "۲.۱ - شروع سریع با پایتون و محیط‌های ابری",
      duration: "۲۰ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "نصب و راه‌اندازی یا استفاده از ابزارهای ابری آنلاین",
        "آشنایی با سینتکس پایه متغیرها و انواع داده"
      ]
    },
    {
      id: "l-22",
      courseId: "course-2",
      title: "۲.۲ - توابع، حلقه‌ها و ساختارهای شرطی",
      duration: "۲۵ دقیقه",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      checklistItems: [
        "نوشتن اولین تابع پایتون",
        "مدیریت خطاها و استثناها"
      ]
    }
  ]
};

export const INITIAL_PROMPTS: PromptItem[] = [
  {
    id: "p-1",
    title: "خلاصه‌ساز حرفه‌ای مقالات علمی",
    category: "research",
    content: "تو یک پژوهشگر ارشد هستی. متن زیر را با دقت بخوان و نکات کلیدی، متدولوژی، نتایج اصلی و محدودیت‌های آن را در قالب تیترهای ساختاریافته فارسی به من تحویل بده:\n\n[متن مقاله را اینجا وارد کنید]",
    author: "دکتر رضایی",
    likes: 142
  },
  {
    id: "p-2",
    title: "تولید تقویم محتوایی اینستاگرام ۳۰ روزه",
    category: "marketing",
    content: "من صاحب یک کسب‌وکار [حوزه کاری] هستم. یک تقویم محتوایی ۳۰ روزه شامل موضوع پست، عنوان جذاب، قلاب (Hook) شروع ویدیو و متن کپشن همراه با هشتگ‌های مرتبط بنویس.",
    author: "سارا احمدی",
    likes: 289
  },
  {
    id: "p-3",
    title: "تولیدکننده کد پایتون برای تحلیل داده",
    category: "programming",
    content: "یک اسکریپت پایتون با کتابخانه‌های Pandas و Matplotlib بنویس که فایل CSV فروش را بخواند، نمودار روند ماهانه را رسم کند و بیشترین محصول پرفروش را گزارش دهد.",
    author: "تیم فنی Danix",
    likes: 310
  },
  {
    id: "p-4",
    title: "نگارش ایمیل رسمی تجاری و پیگیری",
    category: "business",
    content: "یک ایمیل رسمی و محترمانه برای پیگیری پیشنهاد همکاری تجاری به مدیرعامل شرکت [نام شرکت] بنویس که لحن حرفه‌ای، صمیمانه و متقاعدکننده داشته باشد.",
    author: "علی کریمی",
    likes: 95
  },
  {
    id: "p-5",
    title: "ایده‌پردازی استارتاپی و تحلیل رقبا",
    category: "ideation",
    content: "۳ ایده نوآورانه در حوزه [حوزه فعالیت] بر اساس مدل کسب‌وکار هوش مصنوعی پیشنهاد بده و برای هر کدام نقاط قوت، ضعف و مزیت رقابتی را تحلیل کن.",
    author: "تیم Danix_ai",
    likes: 215
  },
  {
    id: "p-6",
    title: "رفع باگ و بهینه‌سازی کد جاوااسکریپت",
    category: "programming",
    content: "قطعه کد زیر دارای مشکل کارایی است. لطفاً آن را بازبینی کن، باگ‌ها را برطرف ساز و نسخه بهینه‌شده همراه با توضیح کامنت‌گذاری شده تحویل بده:\n\n[کد را اینجا بچسبانید]",
    author: "امیرحسین زندی",
    likes: 178
  }
];

export const PRICING_PLANS = [
  {
    id: "bronze",
    name: "پلن برنزی",
    price: 500000,
    period: "ماهانه",
    description: "مناسب مبتدیان برای ورود به دنیای هوش مصنوعی و دسترسی به کتابخانه پرامپت‌ها.",
    features: [
      "دسترسی کامل به کتابخانه پرامپت‌ها",
      "مشاهده دوره‌های سطح مقدماتی",
      "پشتیبانی تیکتی استاندارد",
      "دسترسی به انجمن یادگیرندگان"
    ],
    popular: false
  },
  {
    id: "silver",
    name: "پلن نقره‌ای",
    price: 1000000,
    period: "ماهانه",
    description: "محبوب‌ترین انتخاب برای علاقه‌مندان به برنامه‌نویسی و تمرینات ابری پایتون.",
    features: [
      "تمام امکانات پلن برنزی",
      "دسترسی نامحدود به محیط تمرین پایتون ابری",
      "مشاهده تمام دوره‌های متوسطه و پیشرفته",
      "گواهی پایان دوره معتبر",
      "آپدیت‌های هفتگی محتوا"
    ],
    popular: true
  },
  {
    id: "gold",
    name: "پلن طلایی",
    price: 2000000,
    period: "ماهانه",
    description: "جامع‌ترین اکوسیستم برای متخصصان و صاحبان کسب‌وکار با منتورینگ اختصاصی.",
    features: [
      "تمام امکانات پلن نقره‌ای",
      "منتورینگ و مشاوره اختصاصی هوش مصنوعی",
      "دسترسی زودهنگام به ابزارهای جدید ابری",
      "برگزاری جلسات پرسش و پاسخ زنده",
      "پشتیبانی اختصاصی VIP"
    ],
    popular: false
  }
];
