import type { SiteContent } from "./types";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  navbar: {
    logoText: "Sky",
    logoSubText: "Nine",
    logoImageUrl: "/logo.svg",
    links: [
      { id: "nav_home", label: "หน้าแรก", href: "/" },
      { id: "nav_services", label: "บริการ", href: "/#services" },
      { id: "nav_pricing", label: "ราคา", href: "/#pricing" },
      { id: "nav_portfolio", label: "ผลงาน", href: "/#portfolio" },
      { id: "nav_blog", label: "บทความ", href: "/blog" },
      { id: "nav_templates", label: "เทมเพลต", href: "/templates" },
      { id: "nav_ebook", label: "E-BOOK", href: "/ebook" },
      { id: "nav_appstore", label: "APP STORE", href: "/appstore" },
      { id: "nav_contact", label: "ติดต่อเรา", href: "/#contact" },
    ],
    ctaLabel: "เริ่มต้นโปรเจกต์",
  },
  hero: {
    enabled: true,
    eyebrow: "Digital Platform & Web Development Studio",
    title: "สร้างแพลตฟอร์มและเว็บไซต์ ที่ขับเคลื่อนธุรกิจของคุณให้ไปได้ไกลกว่าเดิม",
    subtitle: "SkyNine พาร์ทเนอร์ด้านดิจิทัลของธุรกิจยุคใหม่",
    description:
      "เราออกแบบและพัฒนาแพลตฟอร์มออนไลน์ เว็บไซต์ Custom และเว็บไซต์สำเร็จรูปคุณภาพสูง ด้วยดีไซน์ที่ทันสมัย ใช้งานง่าย และรองรับการเติบโตของธุรกิจในทุกขนาด",
    primaryCta: "ปรึกษาโปรเจกต์ฟรี",
    secondaryCta: "ดูผลงานของเรา",
    stats: [
      { id: "stat_1", label: "โปรเจกต์ที่ส่งมอบ", value: "120+" },
      { id: "stat_2", label: "ลูกค้าที่ไว้วางใจ", value: "80+" },
      { id: "stat_3", label: "ปีประสบการณ์", value: "8+" },
    ],
  },
  services: {
    enabled: true,
    eyebrow: "Our Services",
    title: "บริการของเรา",
    subtitle: "ครบทุกโซลูชันดิจิทัล ตั้งแต่เริ่มต้นไอเดียจนถึงวันที่ธุรกิจเติบโต",
    backgroundImages: [],
    items: [
      {
        id: "svc_1",
        icon: "code",
        imageUrl: "",
        title: "Custom Web Development",
        description:
          "พัฒนาเว็บไซต์และเว็บแอปพลิเคชันแบบ Custom ตอบโจทย์ธุรกิจเฉพาะทาง ด้วยเทคโนโลยีที่ทันสมัยและปลอดภัย",
      },
      {
        id: "svc_2",
        icon: "layers",
        imageUrl: "",
        title: "Platform Solutions",
        description:
          "ออกแบบและพัฒนาแพลตฟอร์มออนไลน์ครบวงจร รองรับการขยายระบบและผู้ใช้งานจำนวนมากในอนาคต",
      },
      {
        id: "svc_3",
        icon: "globe",
        imageUrl: "",
        title: "Ready-to-use Websites",
        description:
          "เว็บไซต์สำเร็จรูปดีไซน์สวยงาม พร้อมใช้งานได้ทันที เหมาะสำหรับธุรกิจที่ต้องการเริ่มต้นอย่างรวดเร็ว",
      },
      {
        id: "svc_4",
        icon: "smartphone",
        imageUrl: "",
        title: "Responsive UI/UX Design",
        description:
          "ออกแบบประสบการณ์ผู้ใช้งานที่ลื่นไหล สวยงาม และใช้งานง่ายบนทุกอุปกรณ์",
      },
      {
        id: "svc_5",
        icon: "server",
        imageUrl: "",
        title: "Hosting & Maintenance",
        description:
          "ดูแลระบบ Hosting และบำรุงรักษาเว็บไซต์อย่างต่อเนื่อง เพื่อความเสถียรและปลอดภัยสูงสุด",
      },
      {
        id: "svc_6",
        icon: "lifebuoy",
        imageUrl: "",
        title: "Consulting & Support",
        description:
          "ให้คำปรึกษาด้านกลยุทธ์ดิจิทัล พร้อมทีมซัพพอร์ตที่พร้อมช่วยเหลือตลอดการใช้งาน",
      },
    ],
  },
  pricing: {
    enabled: true,
    eyebrow: "Pricing Plans",
    title: "แพ็กเกจและราคาบริการ",
    subtitle: "เลือกแพ็กเกจที่ตอบโจทย์ธุรกิจของคุณ ตั้งแต่ปรึกษาฟรีไปจนถึงระบบระดับองค์กร",
    items: [
      {
        id: "pr_1",
        name: "Consultation & Preview",
        badge: "เริ่มต้นฟรี!",
        audience:
          "เหมาะสำหรับ: ผู้ที่เพิ่งเริ่มต้นไอเดีย อยากปรึกษาแนวทาง และอยากดูภาพตัวอย่างหน้าเว็บไซต์ก่อนตัดสินใจ",
        price: "0",
        currency: "บาท",
        priceNote: "ไม่มีค่าใช้จ่าย",
        ctaLabel: "ปรึกษาฟรีตอนนี้",
        highlighted: false,
        features: [
          "ปรึกษาแนวทางและวางโครงสร้างเว็บไซต์เบื้องต้นฟรี",
          "ฟรี! สร้างภาพตัวอย่างหน้าเว็บไซต์หรือดีไซน์ให้ดูก่อนตัดสินใจ",
          "ประเมินงบประมาณและฟังก์ชันที่จำเป็นสำหรับธุรกิจของคุณ",
          "พูดคุยกับผู้เชี่ยวชาญเพื่อหาโซลูชันที่เหมาะสมที่สุด",
        ],
      },
      {
        id: "pr_2",
        name: "Starter",
        badge: "",
        audience: "เหมาะสำหรับ: บุคคลทั่วไป หรือธุรกิจขนาดเล็กที่ต้องการเว็บไซต์แนะนำตัวหรือ Portfolio",
        price: "6,900",
        currency: "บาท",
        priceNote: "จ่ายครั้งเดียวจบ",
        ctaLabel: "เลือกแพ็กเกจนี้",
        highlighted: false,
        features: [
          "เว็บไซต์สำเร็จรูป ดีไซน์พรีเมียม 1-3 หน้า (หน้าแรก, เกี่ยวกับเรา, ติดต่อเรา)",
          "รองรับการแสดงผลทุกหน้าจอ (Mobile, Tablet, Desktop)",
          "ฟอร์มติดต่อเรา พร้อมเชื่อมต่อปุ่ม Social Media",
          "ติดตั้ง SEO พื้นฐานให้พร้อมค้นพบบน Google",
        ],
      },
      {
        id: "pr_3",
        name: "Business & E-commerce",
        badge: "ยอดนิยม",
        audience:
          "เหมาะสำหรับ: SME หรือร้านค้าที่ต้องการระบบแคตตาล็อกสินค้าหรือระบบตะกร้าซื้อขายออนไลน์",
        price: "9,900 - 19,000",
        currency: "บาท",
        priceNote: "ระบบจอง/แคตตาล็อก เริ่ม 9,900 · E-commerce เต็มระบบ 19,000",
        ctaLabel: "เลือกแพ็กเกจนี้",
        highlighted: true,
        features: [
          "เลือกได้ทั้งระบบจองบริการ (Booking) หรือระบบ E-commerce เต็มรูปแบบ",
          "ระบบตะกร้าสินค้า ระบบสมาชิก และระบบชำระเงินออนไลน์ (QR Code/โอนเงิน)",
          "ระบบหลังบ้าน (CMS) ใช้งานง่าย จัดการสต็อกและออร์เดอร์ได้ด้วยตัวเอง",
          "พร้อมอบรมการใช้งานระบบแบบออนไลน์",
        ],
      },
      {
        id: "pr_4",
        name: "Enterprise Solution",
        badge: "",
        audience:
          "เหมาะสำหรับ: องค์กรขนาดใหญ่ หรือผู้ที่ต้องการพัฒนาเว็บแอปพลิเคชัน/ระบบเฉพาะทางที่มีฟังก์ชันซับซ้อน",
        price: "39,000",
        currency: "บาท",
        priceNote: "เริ่มต้น",
        ctaLabel: "ติดต่อฝ่ายขาย",
        highlighted: false,
        features: [
          "Custom Web Application / แดชบอร์ดบริหารจัดการระบบเฉพาะธุรกิจ",
          "ฟังก์ชันขั้นสูงตามความต้องการและเชื่อมต่อระบบภายนอก (API)",
          "ระบบความปลอดภัยสูง รองรับผู้ใช้งานจำนวนมาก",
          "ทีมงานดูแลซัพพอร์ตพิเศษหลังการขายระยะยาว",
        ],
      },
    ],
  },
  portfolio: {
    enabled: true,
    eyebrow: "Our Work",
    title: "ผลงาน & ลิงก์ที่น่าสนใจ",
    subtitle: "ตัวอย่างผลงานและแพลตฟอร์มที่เราได้พัฒนาให้กับลูกค้า",
    items: [
      {
        id: "pf_1",
        title: "E-commerce Platform",
        description: "ระบบร้านค้าออนไลน์ครบวงจร รองรับการชำระเงินและจัดการสต็อกสินค้า",
        imageUrl:
          "https://images.unsplash.com/photo-1557821552-17105176677c?q=80&w=1200&auto=format&fit=crop",
        link: "#",
        category: "Platform",
      },
      {
        id: "pf_2",
        title: "Corporate Website",
        description: "เว็บไซต์องค์กรดีไซน์ทันสมัย สื่อสารแบรนด์ได้อย่างมืออาชีพ",
        imageUrl:
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
        link: "#",
        category: "Website",
      },
      {
        id: "pf_3",
        title: "Booking & Reservation App",
        description: "แพลตฟอร์มจองคิวออนไลน์ พร้อมระบบแจ้งเตือนแบบเรียลไทม์",
        imageUrl:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop",
        link: "#",
        category: "Platform",
      },
      {
        id: "pf_4",
        title: "Ready-to-use Landing Page",
        description: "เทมเพลตเว็บไซต์สำเร็จรูป ปรับแต่งได้รวดเร็ว เหมาะกับธุรกิจ SME",
        imageUrl:
          "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=1200&auto=format&fit=crop",
        link: "#",
        category: "Ready-to-use",
      },
    ],
  },
  contact: {
    enabled: true,
    eyebrow: "Get in touch",
    title: "พร้อมเริ่มต้นโปรเจกต์กับเราหรือยัง?",
    subtitle: "ทีมงานของเราพร้อมให้คำปรึกษาและออกแบบโซลูชันที่ตอบโจทย์ธุรกิจของคุณ",
    description:
      "กรอกแบบฟอร์มด้านล่าง หรือติดต่อเราผ่านช่องทางที่สะดวก ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง",
    email: "hello@dechasawatgroup.com",
    phone: "094-286-6661",
    address: "123 อาคารเดชะสวัสดิ์ ถนนสุขุมวิท กรุงเทพมหานคร 10110",
  },
  footer: {
    description:
      "SkyNine พัฒนาแพลตฟอร์มออนไลน์ เว็บไซต์ Custom และเว็บไซต์สำเร็จรูป ที่ช่วยให้ธุรกิจของคุณเติบโตในโลกดิจิทัล",
    copyright: `© ${new Date().getFullYear()} Dechasawat Group. Powered by SkyNine.`,
  },
  floatingContact: {
    enabled: true,
    lineUrl: "",
    phone: "094-286-6661",
  },
};
