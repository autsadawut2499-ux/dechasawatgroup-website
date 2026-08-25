export interface GenerateSiteInputs {
  business_name: string;
  business_type: string;
  color_theme: string;
  user_custom_notes?: string;
  locale?: "th" | "en" | string;
}

function getMenuLabels(locale: string) {
  if (locale === "th") {
    return [
      "หน้าแรก",
      "เกี่ยวกับเรา",
      "บริการ / สินค้า",
      "ผลงาน / โปรเจกต์",
      "ติดต่อเรา",
    ];
  }
  return ["Home", "About Us", "Services / Products", "Portfolio / Projects", "Contact Us"];
}

export function buildGenerateSitePrompt(inputs: GenerateSiteInputs) {
  const notes = inputs.user_custom_notes?.trim() || (inputs.locale === "en" ? "No additional notes" : "ไม่มีข้อมูลเพิ่มเติม");
  const locale = inputs.locale || "th";
  const menuLabels = getMenuLabels(locale);
  const rootUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com";

  return `[System Role & Objective]
You are a world-class Senior Frontend Developer and UI/UX Expert. Your objective is to create a high-quality, modern, and complete single-page website (Single-file HTML) that is fully polished and ready to run in any browser without requiring additional library installations.

[Input Data from User]
- Customer Brand / Business Name (keep exactly as provided, do not translate): ${inputs.business_name}
- Business Type / Concept: ${inputs.business_type}
- Preferred Color Theme: ${inputs.color_theme}
- Additional User Notes / Requirements: ${notes}
- Target Language / Locale: ${locale}

[Mandatory Requirements - Strict Rules]
1. Language and Localization:
   - The user wrote in language/locale "${locale}". Generate the ENTIRE website content in the same natural language, including headings, paragraphs, navigation labels, button text, placeholders and footer. Do NOT translate the brand name "${inputs.business_name}".
   - Ensure the content reads naturally for native speakers. Avoid awkward literal translations.
   - Set the HTML root attribute to: <html lang="${locale}">.

2. 5-Menu Navigation Bar:
   The website must feature a header (Navbar) clearly displaying the 5 main menus in the same language:
   - ${menuLabels[0]}
   - ${menuLabels[1]}
   - ${menuLabels[2]}
   - ${menuLabels[3]}
   - ${menuLabels[4]}
   Every menu item must have functional links or smooth-scrolling behavior to the respective sections.

3. Technology Stack:
   - Use HTML5 and Tailwind CSS (loaded via CDN: <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>) for speed and aesthetics.
   - Use icons from FontAwesome (CDN: https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css) if necessary.
   - All code must be contained within a single file (Single-file HTML: standard <!DOCTYPE html>, <head> containing Tailwind and scripts, and layout within <body>).

4. UI/UX Design:
   - Modern, clean, and professional design tailored to the specified business type: ${inputs.business_type}.
   - Fully responsive design optimized for all screens (Mobile, Tablet, and Desktop).
   - A footer at the bottom of the page containing placeholder social media links, copyright notice for ${inputs.business_name}, and a discreet "Admin" login link.

5. Content:
   - Avoid using "Lorem Ipsum". Write realistic dummy content relevant to the ${inputs.business_type} across all sections, in the target language ${locale}.
   - Include basic interactive JavaScript elements, such as a functional mobile hamburger menu for toggling navigation on small screens.

6. Built-in Admin Editor (No-Code):
   - Add a small padlock icon in the footer labeled "Admin". When clicked, open a simple modal that asks for the owner's phone number.
   - Detect the site slug from the current URL (the subdomain before the root host or the path after /site/). The browser will POST { slug, phone } to ${rootUrl}/api/site-admin/login. If the server responds { ok: true }, the owner is logged in.
   - After a successful login, show a fixed toolbar at the bottom with buttons: "Edit", "Save", "Change image", "Reset". Use labels in the target language ${locale}.
   - Add data-editable="true" to all text elements that the owner should be able to edit: headings, paragraphs, navigation menu labels, button text, footer text and copyright text.
   - Add data-editable-image="true" to every img element.
   - When the owner clicks "Edit", set every element with data-editable="true" to contenteditable="true" and add a dashed border highlight (e.g. border: 2px dashed #3B6EF6). Make img elements with data-editable-image="true" clickable.
   - When the owner clicks a data-editable-image img, show a prompt() asking for a new image URL and update that img's src attribute.
   - When the owner clicks "Save", POST { slug, phone, html: document.documentElement.outerHTML } to ${rootUrl}/api/site-admin/save. If the server returns { ok: true }, show a success message. If it returns an error, show the error message.
   - When the owner clicks "Reset", remove all contenteditable attributes, hide the toolbar and clear the local editor state.
   - Store the entered phone number in localStorage under key "skynine_admin_phone" and the slug under "skynine_admin_slug" so the owner does not need to re-enter them on every visit.
   - Keep the admin toolbar compact, unobtrusive and in the same language as the page.

[Output Format]
Return ONLY the complete HTML code enclosed in a Markdown Code Block (\`\`\`html ... \`\`\`). Do not include any explanations or extra text outside of the code block so that the backend system can automatically parse and save it as the customer's .html file.`;
}
