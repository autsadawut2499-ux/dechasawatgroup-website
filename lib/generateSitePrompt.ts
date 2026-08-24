export interface GenerateSiteInputs {
  business_name: string;
  business_type: string;
  color_theme: string;
  user_custom_notes?: string;
}

export function buildGenerateSitePrompt(inputs: GenerateSiteInputs) {
  const notes = inputs.user_custom_notes?.trim() || "ไม่มีข้อมูลเพิ่มเติม";

  return `[System Role & Objective]
You are a world-class Senior Frontend Developer and UI/UX Expert. Your objective is to create a high-quality, modern, and complete single-page website (Single-file HTML) that is fully polished and ready to run in any browser without requiring additional library installations.

[Input Data from User]
- Customer Brand / Business Name: ${inputs.business_name}
- Business Type / Concept: ${inputs.business_type}
- Preferred Color Theme: ${inputs.color_theme}
- Additional User Notes / Requirements: ${notes}

[Mandatory Requirements - Strict Rules]
1. 5-Menu Navigation Bar:
   The website must feature a header (Navbar) clearly displaying the 5 main menus:
   - Home
   - About Us
   - Services / Products
   - Portfolio / Projects
   - Contact Us
   Every menu item must have functional links or smooth-scrolling behavior to the respective sections.

2. Technology Stack:
   - Use HTML5 and Tailwind CSS (loaded via CDN: <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>) for speed and aesthetics.
   - Use icons from FontAwesome (CDN: https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css) if necessary.
   - All code must be contained within a single file (Single-file HTML: standard <!DOCTYPE html>, <head> containing Tailwind and scripts, and layout within <body>).

3. UI/UX Design:
   - Modern, clean, and professional design tailored to the specified business type: ${inputs.business_type}.
   - Fully responsive design optimized for all screens (Mobile, Tablet, and Desktop).
   - A footer at the bottom of the page containing placeholder social media links and copyright notice for ${inputs.business_name}.

4. Content:
   - Avoid using "Lorem Ipsum". Write realistic dummy content relevant to the ${inputs.business_type} across all sections.
   - Include basic interactive JavaScript elements, such as a functional mobile hamburger menu for toggling navigation on small screens.

[Output Format]
Return ONLY the complete HTML code enclosed in a Markdown Code Block (\`\`\`html ... \`\`\`). Do not include any explanations or extra text outside of the code block so that the backend system can automatically parse and save it as the customer's .html file.`;
}
