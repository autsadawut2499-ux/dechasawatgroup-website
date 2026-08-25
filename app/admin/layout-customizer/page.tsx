"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Cloud, HardDrive, Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { useSupabaseStatusStore } from "@/store/useSupabaseStatusStore";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { refreshSiteSettingsFromRemote } from "@/lib/refreshSiteSettings";
import { SectionCustomizerCard } from "@/components/admin/SectionCustomizerCard";
import { SettingsCard } from "@/components/admin/SettingsCard";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { MissingTableBanner } from "@/components/admin/MissingTableBanner";
import { ImageListUploader } from "@/components/admin/ImageListUploader";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { LineIcon } from "@/components/icons/LineIcon";
import { fieldLabelClass, fieldInputClass } from "@/components/admin/formStyles";
import { cn } from "@/lib/utils";

export default function LayoutCustomizerPage() {
  const content = useSiteStore((state) => state.content);
  const hasHydrated = useSiteStore((state) => state.hasHydrated);
  const settingsTableMissing = useSupabaseStatusStore((state) => state.settingsTableMissing);
  const toggleSection = useSiteStore((state) => state.toggleSection);
  const updateSectionSettings = useSiteStore((state) => state.updateSectionSettings);
  const updateHeroExtra = useSiteStore((state) => state.updateHeroExtra);
  const updateHeroStat = useSiteStore((state) => state.updateHeroStat);
  const updateContactExtra = useSiteStore((state) => state.updateContactExtra);
  const updateServicesExtra = useSiteStore((state) => state.updateServicesExtra);
  const updateNavbar = useSiteStore((state) => state.updateNavbar);
  const updateFooter = useSiteStore((state) => state.updateFooter);
  const updateFloatingContact = useSiteStore((state) => state.updateFloatingContact);
  const resetToDefault = useSiteStore((state) => state.resetToDefault);
  const [resetOpen, setResetOpen] = useState(false);
  const [settingsReady, setSettingsReady] = useState(!isSupabaseConfigured);

  // Re-pull remote settings every time this tab mounts so switching back
  // from Messages/Content never shows a blank or stale form.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSettingsReady(true);
      return;
    }
    let cancelled = false;
    void (async () => {
      await refreshSiteSettingsFromRemote();
      if (!cancelled) setSettingsReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!hasHydrated || !settingsReady) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-ink/5" />
        <div className="h-4 w-80 animate-pulse rounded bg-ink/5" />
        <div className="mt-8 h-40 animate-pulse rounded-xl2 bg-ink/5" />
        <div className="h-40 animate-pulse rounded-xl2 bg-ink/5" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-ink">ปรับแต่งเลย์เอาต์</h1>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                isSupabaseConfigured && !settingsTableMissing
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-amber-50 text-amber-600"
              )}
            >
              {isSupabaseConfigured && !settingsTableMissing ? (
                <>
                  <Cloud className="h-3 w-3" /> Supabase (เรียลไทม์)
                </>
              ) : (
                <>
                  <HardDrive className="h-3 w-3" /> {settingsTableMissing ? "ยังไม่ได้สร้างตาราง" : "Local Storage"}
                </>
              )}
            </span>
          </div>
          <p className="text-sm text-ink-soft">
            เปิด/ปิดการแสดงผลและแก้ไขข้อความหัวข้อของแต่ละส่วนบนหน้าเว็บได้แบบเรียลไทม์
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setResetOpen(true)}>
          <RotateCcw className="h-4 w-4" />
          รีเซ็ตค่าเริ่มต้น
        </Button>
      </div>

      {settingsTableMissing && (
        <div className="mt-6">
          <MissingTableBanner tableName="site_settings" />
        </div>
      )}

      <motion.div layout className="mt-8 space-y-5">
        <SettingsCard title="โลโก้ & แบรนด์" description="ข้อมูลโลโก้และปุ่มติดต่อที่แสดงบน Navbar">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={fieldLabelClass}>ชื่อโลโก้หลัก</label>
              <input
                value={content.navbar.logoText}
                onChange={(e) => updateNavbar({ logoText: e.target.value })}
                className={fieldInputClass}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>ชื่อโลโก้ส่วนต่อ (สีไฮไลท์)</label>
              <input
                value={content.navbar.logoSubText}
                onChange={(e) => updateNavbar({ logoSubText: e.target.value })}
                className={fieldInputClass}
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>URL รูปโลโก้ (ไม่บังคับ)</label>
            <input
              value={content.navbar.logoImageUrl}
              onChange={(e) => updateNavbar({ logoImageUrl: e.target.value })}
              className={fieldInputClass}
              placeholder="https://... (เว้นว่างเพื่อใช้ไอคอนเริ่มต้น)"
            />
            <p className="mt-1.5 text-xs text-ink-faint">
              หากกรอก URL รูปภาพ ระบบจะแสดงรูปโลโก้แทนไอคอนเริ่มต้นทั้งบน Navbar และ Footer
            </p>
          </div>
          <div>
            <label className={fieldLabelClass}>ข้อความปุ่มติดต่อ (CTA)</label>
            <input
              value={content.navbar.ctaLabel}
              onChange={(e) => updateNavbar({ ctaLabel: e.target.value })}
              className={fieldInputClass}
            />
          </div>
        </SettingsCard>

        <SectionCustomizerCard
          label="Hero Section"
          description="ส่วนหัวแรกของหน้าเว็บ"
          settings={content.hero}
          onToggle={() => toggleSection("hero")}
          onUpdate={(fields) => updateSectionSettings("hero", fields)}
          defaultOpen
        >
          <div>
            <label className={fieldLabelClass}>คำอธิบายเพิ่มเติม</label>
            <textarea
              rows={3}
              value={content.hero.description}
              onChange={(e) => updateHeroExtra({ description: e.target.value })}
              className={fieldInputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={fieldLabelClass}>ปุ่มหลัก</label>
              <input
                value={content.hero.primaryCta}
                onChange={(e) => updateHeroExtra({ primaryCta: e.target.value })}
                className={fieldInputClass}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>ปุ่มรอง</label>
              <input
                value={content.hero.secondaryCta}
                onChange={(e) => updateHeroExtra({ secondaryCta: e.target.value })}
                className={fieldInputClass}
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>ตัวเลขสถิติ (Stats)</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {content.hero.stats.map((stat) => (
                <div key={stat.id} className="space-y-2 rounded-xl border border-ink/10 p-3">
                  <input
                    value={stat.value}
                    onChange={(e) => updateHeroStat(stat.id, { value: e.target.value })}
                    className={fieldInputClass}
                    placeholder="เช่น 120+"
                  />
                  <input
                    value={stat.label}
                    onChange={(e) => updateHeroStat(stat.id, { label: e.target.value })}
                    className={fieldInputClass}
                    placeholder="คำอธิบาย"
                  />
                </div>
              ))}
            </div>
          </div>
        </SectionCustomizerCard>

        <SectionCustomizerCard
          label="Services Section"
          description="ส่วนแสดงบริการหลัก"
          settings={content.services}
          onToggle={() => toggleSection("services")}
          onUpdate={(fields) => updateSectionSettings("services", fields)}
        >
          <div>
            <label className={fieldLabelClass}>รูปพื้นหลังสไลด์โชว์ (Background Image Slider)</label>
            <ImageListUploader
              values={content.services.backgroundImages}
              onChange={(next) => updateServicesExtra({ backgroundImages: next })}
              folder="services/background"
              addLabel="อัปโหลดรูปพื้นหลังชุดแรก"
              helperText="อัปโหลดได้หลายรูป ระบบจะเปลี่ยนภาพพื้นหลังแบบไล่เฉดอัตโนมัติทีละภาพ พร้อมโอเวอร์เลย์สีเข้มให้การ์ดบริการและข้อความอ่านง่ายเสมอ — เว้นว่างเพื่อใช้พื้นหลังสีขาวเรียบตามค่าเริ่มต้น"
              aspectClassName="aspect-[21/9]"
            />
          </div>
        </SectionCustomizerCard>

        <SectionCustomizerCard
          label="Pricing Section"
          description="ส่วนแสดงแพ็กเกจและราคาบริการ"
          settings={content.pricing}
          onToggle={() => toggleSection("pricing")}
          onUpdate={(fields) => updateSectionSettings("pricing", fields)}
        />

        <SectionCustomizerCard
          label="Portfolio Section"
          description="ส่วนแสดงผลงานและลิงก์"
          settings={content.portfolio}
          onToggle={() => toggleSection("portfolio")}
          onUpdate={(fields) => updateSectionSettings("portfolio", fields)}
        />

        <SectionCustomizerCard
          label="Contact Section"
          description="หัวข้อและฟอร์มติดต่อสอบถามบนหน้าเว็บ"
          settings={content.contact}
          onToggle={() => toggleSection("contact")}
          onUpdate={(fields) => updateSectionSettings("contact", fields)}
        />

        <SettingsCard
          title="ข้อมูลติดต่อธุรกิจ"
          description="อีเมล เบอร์โทร และที่อยู่บริษัท แสดงในกล่องข้อมูลติดต่อคู่กับฟอร์มบนหน้าเว็บ — แก้ไขแล้วอัปเดตบนหน้าเว็บจริงทันที"
        >
          <div>
            <label className={fieldLabelClass}>คำอธิบายในกล่องติดต่อ</label>
            <textarea
              rows={2}
              value={content.contact.description}
              onChange={(e) => updateContactExtra({ description: e.target.value })}
              className={fieldInputClass}
              placeholder="เช่น กรอกแบบฟอร์มด้านล่าง หรือติดต่อเราผ่านช่องทางที่สะดวก ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={cn(fieldLabelClass, "flex items-center gap-1.5")}>
                <Mail className="h-3.5 w-3.5 text-brand-blue" /> อีเมลติดต่อ
              </label>
              <input
                type="email"
                value={content.contact.email}
                onChange={(e) => updateContactExtra({ email: e.target.value })}
                className={fieldInputClass}
                placeholder="hello@yourcompany.com"
              />
            </div>
            <div>
              <label className={cn(fieldLabelClass, "flex items-center gap-1.5")}>
                <Phone className="h-3.5 w-3.5 text-brand-blue" /> เบอร์โทรศัพท์
              </label>
              <input
                value={content.contact.phone}
                onChange={(e) => updateContactExtra({ phone: e.target.value })}
                className={fieldInputClass}
                placeholder="094-286-6661"
              />
            </div>
          </div>
          <div>
            <label className={cn(fieldLabelClass, "flex items-center gap-1.5")}>
              <MapPin className="h-3.5 w-3.5 text-brand-blue" /> ที่อยู่ / สถานที่ตั้งสำนักงาน
            </label>
            <textarea
              rows={2}
              value={content.contact.address}
              onChange={(e) => updateContactExtra({ address: e.target.value })}
              className={fieldInputClass}
              placeholder="เลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"
            />
          </div>
        </SettingsCard>

        <SettingsCard
          title="ปุ่มติดต่อลอย (Floating Contact Button)"
          description="ปุ่มลอยมุมขวาล่างของหน้าเว็บ กดขยายเป็น 2 ตัวเลือก: แชท LINE และโทรด่วน — แก้ไขแล้วอัปเดตบนหน้าเว็บจริงทันที"
        >
          <div className="flex items-center gap-4 rounded-xl border border-ink/10 bg-surface-off p-4">
            <Switch
              checked={content.floatingContact.enabled}
              onChange={(v) => updateFloatingContact({ enabled: v })}
              label="Toggle floating contact button"
            />
            <div>
              <div className="text-sm font-medium text-ink">แสดงปุ่มติดต่อลอย</div>
              <div className="text-xs text-ink-faint">
                ปิดไว้ชั่วคราวได้โดยไม่ต้องลบลิงก์ LINE หรือเบอร์โทรที่กรอกไว้
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={cn(fieldLabelClass, "flex items-center gap-1.5")}>
                <LineIcon className="h-3.5 w-3.5 text-[#06C755]" /> ลิงก์ LINE
              </label>
              <input
                value={content.floatingContact.lineUrl}
                onChange={(e) => updateFloatingContact({ lineUrl: e.target.value })}
                className={fieldInputClass}
                placeholder="https://line.me/ti/p/~yourlineid หรือ https://lin.ee/xxxxx"
              />
              <p className="mt-1.5 text-xs text-ink-faint">
                เว้นว่างเพื่อซ่อนตัวเลือกแชท LINE (ยังแสดงปุ่มโทรได้ตามปกติ)
              </p>
            </div>
            <div>
              <label className={cn(fieldLabelClass, "flex items-center gap-1.5")}>
                <Phone className="h-3.5 w-3.5 text-brand-blue" /> เบอร์โทรสำหรับกดโทรด่วน
              </label>
              <input
                value={content.floatingContact.phone}
                onChange={(e) => updateFloatingContact({ phone: e.target.value })}
                className={fieldInputClass}
                placeholder="094-286-6661"
              />
              <p className="mt-1.5 text-xs text-ink-faint">
                เว้นว่างเพื่อซ่อนตัวเลือกโทรด่วน (ยังแสดงปุ่ม LINE ได้ตามปกติ)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-brand-gradient-soft px-4 py-3 text-xs text-brand-blue">
            <MessageCircle className="h-4 w-4 shrink-0" />
            หากเว้นว่างทั้งสองช่อง ปุ่มติดต่อลอยจะไม่แสดงบนหน้าเว็บ
          </div>
        </SettingsCard>

        <SettingsCard title="Footer" description="ข้อความคำอธิบายและข้อความลิขสิทธิ์ท้ายเว็บไซต์">
          <div>
            <label className={fieldLabelClass}>คำอธิบายบริษัท (แสดงใน Footer)</label>
            <textarea
              rows={3}
              value={content.footer.description}
              onChange={(e) => updateFooter({ description: e.target.value })}
              className={fieldInputClass}
            />
          </div>
          <div>
            <label className={fieldLabelClass}>ข้อความลิขสิทธิ์ (Copyright)</label>
            <input
              value={content.footer.copyright}
              onChange={(e) => updateFooter({ copyright: e.target.value })}
              className={fieldInputClass}
            />
          </div>
        </SettingsCard>
      </motion.div>

      <ConfirmDialog
        open={resetOpen}
        title="รีเซ็ตข้อมูลทั้งหมด?"
        description="ระบบจะคืนค่าข้อความ, บริการ และผลงานทั้งหมดกลับเป็นค่าเริ่มต้น"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetToDefault();
          setResetOpen(false);
        }}
      />
    </div>
  );
}
