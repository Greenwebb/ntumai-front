# Pricing Display Audit - Blueprint vs Current Implementation

## Blueprint Requirements Summary

### Customer View (What Customers See)
**Case A: Delivery Only (No Purchase)**
- Show: **Delivery cost only** (e.g., K50)
- Customer pays K50 to tasker
- **NO breakdown of platform fees shown**

**Case B: Marketplace Order (Food/Items)**
- Show: **One combined total**
  - Food/item price: K150
  - Delivery: K50
  - **Total shown: K200**
- Customer pays K200 to tasker
- **👉 Customers NEVER see platform fees or commissions**

### Vendor View (What Vendors See)
- Vendors see: **Selling prices only, NOT delivery fees**
- When order completed:
  - Items sold
  - Selling amount (gross)
  - Amount reflects in vendor wallet
- **Platform commission deducted automatically in background**
- Example:
  - Item price: K150
  - Vendor wallet shows: K150 (gross sale)
  - Platform deducts commission: K30 (in background)
  - Vendor withdrawable balance: K120
- **👉 Vendors never handle delivery money**

### Tasker View (What Taskers See)
- Taskers see:
  - Delivery amount to collect
  - Delivery destination and distance
- After delivery:
  - Customer pays tasker directly
  - **Platform fee deducted from tasker float automatically**
- Tasker wallet shows:
  - Completed deliveries
  - Float balance
  - **Deductions per delivery (transparent)**

---

## Current Implementation Analysis

### ✅ What We Got Right

1. **Marketplace Checkout** - Shows combined total (items + delivery)
2. **Send Parcel** - Shows single delivery price
3. **Tasker Earnings Dashboard** - Shows breakdown of base, tips, bonuses, deductions

### ❌ What Needs Fixing

#### 1. **Customer Checkout Screens**
**Current Issue:** Some screens show fee breakdowns (subtotal, delivery fee, service fee, etc.)

**Blueprint Requirement:** Show ONLY the final total amount

**Affected Screens:**
- `app/(customer)/CheckoutScreen.tsx` - May show fee breakdown
- `app/(customer)/Cart.tsx` - May show subtotal + fees separately
- `app/(customer)/SendParcelScreen.tsx` - Pricing step may show breakdown

**Fix Required:**
- Remove all fee breakdown displays
- Show only: **"Total: K200"** (or "Delivery Cost: K50" for delivery-only)
- Hide platform fees, service fees, commission details

#### 2. **Vendor Wallet/Dashboard**
**Current Issue:** Unknown - need to check if vendor sees commission deductions upfront

**Blueprint Requirement:** 
- Show gross sale amount in wallet
- Deduct commission silently in background
- Show "Withdrawable Balance" separately

**Affected Screens:**
- `app/(vendor)/VendorDashboard.tsx`
- Vendor earnings/wallet screen (if exists)

**Fix Required:**
- Display: "Total Sales: K150" (gross)
- Display: "Available to Withdraw: K120" (after commission)
- Do NOT show "Commission: -K30" prominently

#### 3. **Tasker Float Wallet**
**Current Status:** ✅ Already shows deductions clearly in EarningsDashboardScreen

**Blueprint Requirement:** Show float balance and deductions per delivery

**No changes needed** - current implementation matches blueprint

#### 4. **Order Confirmation/Receipt**
**Current Issue:** Unknown - need to check if receipts show fee breakdown

**Blueprint Requirement:** Show only what customer paid

**Fix Required:**
- Order receipt should show:
  - Items purchased
  - Delivery cost
  - **Total paid**
- Do NOT show platform fees or commission

---

## Required UI Changes Summary

### Priority 1: Customer-Facing Screens
1. **CheckoutScreen.tsx**
   - Remove: Subtotal, Delivery Fee, Service Fee rows
   - Show: **Total Amount: K200** (single line)

2. **Cart.tsx**
   - Simplify pricing display
   - Show: Items total + Delivery = Grand Total

3. **SendParcelScreen.tsx** (Pricing Step)
   - Show: **Delivery Cost: K50** (single line)
   - Remove any fee breakdowns

4. **OrderConfirmation/Receipt**
   - Show: Items, Delivery, Total
   - Hide: Platform fees, commission

### Priority 2: Vendor Screens
5. **VendorDashboard.tsx**
   - Show: "Total Sales" (gross)
   - Show: "Available Balance" (net after commission)
   - Deduct commission silently

6. **Vendor Order Details**
   - Show: Items sold, selling price
   - Do NOT show delivery fees (tasker handles that)

### Priority 3: Tasker Screens (Already Good)
7. **EarningsDashboardScreen.tsx** ✅
   - Already shows breakdown correctly
   - Keep current implementation

---

## Implementation Plan

1. **Audit all checkout/payment screens** - Find where fee breakdowns are shown
2. **Update customer checkout UI** - Show only total amounts
3. **Update vendor wallet logic** - Show gross + net, hide commission line item
4. **Update order receipts** - Simplify to show only customer-paid amount
5. **Test all payment flows** - Ensure pricing matches blueprint
6. **Update todo.md** - Track all changes

---

## Key Principle from Blueprint

> **"Customers never see platform fees or commissions."**
> 
> **"Vendors never handle delivery money."**
> 
> **"Taskers see deductions transparently in their float wallet."**

The app should feel simple and trustworthy. Complex fee structures happen in the background.
