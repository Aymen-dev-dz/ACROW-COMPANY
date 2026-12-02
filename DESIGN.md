# DESIGN.md — ACROW DZ Design System & Standards

> **Governed by:** `impeccable` 4.12.0 & `taste-skill` 2.5  
> **Brand Authority:** SARL ACROW DZ / ACROW Formwork Technology (Founded 1977)  
> **Primary Surface Mode:** **Persuade** (B2B Engineering & Industrial Heavy Construction)  

---

## 1. Brand Tokens & Color Palette

| Token | Hex | Role | Contrast Ratio |
|---|---|---|---|
| `--primary-red` | `#B00009` | Primary Brand Red, Key Actions, Accents | 5.8:1 on White (Passes AA/AAA) |
| `--accent-red-hover`| `#900007` | Hover & Active state for primary actions | 7.6:1 on White |
| `--navy-deep` | `#1B154A` | Official Corporate Navy (Logo, Headings, Header) | 13.5:1 on White |
| `--navy-surface` | `#0A1128` | Hero Dark Overlay & Footer Obsidian | 16.2:1 against White Text |
| `--text-main` | `#0F172A` | Primary Body Text (Slate 900) | 14.1:1 on White |
| `--text-muted` | `#475569` | Secondary Descriptive Text (Slate 600, NEVER < #64748B) | 5.4:1 on White (Passes AA) |
| `--surface-light` | `#F8FAFC` | Section Alternation Background (Slate 50) | Neutral, Clean |
| `--border-subtle` | `rgba(27, 21, 74, 0.08)` | Structural Card & Divider Borders | Non-distracting |

---

## 2. Typography Hierarchy

* **Primary Font:** `Montserrat`, sans-serif (Weights: 600 SemiBold, 700 Bold, 800 ExtraBold, 900 Black)
* **Body Font:** `Inter`, system-ui, sans-serif (Weights: 400 Regular, 500 Medium, 600 SemiBold)
* **Rules:**
  * **H1 (Hero):** `clamp(2.2rem, 5vw, 3.8rem)`, weight 900, line-height 1.15.
  * **H2 (Section Titles):** `clamp(1.6rem, 3.2vw, 2.4rem)`, weight 800, line-height 1.25.
  * **H3 / H4 (Cards & Blocks):** `1.15rem` to `1.35rem`, weight 700.
  * **Body:** Minimum `14px` (Desktop `15px` - `16px`), line-height 1.6 to 1.7.
  * **Minimum Text Floor:** Absolute floor is `12px` (labels/caps only). **No body text < 12px.**

---

## 3. Elevation & Lighting (Anti-Slop Strict Standards)

* ❌ **BANNED:** Zero-offset chromatic neon glows (`text-shadow: 0 0 35px #cc0000`, `box-shadow: 0 0 25px rgba(204,0,0,0.6)`).
* ❌ **BANNED:** Artificial hairline grid overlays on marketing sections (`background-size: 40px 40px` grid patterns).
* ❌ **BANNED:** Asymmetrical thick left borders on rounded boxes (`border-left: 3px + border-radius: 12px` side-tabs).
* ❌ **BANNED:** Rubbery bounce easing (`cubic-bezier(0.34, 1.56, 0.64, 1)` or bouncing scroll arrows).
* ✅ **STANDARD:** Real neutral elevation:
  * Resting: `box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04);`
  * Hover / Lift: `transform: translateY(-2px); box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.06);`
  * Easing: Exponential smooth deceleration `cubic-bezier(0.16, 1, 0.3, 1)`.

---

## 4. Layout & Content Integrity

1. **Section Structure:** Every major section is self-contained, balanced, and readable.
2. **Visual Truth:** Authentic photography of completed Algerian mega-projects (Sonatrach Alrar, Gara Djebilet, Barrage Oued Ksari, Métro d'Alger, Silos Si Mustapha).
3. **No Broken Visuals:** Every `<img>` has a valid, loaded source or clean vector placeholder.
4. **Header & Navbar:** Fixed height, crystal-clear official SVG vector logo, vertical optical alignment.
