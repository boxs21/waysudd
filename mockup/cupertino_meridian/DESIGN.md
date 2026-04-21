# Design System Strategy: The Luminous Cartographer

## 1. Overview & Creative North Star
This design system is guided by a North Star we call **"The Luminous Cartographer."** It moves beyond the functional utility of a map into the realm of a high-end editorial experience. Inspired by the clarity and precision of Apple Maps, the system prioritizes "Negative Space as Structure." 

By utilizing a "White-on-White" layering philosophy, we break the traditional "boxed" grid. We lean into intentional asymmetry and varying surface depths to guide the eye. The goal is to make the interface feel less like a software tool and more like a physical, illuminated light-box where information floats with effortless grace.

---

### 2. Colors & Tonal Architecture
The palette is rooted in high-chroma accents set against a sophisticated range of cool neutrals. 

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#faf9fe` | The canvas. Used for the widest expanses of the UI. |
| `surface-container-lowest` | `#ffffff` | High-priority floating elements; the "Light Source." |
| `surface-container` | `#eeedf3` | Secondary grouping; provides soft contrast against white. |
| `primary` | `#0058bc` | Actionable intelligence; the "Signal." |
| `secondary` | `#006e28` | Success and growth states. |
| `outline-variant` | `#c1c6d7` | The "Ghost Border" (use with 10-20% opacity). |

#### The "No-Line" Rule
To maintain a premium feel, 1px solid borders are prohibited for sectioning. Definition must be achieved through:
1. **Tonal Shifting:** Place a `surface-container-lowest` (#ffffff) card on a `surface-container-low` (#f4f3f8) background.
2. **The "Glass & Gradient" Rule:** Floating panels should utilize Glassmorphism. Use `surface-container-lowest` with an 80% opacity and a `20px` backdrop-blur. 
3. **Signature Textures:** For primary CTAs, do not use flat color. Apply a subtle linear gradient from `primary` (#0058bc) to `primary-container` (#0070eb) at a 135° angle to give the element "soul" and depth.

---

### 3. Typography: Editorial Clarity
We utilize **Inter** (as the web-accessible equivalent to SF Pro) to create a hierarchy that feels authoritative yet breathable.

*   **Display (Large/Med):** Reserved for high-impact landing moments. Use `display-md` (2.75rem) with `-0.02em` letter spacing to create a tight, editorial look.
*   **Headlines:** `headline-sm` (1.5rem) should be used for major section headers, paired with generous top-padding to let the content breathe.
*   **Body:** `body-lg` (1rem) is the workhorse. Always ensure a line height of at least 1.5 for maximum legibility.
*   **Labels:** `label-sm` (0.6875rem) should be set in All Caps with `+0.05em` tracking when used for metadata or overlines to differentiate from body text.

---

### 4. Elevation & Depth: The Layering Principle
Depth in this system is achieved through **Tonal Layering**, not structural shadows.

*   **Stacking:** Treat the UI as layers of fine paper. A `surface-container-highest` (#e3e2e7) element should only be used for the smallest, most interactive components (like a button toggle) sitting on a lower-tier surface.
*   **Ambient Shadows:** For "floating" navigation or map cards, use a shadow with a `40px` blur and `4%` opacity. The shadow color must be a tinted version of `on-surface` (#1a1b1f), never pure black, to simulate natural ambient light.
*   **The Ghost Border:** If a boundary is required for accessibility, use `outline-variant` (#c1c6d7) at **15% opacity**. It should be felt, not seen.
*   **Corner Radii:** We utilize a signature `xl` (1.5rem / 24px) or `20px` radius for large containers to mimic the friendly, organic feel of modern hardware.

---

### 5. Components

#### Buttons
*   **Primary:** Gradient-filled (`primary` to `primary-container`), `full` (pill) radius, with `on-primary` (#ffffff) text.
*   **Tertiary:** No background or border. Use `primary` text weight `600`. Use only for low-priority actions like "Learn More."

#### Cards & Lists
*   **The Forbidden Divider:** Never use horizontal lines to separate list items. Use `8px` of vertical whitespace or a very subtle background shift on hover/active states using `surface-container-low`.
*   **Cards:** Use `surface-container-lowest` (#ffffff) with a `20px` corner radius. Apply the "Ghost Border" only if the card sits on a white background.

#### Input Fields
*   **Style:** Minimalist. No bottom line. Use a `surface-container` (#eeedf3) background with a `md` (0.75rem) corner radius.
*   **Focus:** Transition the background to `surface-container-lowest` and add a `2px` "Ghost Border" using `primary` at 30% opacity.

#### Floating Action Panels
*   **Style:** These are the hallmark of the "Map" aesthetic. Use Glassmorphism (80% white, 20px blur) and the `xl` corner radius.

---

### 6. Do's and Don'ts

#### Do
*   **Do** use asymmetrical margins. For example, a wider left margin for headlines to create a sophisticated "editorial" feel.
*   **Do** lean into white space. If a layout feels "crowded," remove a border and increase the padding by 8px.
*   **Do** use `primary` sparingly. It is a signal, not a decoration.

#### Don't
*   **Don't** use 100% opaque, high-contrast borders. This breaks the "Luminous" effect.
*   **Don't** use standard "Drop Shadows" (e.g., 0px 2px 4px). They feel dated and "heavy."
*   **Don't** use dividers. If content needs to be separated, use a `surface-container` background block or increased whitespace.