/** Service options shown in the public contact form dropdown. */
export const CONTACT_SERVICE_OPTIONS = [
  "สร้างเว็บไซต์ (Corporate / E-Commerce / Landing Page)",
  "พัฒนาเว็บแอปพลิเคชัน / แพลตฟอร์ม (Web App)",
  "พัฒนาแอปพลิเคชันมือถือ (Mobile App)",
  "พัฒนาโปรแกรม เขียนโปรแกรมเฉพาะทาง",
  "เขียนเกม / สร้างเกม",
  "บริการที่ปรึกษาด้านไอทีและอื่นๆ",
] as const;

export type ContactServiceOption = (typeof CONTACT_SERVICE_OPTIONS)[number];
