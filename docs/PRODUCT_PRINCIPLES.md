# ASSETIFY — Core Product & Design Principles

These three standing principles govern all future UI, content, motion, and feature decisions across ASSETIFY:

1. **Editorial Learning Product, Not a Banking Admin Panel**
   - ASSETIFY is a financial education and decision-support platform.
   - Prioritise warm editorial layouts, visual learning journeys, engaging SVG illustrations, generous whitespace, and clear visual storytelling over dense spreadsheet-style dashboards.
   - Preserve the **TERRAFORM** identity (`#244638` Forest, `#74866A` Sage, `#B86F4B` Terracotta, `#C49A58` Brass, `#D7C6AA` Sand, `#DCE5D8` Mist Sage).

2. **Clarity Over Cleverness (Zero-Manual UX)**
   - A first-time investor should immediately understand what a **SIP Calculator**, **Deal Check**, or **Virtual Sandbox** does from its heading and one-sentence plain-language description.
   - Use progressive disclosure: show the essential question and primary action first; reveal advanced formulas, assumptions, and technical metadata only when requested.
   - Avoid exposing internal database/schema terms in learner-facing UI.

3. **Performance-First Graphics & Motion**
   - Prefer lightweight inline SVG, CSS gradients/transforms, and compressed WebP/AVIF assets over heavy 3D libraries or continuous JS animation loops.
   - Animate only `transform` and `opacity`; never block navigation or delay above-the-fold content for decorative motion.
   - Simplify ambient visuals on mobile (`<= 640px`) and always honour `prefers-reduced-motion`.
