# Ntumai Design Patterns Reference

**Source:** Figma Design - Ntumai Delivery App UI UX

---

## Color Palette

### Primary Colors
| Color | Hex Code | Usage |
|-------|----------|-------|
| **Primary Teal/Green** | `#00BFA6` or `#1ABC9C` | Primary buttons, headers, accents, brand color |
| **Dark Background** | `#1A1A2E` or `#0D0D0D` | Dark mode backgrounds |
| **White** | `#FFFFFF` | Light backgrounds, text on dark |

### Secondary Colors
| Color | Hex Code | Usage |
|-------|----------|-------|
| **Light Teal** | `#E8F8F5` | Success backgrounds, highlights |
| **Green Accent** | `#00C853` | Success states, "Verify" buttons |
| **Red/Coral** | `#FF6B6B` | "doing?" accent text, warnings |

---

## Typography

### Headings
- **Large Title:** Bold, ~28-32px, Dark color
  - Example: "Get Started!", "Congratulations,"
- **Subtitle:** Semi-bold, ~18-22px
  - Example: "Verify to Sign up", "You are ready to start!"

### Body Text
- **Regular:** 14-16px, Gray/Muted color
  - Example: "Enter the code from the sms we sent to"
- **Small/Caption:** 12px, Muted gray
  - Example: "Didn't Receive OTP?"

### Special Text
- **Accent Text:** Coral/Red color for emphasis
  - Example: "doing?" in "What will be doing?"
- **Link Text:** Teal/Primary color
  - Example: "Resend", "Log In"

---

## Component Patterns

### OTP Input
- **Style:** Individual square boxes for each digit
- **Size:** ~48x48px per box
- **Border:** 1px solid border, rounded corners (~8px)
- **Spacing:** 16px gap between boxes
- **Active State:** Primary teal border when focused

### Buttons

#### Primary Button
- **Background:** Primary Teal (`#00BFA6`)
- **Text:** White, Bold, 16px
- **Height:** 52-56px
- **Border Radius:** Full rounded (pill shape) - `rounded-full`
- **Width:** Full width with horizontal padding
- **Example:** "Verify & Continue", "Sign Up", "Continue"

#### Secondary/Outline Button
- **Background:** Transparent or light
- **Border:** 1px solid border
- **Text:** Primary color

#### Social Login Buttons
- **Style:** Icon-only circles
- **Size:** ~44x44px
- **Icons:** Google (G), Facebook (f), Apple ()
- **Spacing:** Centered with "OR" divider above

### Input Fields
- **Style:** Rounded rectangle
- **Height:** 48-52px
- **Border:** 1px solid light gray
- **Border Radius:** 12px
- **Background:** White/Light
- **Icon:** Left-aligned icon (phone, lock)
- **Placeholder:** Gray text

### Cards (Role Selection)
- **Style:** Rounded rectangle with border
- **Border Radius:** 16px
- **Padding:** 16-20px
- **Selected State:** Primary teal border, light teal background
- **Unselected State:** Gray border, white background
- **Content:** Icon + Title + Description

---

## Layout Patterns

### Screen Structure
1. **Status Bar Area:** Standard iOS status bar
2. **Header Section:** 
   - Logo (Ntumai brand) centered
   - OR Large title left-aligned
3. **Content Area:**
   - Generous padding (24px horizontal)
   - Vertical spacing between sections (24-32px)
4. **Bottom Action Area:**
   - Primary CTA button
   - Secondary links below

### Spacing
- **Horizontal Padding:** 24px
- **Vertical Section Gap:** 24-32px
- **Component Internal Padding:** 16px
- **Button Height:** 52-56px

### Header Styles
1. **Brand Header:** Teal background with white "Ntumai" logo
2. **Title Header:** White background with dark title text
3. **Illustration Header:** Teal wave/curve with illustration

---

## Specific Screen Patterns

### OTP Verification Screen
```
┌─────────────────────────┐
│ Status Bar              │
├─────────────────────────┤
│                         │
│ Get Started!            │ ← Large title (teal)
│ Verify to Sign up       │ ← Subtitle (dark)
│                         │
│ Enter the code...       │ ← Description
│ +29097282****2.         │ ← Masked phone
│                         │
│ 02:32                   │ ← Timer (teal)
│                         │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐ │ ← OTP boxes
│ │ 5 │ │ 3 │ │ 6 │ │ 2 │ │
│ └───┘ └───┘ └───┘ └───┘ │
│                         │
│ Didn't Receive? Resend  │ ← Link text
│                         │
│ ┌─────────────────────┐ │
│ │  Verify & Continue  │ │ ← Primary button
│ └─────────────────────┘ │
└─────────────────────────┘
```

### Role Selection Screen
```
┌─────────────────────────┐
│ Status Bar              │
├─────────────────────────┤
│      Ntumai             │ ← Brand logo
├─────────────────────────┤
│ ╭───────────────────╮   │
│ │ Congratulations,  │   │ ← Teal header section
│ │ You are ready...  │   │
│ │                   │   │
│ │ Sanka che!        │   │ ← Greeting
│ │ What will be      │   │
│ │ doing?            │   │ ← Accent color
│ ╰───────────────────╯   │
│                         │
│ ┌─────────┐ ┌─────────┐ │ ← Role cards
│ │ Vendor  │ │ Tasker  │ │
│ │  icon   │ │  icon   │ │
│ │ desc... │ │ desc... │ │
│ └─────────┘ └─────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │     Continue        │ │ ← Primary button
│ └─────────────────────┘ │
└─────────────────────────┘
```

---

## Implementation Notes

### Theme Config Updates Needed
```js
// theme.config.js
const themeColors = {
  primary: { light: '#00BFA6', dark: '#00BFA6' },  // Teal
  background: { light: '#ffffff', dark: '#1A1A2E' },
  surface: { light: '#f5f5f5', dark: '#252542' },
  foreground: { light: '#1A1A2E', dark: '#FFFFFF' },
  muted: { light: '#687076', dark: '#9BA1A6' },
  border: { light: '#E5E7EB', dark: '#334155' },
  success: { light: '#00C853', dark: '#00E676' },
  warning: { light: '#F59E0B', dark: '#FBBF24' },
  error: { light: '#FF6B6B', dark: '#FF8A80' },
  accent: { light: '#FF6B6B', dark: '#FF8A80' },  // Coral accent
};
```

### Button Component Pattern
```tsx
// Primary button style
className="bg-primary rounded-full py-4 px-6 items-center justify-center"

// Text style
className="text-white font-bold text-base"
```

### Card Component Pattern
```tsx
// Role selection card
className={cn(
  "rounded-2xl p-4 border-2",
  selected ? "border-primary bg-primary/10" : "border-border bg-surface"
)}
```


---

## Additional Screen Patterns (from Figma Overview)

### Splash Screens
- **Style:** Full teal/green background
- **Logo:** White "Ntumai" text centered
- **Branding:** Clean, minimal

### Home Screen Patterns
- **Header:** White background with location selector
- **Search Bar:** Rounded, prominent placement
- **Service Cards:** Grid layout with icons
- **Categories:** Horizontal scrollable chips/pills
- **Featured Items:** Card-based with images

### Marketplace Screens
- **Store List:** Card-based with store image, name, rating
- **Product Grid:** 2-column grid with product images
- **Product Card Elements:**
  - Product image (square, rounded corners)
  - Product name
  - Price (bold, primary color)
  - Add to cart button
- **Search:** Top search bar with filter icon

### Cart & Checkout Screens
- **Cart Item:** Horizontal card with image, name, quantity controls, price
- **Quantity Controls:** - / count / + buttons
- **Order Summary:** Itemized list with subtotal, fees, total
- **Checkout Button:** Full-width primary button at bottom

### Edit Profile Screens
- **Profile Image:** Circular, centered at top
- **Edit Icon:** Small camera/edit icon overlay
- **Form Fields:** Stacked input fields
- **Save Button:** Primary button at bottom

---

## Key Design Tokens to Implement

### Colors (Updated from Figma)
```javascript
// theme.config.js - Updated to match Figma
const themeColors = {
  // Primary brand color - Teal/Turquoise
  primary: { light: '#00BFA6', dark: '#00BFA6' },
  
  // Backgrounds
  background: { light: '#FFFFFF', dark: '#1A1A2E' },
  surface: { light: '#F8F9FA', dark: '#252542' },
  
  // Text colors
  foreground: { light: '#1A1A2E', dark: '#FFFFFF' },
  muted: { light: '#6B7280', dark: '#9CA3AF' },
  
  // Borders
  border: { light: '#E5E7EB', dark: '#374151' },
  
  // Status colors
  success: { light: '#00C853', dark: '#00E676' },
  warning: { light: '#FF9800', dark: '#FFB74D' },
  error: { light: '#FF5252', dark: '#FF8A80' },
  
  // Accent (coral/red for emphasis)
  accent: { light: '#FF6B6B', dark: '#FF8A80' },
};
```

### Border Radius Scale
| Token | Value | Usage |
|-------|-------|-------|
| `rounded-lg` | 12px | Input fields, small cards |
| `rounded-xl` | 16px | Cards, containers |
| `rounded-2xl` | 20px | Large cards, modals |
| `rounded-full` | 9999px | Buttons, pills, avatars |

### Spacing Scale
| Token | Value | Usage |
|-------|-------|-------|
| `p-3` | 12px | Small internal padding |
| `p-4` | 16px | Standard padding |
| `p-5` | 20px | Medium padding |
| `p-6` | 24px | Large padding, screen edges |
| `gap-2` | 8px | Tight spacing |
| `gap-3` | 12px | Standard spacing |
| `gap-4` | 16px | Section spacing |

### Button Heights
| Type | Height | Class |
|------|--------|-------|
| Small | 36px | `py-2` |
| Medium | 44px | `py-3` |
| Large | 52px | `py-4` |

### Shadow Styles
```css
/* Card shadow */
shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05)

/* Elevated shadow */
shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1)
```
