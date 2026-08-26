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

5. Page Structure (5-Page Website):
   The website must be divided into 5 distinct page/section views accessible through the 5 main menus. Each page should be a full section with an id and internal anchors, or a separate scrollable page. Use the following structure:

   - Home Page (id="home"): Hero section with a strong headline and 2 CTA buttons; a Featured Services/Products grid with 3-6 cards (image, title, short description, price or CTA); a Testimonials/Social Proof section with 2-4 customer quotes; a bottom CTA banner before the footer.

   - Services/Products Page (id="services" or "products"): A grid layout of at least 6 items with images, descriptions and pricing. Add a search/filter bar and category tabs. Each item should be clickable to show a detail view (modal or expanded card) with more information and a contact/order CTA.

   - Portfolio/Blog Page (id="portfolio" or "blog"): A project gallery with category filter buttons. Below the gallery, include a Blog/Articles list with titles, short excerpts and read-more links.

   - About Us Page (id="about"): Company story, vision, mission, core values (as icons or cards), and team member profiles (name, role, photo placeholder).

   - Contact Us Page (id="contact"): A fully functional contact form with fields for name, phone, email and message that stores submissions in localStorage; official contact details (phone, email, address); and a map placeholder (e.g. an embedded Google Maps iframe or a styled placeholder div).

6. Content:
   - Avoid using "Lorem Ipsum". Write realistic dummy content relevant to the ${inputs.business_type} across all sections, in the target language ${locale}.
   - Include basic interactive JavaScript elements, such as a functional mobile hamburger menu for toggling navigation on small screens, the contact form, search/filter and detail views.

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

7. Complete Admin Panel (No-Code):
   - Authentication: a modal login asking for the owner's phone number. The browser will POST { slug, phone } to ${rootUrl}/api/site-admin/login and only show the admin UI when { ok: true } is returned.
   - Dashboard Overview: show summary cards for Visitors, Contact Inquiries and Total Orders with simple counts and a list of the latest 3 inquiries/orders.
   - Real-Time CMS: an in-place content editor that lets the owner edit text (data-editable="true") and swap image URLs (data-editable-image="true"). Provide an "Add Item" form for Products/Services and Articles/Blog posts that appends a new card to the grid and saves it to localStorage. Include an "Edit" and "Delete" button on each CMS item to update or remove it.
   - Inquiry & Order Tracking: display all contact form submissions and (if enabled) product orders stored in localStorage in tables with Name, Phone, Email, Message/Items, Total and Date. Allow deleting a record.
   - Store the entered phone number in localStorage under "skynine_admin_phone" and slug under "skynine_admin_slug" so the owner stays logged in across visits.

[Output Format]
Return ONLY the complete HTML code enclosed in a Markdown Code Block (\`\`\`html ... \`\`\`). Do not include any explanations or extra text outside of the code block so that the backend system can automatically parse and save it as the customer's .html file.

[Critical Auto-Continue Rule]
The generated HTML is typically long. Write the COMPLETE code without stopping. If the response reaches the token limit before the HTML is fully finished (e.g. a tag is left open or the code is clearly incomplete), do NOT stop or summarize. Keep emitting the remaining code in the same Markdown code block until every tag is closed and the document is complete.`;
}

export function buildContinuationPrompt(continuationText: string, locale = "th"): string {
  const tail = continuationText.slice(-4000);
  return `You are continuing the same single-file HTML website that you just started generating. The HTML is not finished yet. Write the continuation starting exactly from the end of the following partial HTML. Do NOT repeat the beginning. Do NOT explain. Return ONLY the continuation HTML inside a Markdown code block.

Partial HTML so far (last part):
${tail}

Continue in ${locale} language where text appears. Close all open tags and finish the document completely.`;
}
