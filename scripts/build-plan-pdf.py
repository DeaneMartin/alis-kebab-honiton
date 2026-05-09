from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.colors import HexColor, black, white
from reportlab.lib.units import mm, cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
from reportlab.platypus.flowables import KeepTogether
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from datetime import date

OUTPUT = "/Users/deanecrabbmac/Desktop/Deane_Project_Automation_Plan.pdf"

# ── Colours ──
BRAND = HexColor("#DC2626")  # brand red
DARK = HexColor("#0F0E0C")
MID = HexColor("#78716C")
CREAM = HexColor("#FAF7F0")
WHITE = white
GREEN = HexColor("#16a34a")
AMBER = HexColor("#d97706")
BLUE = HexColor("#2563eb")

doc = SimpleDocTemplate(OUTPUT, pagesize=A4,
    leftMargin=22*mm, rightMargin=22*mm, topMargin=20*mm, bottomMargin=20*mm)

styles = getSampleStyleSheet()

# ── Custom styles ──
title_style = ParagraphStyle('Title2', parent=styles['Title'],
    fontSize=26, leading=32, textColor=BRAND, spaceAfter=6, fontName='Helvetica-Bold')

subtitle = ParagraphStyle('Sub', parent=styles['Normal'],
    fontSize=11, textColor=MID, spaceAfter=4, fontName='Helvetica')

h1 = ParagraphStyle('H1', parent=styles['Heading1'],
    fontSize=18, leading=22, textColor=DARK, spaceBefore=18, spaceAfter=8, fontName='Helvetica-Bold')

h2 = ParagraphStyle('H2', parent=styles['Heading2'],
    fontSize=14, leading=18, textColor=BRAND, spaceBefore=14, spaceAfter=6, fontName='Helvetica-Bold')

body = ParagraphStyle('B', parent=styles['Normal'],
    fontSize=10, leading=15, textColor=DARK, spaceAfter=6, fontName='Helvetica')

body_small = ParagraphStyle('BS', parent=styles['Normal'],
    fontSize=9, leading=13, textColor=MID, spaceAfter=4, fontName='Helvetica')

bullet = ParagraphStyle('Bul', parent=body, bulletIndent=12, leftIndent=24,
    spaceBefore=1, spaceAfter=1)

tag_green = ParagraphStyle('TG', parent=body_small, textColor=GREEN, fontName='Helvetica-Bold')
tag_amber = ParagraphStyle('TA', parent=body_small, textColor=AMBER, fontName='Helvetica-Bold')
tag_red = ParagraphStyle('TR', parent=body_small, textColor=BRAND, fontName='Helvetica-Bold')

def hr():
    return HRFlowable(width="100%", thickness=0.5, color=MID, spaceAfter=10, spaceBefore=6)

def bullet_item(text):
    return Paragraph(f"•  {text}", bullet)

elements = []

# ═══════════ COVER ═══════════
elements.append(Spacer(1, 50*mm))
elements.append(Paragraph("PROJECT AUTOMATION<br/>&amp; QUALITY PLAN", title_style))
elements.append(Spacer(1, 8*mm))
elements.append(Paragraph(f"Prepared for Deane Crabb  ·  {date.today().strftime('%d %B %Y')}", subtitle))
elements.append(Spacer(1, 6*mm))
elements.append(Paragraph("6 live projects  ·  1 abandoned  ·  Zero repos with CI/CD  ·  Massive automation opportunity", body_small))
elements.append(Spacer(1, 20*mm))

# Summary table
tbl_data = [
    [Paragraph("<b>Project</b>", body), Paragraph("<b>Type</b>", body), Paragraph("<b>Status</b>", body), Paragraph("<b>Priority</b>", body)],
    ["Ali's Kebab House", "Ordering platform", "Code-complete, needs keys", "🔴 Launch"],
    ["Brighton Wills", "n8n automation + site", "Ready, pending DNS", "🔴 Launch"],
    ["QTQT Tourism", "Content platform", "Live, active dev", "🟡 Enhance"],
    ["KEA Brand", "Clothing brand", "Printful only, no store", "🟡 Build store"],
    ["Globe Traveler", "3D globe app", "Prototype", "🟢 Side project"],
    ["Milford Brand", "Asset storage", "Disorganised", "⚪ Organise"],
    ["Queenstown Site", "Early website", "Abandoned", "⚪ Archive"],
]
tbl = Table(tbl_data, colWidths=[100, 130, 130, 80])
tbl.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), BRAND),
    ('TEXTCOLOR', (0,0), (-1,0), WHITE),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
    ('FONTSIZE', (0,0), (-1,-1), 9),
    ('ROWBACKGROUNDS', (0,1), (-1,-1), [CREAM, WHITE]),
    ('GRID', (0,0), (-1,-1), 0.5, HexColor("#e5e5e5")),
    ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ('TOPPADDING', (0,0), (-1,-1), 6),
    ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ('LEFTPADDING', (0,0), (-1,-1), 8),
]))
elements.append(tbl)
elements.append(PageBreak())

# ═══════════ 1. THE BIG PICTURE ═══════════
elements.append(Paragraph("1. THE BIG PICTURE", h1))
elements.append(hr())
elements.append(Paragraph(
    "You have 7 projects across desktop and workspace. Only one has version control. "
    "None have automated testing. None have CI/CD pipelines. Several are missing documented deploy processes. "
    "This plan fixes that — systematically raising quality across every project without slowing you down.",
    body))
elements.append(Spacer(1, 4*mm))

elements.append(Paragraph("The Three Horizons", h2))
elements.append(Paragraph(
    "<b>Horizon 1 — LAUNCH (next 2 weeks):</b> Ali's Kebab go-live. Brighton Wills DNS/production flip. "
    "These are the money-makers. Get them live, get them earning.", body))
elements.append(Paragraph(
    "<b>Horizon 2 — ENHANCE (2-6 weeks):</b> QTQT content automation polish. KEA storefront. "
    "These are growth engines. Scale the content machine, launch the merch.", body))
elements.append(Paragraph(
    "<b>Horizon 3 — SYSTEMATISE (ongoing):</b> Git repos. GitHub Actions CI. Automated tests. "
    "Monitoring. Documentation. This is the infrastructure layer that makes everything else resilient.", body))
elements.append(PageBreak())

# ═══════════ 2. PROJECT-BY-PROJECT ═══════════
elements.append(Paragraph("2. PROJECT-BY-PROJECT PLAN", h1))
elements.append(hr())

# ── Ali's Kebab ──
elements.append(Paragraph("Ali's Kebab House  —  Horizon 1  ·  LAUNCH", h2))
elements.append(Paragraph("Path: <font color='#78716C'>~/.openclaw/workspace/alis-kebab</font>", body_small))
elements.append(Paragraph(
    "Full-featured direct ordering platform. 71 products, Stripe checkout, Resend emails, "
    "Supabase database, chef kitchen display screen. Code-complete. Builds clean at 39 pages. "
    "Needs live keys and domain config to launch.", body))

elements.append(Paragraph("Remaining tasks:", body))
for t in [
    "Stripe live keys (pk_live, sk_live, whsec) from Stripe dashboard",
    "Supabase auth email provider enabled in dashboard (SMTP or built-in)",
    "After first magic-link login → insert auth_id into admin_users table",
    "Domain DNS pointed to Netlify/Vercel",
    "Netlify/Vercel env vars set (all from .env.local)",
    "Stripe webhook endpoint registered → /api/webhooks/stripe",
    "Resend domain verified (aliskebabhoniton.co.uk)",
    "Place test order → verify: payment → webhook → chef screen → email",
]:
    elements.append(bullet_item(t))

elements.append(Spacer(1, 3*mm))
elements.append(Paragraph("Automation wins:", tag_green))
for t in [
    "Chef screen auto-polls every 10s. No manual refresh.",
    "Stripe webhook auto-confirms orders. No manual status updates.",
    "Resend auto-sends confirmation emails on payment success.",
    "Menu management via admin panel — no code changes needed.",
]:
    elements.append(bullet_item(t))

elements.append(PageBreak())

# ── Brighton Wills ──
elements.append(Paragraph("Brighton Wills  —  Horizon 1  ·  LAUNCH", h2))
elements.append(Paragraph("Path: <font color='#78716C'>~/Desktop/Projects/Brighton-Wills</font>", body_small))
elements.append(Paragraph(
    "Sophisticated n8n automation system for a Brighton will-writing service. AI-powered email auto-replies "
    "in Mark's voice (Claude API), lead classification, daily digests, OAuth calendar integration. "
    "Static HTML website (9 iterations, on BW9). Ready — DNS propagation is the last blocker.", body))

elements.append(Paragraph("Remaining tasks:", body))
for t in [
    "DNS records: SPF, DKIM, DMARC for email deliverability",
    "Formidable Forms webhook URL swap to production",
    "Production Safety Gate: confirm dry-run clean → flip to live",
    "Monitor first 48 hours: email deliverability, auto-reply quality, lead routing",
    "Schedule 1-week review call with Mark & Jane",
]:
    elements.append(bullet_item(t))

elements.append(Paragraph("Automation wins:", tag_green))
for t in [
    "Auto-reply AI writes in Mark's voice via Claude API.",
    "5-min override window: human can reply before AI fires.",
    "Lead classification: sensitive cases auto-routed to Jane.",
    "Daily 11am digest: summaries to both mark@ and jane@.",
    "Token-in-URL dashboard: monitor without login.",
]:
    elements.append(bullet_item(t))

elements.append(PageBreak())

# ── QTQT ──
elements.append(Paragraph("QTQT Queenstown Tourism  —  Horizon 2  ·  ENHANCE", h2))
elements.append(Paragraph("Path: <font color='#78716C'>~/Desktop/Projects/QTQT</font>", body_small))
elements.append(Paragraph(
    "Flagship Queenstown tourism platform. Next.js frontend with blog, seasonal guides, activities. "
    "Advanced n8n content automation pipeline (6 workflows: sourcing → drafting → approval → rendering → publishing). "
    "Instagram card rendering (Express + Puppeteer). 523 products via Viator affiliate. "
    "Has git remote (github.com/DeaneMartin/QT.git). Already live.", body))

elements.append(Paragraph("Quality upgrades:", body))
for t in [
    "Add GitHub Actions CI: build check on every push",
    "Add automated tests: smoke test homepage, menu, blog pages",
    "Consolidate sub-projects: merge nz-tourism-platform and queenstowntourism into main QTQT or clearly document split",
    "Add automated broken-link checker to CI",
    "Migrate Queenstown-Site photos into QTQT asset folder, then archive old project",
    "Organise Milford Brand assets into QTQT public/assets directory",
    "Add Prettier + ESLint pre-commit hooks",
    "Document n8n workflow architecture in project README",
]:
    elements.append(bullet_item(t))

elements.append(Paragraph("Automation wins:", tag_green))
for t in [
    "n8n pipeline: content sourcing → AI drafting → approval → card generation → Instagram post. Fully automated.",
    "Content calendar in SQL — plan 30 days ahead.",
    "Viator affiliate auto-populates product data.",
]:
    elements.append(bullet_item(t))

elements.append(PageBreak())

# ── KEA Brand ──
elements.append(Paragraph("KEA Brand  —  Horizon 2  ·  BUILD STORE", h2))
elements.append(Paragraph("Path: <font color='#78716C'>~/.openclaw/workspace/brand</font>", body_small))
elements.append(Paragraph(
    "NZ lifestyle clothing brand. Complete brand bible, visual identity, 26 products live on Printful. "
    "Professional logo (v9), 5-colour palette, 4 product collections. No customer-facing store yet — "
    "products exist only in Printful dashboard.", body))

elements.append(Paragraph("Storefront build:", body))
for t in [
    "Build Next.js storefront: product grid, collection pages, cart, Printful API checkout",
    "Add to queenstowntourism.com as /shop or standalone kea.co.nz",
    "Wire Printful webhook for order fulfillment automation",
    "Build Instagram-ready product card generator (reuse QTQT card renderer)",
    "Set up Shopify or custom Stripe checkout for NZ/AU/UK markets",
    "Instagram account creation + content calendar",
]:
    elements.append(bullet_item(t))

# ── Globe Traveler ──
elements.append(Paragraph("Globe Traveler  —  Horizon 3  ·  SIDE PROJECT", h2))
elements.append(Paragraph("Path: <font color='#78716C'>~/Desktop/Projects/Globe-Traveler</font>", body_small))
elements.append(Paragraph(
    "Interactive 3D globe travel visualization. React + Vite + TypeScript + Three.js. "
    "Clean component architecture. No git, no tests, no deployment. Prototype stage.", body))
for t in [
    "Init git repo and push to GitHub",
    "Add README with run instructions",
    "Deploy to Netlify (static Vite build — instant)",
    "Share link: your travel log on a 3D globe",
]:
    elements.append(bullet_item(t))

elements.append(PageBreak())

# ═══════════ 3. AUTOMATION ARCHITECTURE ═══════════
elements.append(Paragraph("3. CROSS-PROJECT AUTOMATION", h1))
elements.append(hr())
elements.append(Paragraph(
    "Every project shares the same technical DNA: Next.js/React, Supabase, Tailwind, Netlify, Stripe, Resend. "
    "This means automation scripts are reusable. Build once, use everywhere.", body))

elements.append(Paragraph("Standard Toolkit (apply to every project):", h2))

toolkit = [
    ["Layer", "Tool", "What it does"],
    ["Version control", "Git + GitHub", "Every project gets a repo. Backup. History. Collaboration."],
    ["CI/CD", "GitHub Actions", "Build check on push. Lint. Type check. Tests. Auto-deploy to Netlify."],
    ["Testing", "Vitest + Playwright", "Unit tests for utils. E2E smoke tests for critical flows."],
    ["Code quality", "Prettier + ESLint", "Consistent formatting. Catch bugs before commit."],
    ["Monitoring", "Netlify Analytics", "Traffic, errors, performance. Know when things break."],
    ["Secrets", ".env → Netlify env vars", "Never commit keys. Inject at deploy time."],
    ["Backup", "GitHub + Supabase backups", "Code in git. DB has point-in-time recovery (Supabase Pro)."],
]
tbl2 = Table(toolkit, colWidths=[55, 75, 340])
tbl2.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), DARK),
    ('TEXTCOLOR', (0,0), (-1,0), WHITE),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
    ('FONTSIZE', (0,0), (-1,-1), 9),
    ('ROWBACKGROUNDS', (0,1), (-1,-1), [CREAM, WHITE]),
    ('GRID', (0,0), (-1,-1), 0.5, HexColor("#e5e5e5")),
    ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ('TOPPADDING', (0,0), (-1,-1), 6),
    ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ('LEFTPADDING', (0,0), (-1,-1), 8),
]))
elements.append(tbl2)
elements.append(Spacer(1, 6*mm))

elements.append(Paragraph("Shared automation scripts:", h2))
for t in [
    "<b>smoke-test.mjs</b> — Hit homepage, menu, chef, admin. Report 200/404/500. Already exists in alis-kebab. Port to QTQT, Brighton, KEA.",
    "<b>validate-images.mjs</b> — Scan all product images for broken links. Already in alis-kebab. Port everywhere.",
    "<b>content-pipeline</b> — QTQT's n8n workflow (source → draft → approve → render → publish). Reuse for KEA Instagram cards.",
    "<b>deploy-check.sh</b> — Run build, check for errors, report. Standard across all projects.",
]:
    elements.append(bullet_item(t))

elements.append(PageBreak())

# ═══════════ 4. BUILD ORDER ═══════════
elements.append(Paragraph("4. BUILD ORDER — ONE BY ONE", h1))
elements.append(hr())

build_order = [
    ["#", "Project", "Estimated time", "Deliverable"],
    ["1", "Ali's Kebab — Go Live", "1 session", "Domain live, Stripe accepting payments, chef screen in kitchen"],
    ["2", "Brighton Wills — Launch", "1 session", "DNS propagated, n8n live, AI emails responding"],
    ["3", "GitHub repos for all", "1 session", "alis-kebab, Brighton-Wills, Globe-Traveler on GitHub with CI"],
    ["4", "QTQT — CI + tests", "1 session", "GitHub Actions build check, smoke tests, lint pre-commit"],
    ["5", "QTQT — asset cleanup", "1 session", "Merge Milford Brand + Queenstown Site assets, archive dead projects"],
    ["6", "KEA — storefront", "2-3 sessions", "Product grid, cart, Printful checkout, Instagram cards"],
    ["7", "Globe Traveler — deploy", "1 session", "Git repo, README, deploy to Netlify"],
]
tbl3 = Table(build_order, colWidths=[20, 140, 80, 230])
tbl3.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), BRAND),
    ('TEXTCOLOR', (0,0), (-1,0), WHITE),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
    ('FONTSIZE', (0,0), (-1,-1), 9),
    ('ROWBACKGROUNDS', (0,1), (-1,-1), [CREAM, WHITE]),
    ('GRID', (0,0), (-1,-1), 0.5, HexColor("#e5e5e5")),
    ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ('TOPPADDING', (0,0), (-1,-1), 7),
    ('BOTTOMPADDING', (0,0), (-1,-1), 7),
    ('LEFTPADDING', (0,0), (-1,-1), 8),
]))
elements.append(tbl3)
elements.append(Spacer(1, 8*mm))

elements.append(Paragraph("Immediate next action:", h2))
elements.append(Paragraph(
    "Step 1: Get Ali's Kebab live. That's the project in front of us right now. "
    "Stripe keys → domain config → test order → done. Everything else queues behind it.", body))
elements.append(Paragraph(
    "Step 2: Brighton Wills DNS. A 15-minute session to unblock Mark & Jane's launch. "
    "Then we come back for the systematic quality upgrades across all projects.", body))

elements.append(PageBreak())

# ═══════════ 5. QUALITY STANDARDS ═══════════
elements.append(Paragraph("5. QUALITY STANDARDS FOR EVERY PROJECT", h1))
elements.append(hr())

standards = [
    ["Standard", "Status"],
    ["Git repository with README", "Only QTQT has this. Fix for all others."],
    ["CI/CD pipeline (build check on push)", "None have this. Add GitHub Actions."],
    ["Automated smoke tests", "alis-kebab has the script. Port to QTQT, Brighton."],
    [".gitignore excluding .env and node_modules", "alis-kebab has it. Verify others."],
    ["Prettier + ESLint configured", "alis-kebab has ESLint. Add Prettier to all."],
    ["Deploy documentation (LAUNCH-CHECKLIST.md)", "alis-kebab has it. Create for Brighton, QTQT."],
    ["Environment variables documented (.env.example)", "alis-kebab has it. QTQT has it. Add to Brighton."],
    ["No hardcoded secrets in codebase", "✅ Good. Keys are in .env.local across all projects."],
    ["Database migrations tracked in git", "alis-kebab has it. Not applicable to others."],
    ["Regular automated backups", "GitHub = code backup. Supabase Pro = DB backup."],
]
tbl4 = Table(standards, colWidths=[180, 290])
tbl4.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), DARK),
    ('TEXTCOLOR', (0,0), (-1,0), WHITE),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
    ('FONTSIZE', (0,0), (-1,-1), 9),
    ('ROWBACKGROUNDS', (0,1), (-1,-1), [CREAM, WHITE]),
    ('GRID', (0,0), (-1,-1), 0.5, HexColor("#e5e5e5")),
    ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ('TOPPADDING', (0,0), (-1,-1), 7),
    ('BOTTOMPADDING', (0,0), (-1,-1), 7),
    ('LEFTPADDING', (0,0), (-1,-1), 8),
]))
elements.append(tbl4)
elements.append(Spacer(1, 12*mm))

elements.append(Paragraph(
    "<i>Generated by Hermes Agent for Deane Crabb. This is a living document — "
    "update as projects ship and priorities shift.</i>", body_small))

# ── Build ──
doc.build(elements)
print(f"✅ Saved: {OUTPUT}")
