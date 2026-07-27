"use client";

import { useRef } from "react";
import { Bold, Italic } from "lucide-react";
import { fieldInputClass } from "./formStyles";

interface RichTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  required?: boolean;
}

interface WrapStyle {
  marker: string;
  placeholder: string;
  icon: typeof Bold;
  label: string;
}

const FORMATS: WrapStyle[] = [
  { marker: "**", placeholder: "ข้อความตัวหนา", icon: Bold, label: "ตัวหนา (Bold)" },
  { marker: "*", placeholder: "ข้อความตัวเอียง", icon: Italic, label: "ตัวเอียง (Italic)" },
];

/**
 * Plain <textarea> plus a tiny formatting toolbar. Clicking Bold/Italic
 * wraps the currently selected text (or inserts a placeholder if nothing is
 * selected) with `**`/`*` markers, which lib/richText.tsx later renders as
 * real <strong>/<em> on the public blog page. Keeping the underlying value
 * as plain text (no contentEditable/HTML) avoids any XSS surface while
 * staying simple to use.
 */
export function RichTextArea({ value, onChange, rows = 10, placeholder, required }: RichTextAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyFormat = ({ marker, placeholder: fallback }: WrapStyle) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const { selectionStart, selectionEnd } = textarea;
    const before = value.slice(0, selectionStart);
    const after = value.slice(selectionEnd);
    const selected = value.slice(selectionStart, selectionEnd) || fallback;

    onChange(`${before}${marker}${selected}${marker}${after}`);

    // Re-focus and select the (newly wrapped) text so the admin can either
    // keep typing to replace the placeholder or immediately toggle again.
    requestAnimationFrame(() => {
      textarea.focus();
      const start = before.length + marker.length;
      textarea.setSelectionRange(start, start + selected.length);
    });
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-1 rounded-lg border border-ink/10 bg-surface-off p-1.5">
        {FORMATS.map(({ icon: Icon, label, ...format }) => (
          <button
            key={label}
            type="button"
            onClick={() => applyFormat({ icon: Icon, label, ...format })}
            title={label}
            aria-label={label}
            className="flex h-8 w-8 items-center justify-center rounded-md text-ink-soft transition-colors duration-200 hover:bg-white hover:text-brand-blue hover:shadow-sm"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
        <span className="ml-1 hidden text-xs text-ink-faint sm:inline">
          เลือกข้อความที่ต้องการ แล้วกดปุ่มเพื่อจัดรูปแบบ
        </span>
      </div>
      <textarea
        ref={textareaRef}
        required={required}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={fieldInputClass}
        placeholder={placeholder}
      />
    </div>
  );
}
