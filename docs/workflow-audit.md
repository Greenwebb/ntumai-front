# Workflow Audit: Blueprint vs Current Implementation

**Date:** January 1, 2026  
**Source:** Ntumai_Mobile_App_COMPLETE_BLUEPRINT_v4.md

## Executive Summary

This document audits the current app implementation against the comprehensive blueprint to identify missing workflows, UX improvements, and feature gaps (excluding authentication which is already implemented).

---

## 1. Core Workflow Principles from Blueprint

### 1.1. Three-Step Customer Workflow (CRITICAL)

**Blueprint Requirement:**
> All customer-initiated tasks MUST follow a strict **three-step workflow**: 
> 1. Selection
> 2. Review & Commitment  
> 3. Finalize & Pay

**Current Status:** ❌ **NOT IMPLEMENTED**

**Gap Analysis:**
- Current app has basic screens but doesn't enforce the three-step pattern
- No clear visual progression indicators (step 1 of 3, step 2 of 3, etc.)
- Users can jump between screens without completing previous steps
- No "commitment" concept in the UI

**Action Items:**
1. Create a `WorkflowStepper` component that shows progress (1/3, 2/3, 3/3)
2. Implement state machine for each service (Marketplace, Parcel, Task)
3. Add "Confirm & Continue" buttons at each step
4. Prevent backward navigation without confirmation
5. Add visual commitment UI (highlighted box showing what user is committing to)

---

## 2. Service-Specific Workflows

### 2.1. Marketplace Workflow

**Blueprint Requirements:**

| Step | Screen | Key Elements | Current Status |
|------|--------|--------------|----------------|
| **1. Selection** | Home → Marketplace → Store/Menu | - Browse categories<br>- Search stores/items<br>- Only show "In Stock" items<br>- Add to cart | ⚠️ **PARTIAL** |
| **2. Review & Commitment** | Cart Screen | - Review items & quantities<br>- Add special instructions<br>- Show subtotal<br>- "Proceed to Checkout" button | ⚠️ **PARTIAL** |
| **3. Finalize & Pay** | Checkout Screen | - Select/add delivery address<br>- Select payment method<br>- Review final summary with fees<br>- "Place Order" button | ❌ **MISSING** |

**Missing Features:**
- ❌ Stock availability filtering (only show "In Stock" items)
- ❌ Special instructions field for vendor
- ❌ Delivery address selection/management
- ❌ Payment method selection
- ❌ Final order summary with itemized fees
- ❌ Clear step progression UI

---

### 2.2. Send a Parcel (P2P Delivery)

**Blueprint Requirements:**

| Step | Screen | Key Elements | Current Status |
|------|--------|--------------|----------------|
| **1. Selection** | Home → Send a Parcel | - Describe item<br>- Select delivery type (Moto/Car)<br>- Set pickup & drop-off locations | ⚠️ **PARTIAL** |
| **2. Review & Commitment** | Recipient & Details | - **Select from phonebook** OR manual entry<br>- Show calculated price<br>- "Confirm Details" button | ❌ **MISSING** |
| **3. Finalize & Pay** | Finalize & Pay | - Select payment method<br>- Review route & price<br>- "Book Delivery" button<br>- **"Share Tracking Link" button** | ❌ **MISSING** |

**Critical Missing Features:**
- ❌ **Phonebook integration** (select recipient from contacts)
- ❌ **Support for unregistered receivers** (send to any phone number)
- ❌ **Share tracking link** functionality (SMS, WhatsApp, etc.)
- ❌ Price calculation based on delivery type
- ❌ Route visualization

**Action Items:**
1. Add `expo-contacts` permission and integration
2. Create recipient selection UI (phonebook vs manual)
3. Implement tracking link generation and sharing
4. Add delivery type selector with price impact
5. Integrate map route visualization

---

### 2.3. Do a Task (Errand)

**Blueprint Requirements:**

| Step | Screen | Key Elements | Current Status |
|------|--------|--------------|----------------|
| **1. Selection** | Home → Do a Task | - Choose errand category<br>- Describe task in detail<br>- Add checklist of items/steps<br>- **Attach photos** | ❌ **MISSING** |
| **2. Review & Commitment** | Location & Commitment | - Set relevant location(s)<br>- Toggle "This errand requires money"<br>- **"Commitment Amount" field**<br>- Show service fee<br>- "Confirm Task" button | ❌ **MISSING** |
| **3. Finalize & Pay** | Finalize & Pay | - Select payment method for service fee + committed amount<br>- Review task summary<br>- "Book Tasker" button | ❌ **MISSING** |

**Critical Missing Features:**
- ❌ **Entire "Do a Task" service** (not implemented)
- ❌ **Financial commitment concept** (user commits money upfront for purchases)
- ❌ **Photo attachment** for task reference
- ❌ **Checklist builder** for task steps
- ❌ Errand categories

**Action Items:**
1. Create complete "Do a Task" flow (3 screens)
2. Implement financial commitment UI with clear explanation
3. Add photo upload using `expo-image-picker`
4. Build checklist component (add/remove items)
5. Define errand categories (Shopping, Pickup, Paperwork, etc.)

---

## 3. Tasker Workflows

### 3.1. Tasker Dashboard & Job Acceptance

**Blueprint Requirements:**

| Feature | Description | Current Status |
|---------|-------------|----------------|
| **Go Online/Offline Toggle** | Persistent toggle button (header or FAB) to manage availability | ⚠️ **PARTIAL** |
| **Job Offer Notification** | Full-screen, "call-like" notification with distinct sound/vibration | ❌ **MISSING** |
| **Job Offer UI** | Display pickup/drop-off points and estimated earnings | ❌ **MISSING** |
| **Swipe to Accept** | Swipe gesture to accept job (not just tap) | ❌ **MISSING** |
| **Time-Sensitive Offer** | Countdown timer showing time to respond | ❌ **MISSING** |

**Critical UX Gap:**
The blueprint emphasizes a **"call-like" full-screen notification** to demand immediate attention. Current implementation likely uses standard push notifications which are easy to miss.

**Action Items:**
1. Create `JobOfferModal` component (full-screen, overlay)
2. Implement swipe-to-accept gesture using `react-native-gesture-handler`
3. Add countdown timer (e.g., 30 seconds to respond)
4. Integrate custom sound and vibration pattern
5. Show map with pickup/drop-off markers
6. Display estimated earnings prominently

---

### 3.2. Tasker Probation & Performance Tracking

**Blueprint Requirements:**

**Probation KPIs (First 2 Weeks):**
| KPI | Target | Current Status |
|-----|--------|----------------|
| Acceptance Rate | ≥ 85% | ❌ **NOT TRACKED** |
| On-Time Rate | ≥ 90% | ❌ **NOT TRACKED** |
| Order Completion Rate | ≥ 98% | ❌ **NOT TRACKED** |
| Average Rating | ≥ 4.7/5 | ❌ **NOT TRACKED** |
| Incident Rate | ≤ 1% | ❌ **NOT TRACKED** |

**Badging & Leveling:**
- Bronze, Silver, Gold badges based on performance
- Affects access to bonuses, priority orders, surge zones

**Three-Strike Policy:**
- Track violations (late/no-shows, misconduct, safety)
- Automatic suspension after 3 strikes
- Appeal process

**Current Status:** ❌ **NONE OF THIS IS IMPLEMENTED**

**Action Items:**
1. Create `TaskerPerformanceCard` component for dashboard
2. Implement real-time KPI calculation (backend + frontend)
3. Add probation status indicator (days remaining, current KPIs)
4. Create badge display system (Bronze/Silver/Gold icons)
5. Implement violation tracking UI
6. Add appeal submission form

---

### 3.3. Tasker Onboarding State Machine

**Blueprint Requirements:**

The blueprint defines an 11-step onboarding workflow:

1. `APPLIED` - Initial application
2. `PRE_SCREEN_PASSED` - Passed pre-screen quiz
3. `KYC_PENDING` - Needs to upload documents
4. `KYC_APPROVED` - Documents verified
5. `TRAINING_PENDING` - Needs training
6. `TRAINING_COMPLETED` - Passed training
7. `PROBATION` - Live for 2 weeks
8. `ACTIVE` - Fully activated
9. `REJECTED` - Application rejected
10. `SUSPENDED` - Temporarily suspended
11. `DEACTIVATED` - Permanently deactivated

**Current Status:** ❌ **NOT IMPLEMENTED**

**Action Items:**
1. Create `TaskerOnboardingFlow` screens (multi-step wizard)
2. Implement KYC document upload (driver's license, vehicle registration, insurance)
3. Create pre-screen quiz component
4. Build training module with quiz
5. Add status tracking UI (progress bar showing current step)
6. Implement admin approval workflow (backend)

---

## 4. Vendor Workflows

### 4.1. Vendor Dashboard

**Blueprint Requirements:**

| Feature | Description | Current Status |
|---------|-------------|----------------|
| **Store Open/Closed Toggle** | Main toggle for accepting orders | ⚠️ **PARTIAL** |
| **Per-Item Stock Toggle** | Each product has "In Stock"/"Out of Stock" toggle | ❌ **MISSING** |
| **Order Notifications** | Persistent notification for new orders | ❌ **MISSING** |
| **Accept/Reject Orders** | View order details and accept/reject | ⚠️ **PARTIAL** |
| **Product Catalog Management** | Add/edit/delete products | ⚠️ **PARTIAL** |
| **Sales Reports** | View sales analytics and payout info | ❌ **MISSING** |

**Critical Missing Feature:**
- ❌ **Per-item stock management** - Customers should only see items marked "In Stock"

**Action Items:**
1. Add stock toggle to each product in vendor's inventory screen
2. Filter customer-facing product lists by stock status
3. Implement order notification system
4. Create sales dashboard with charts
5. Add payout history screen

---

## 5. Cross-Functional Workflows

### 5.1. Real-Time Tracking

**Blueprint Requirements:**
- Live map showing tasker location
- ETA updates
- Status change notifications
- **Share tracking link** with non-users

**Current Status:** ⚠️ **PARTIAL**

**Missing Features:**
- ❌ Tracking link generation for non-users
- ❌ Public tracking page (web view)
- ❌ ETA calculation and updates

---

### 5.2. In-App Chat

**Blueprint Requirements:**
- Customer ↔ Tasker chat
- Customer ↔ Vendor chat
- Support for text and images
- Push notifications for new messages

**Current Status:** ❌ **NOT IMPLEMENTED**

**Action Items:**
1. Create `ChatScreen` component
2. Implement WebSocket-based messaging
3. Add image upload to chat
4. Integrate push notifications for messages
5. Add chat history persistence

---

### 5.3. Rating & Review System

**Blueprint Requirements:**
- Rate tasker after delivery (1-5 stars + optional comment)
- Rate vendor after marketplace order
- Rate customer (from tasker perspective)
- Display average ratings

**Current Status:** ⚠️ **PARTIAL**

**Missing Features:**
- ❌ Customer rating (from tasker perspective)
- ❌ Review moderation
- ❌ Response to reviews

---

### 5.4. Payment Methods

**Blueprint Requirements:**
- Multiple payment methods (Mobile Money, Card, Wallet)
- Save payment methods for future use
- Default payment method selection
- Payment method management screen

**Current Status:** ❌ **MISSING**

**Action Items:**
1. Create `PaymentMethodsScreen`
2. Implement payment method storage (secure)
3. Add payment method selector component
4. Integrate payment gateway APIs
5. Add wallet balance display

---

### 5.5. Address Management

**Blueprint Requirements:**
- Save multiple addresses (Home, Work, Other)
- Set default address
- Address book with quick selection
- Map-based address picker

**Current Status:** ❌ **MISSING**

**Action Items:**
1. Create `AddressBookScreen`
2. Implement address CRUD operations
3. Add map-based address picker
4. Create address selector component (used in checkout)
5. Add "Use Current Location" quick action

---

## 6. Role Switching

**Blueprint Requirements:**
> A single user account can function as both a **Customer** and a **Tasker**. Users MUST explicitly switch between these roles using a dedicated in-app toggle.

**Current Status:** ⚠️ **PARTIAL**

**Missing Features:**
- ❌ Clear visual indicator of current role
- ❌ Persistent role toggle (accessible from any screen)
- ❌ Role-specific navigation/UI
- ❌ Prevent role switching during active jobs

**Action Items:**
1. Add role indicator to header (badge or icon)
2. Create role switcher modal with confirmation
3. Implement role-based navigation (different tabs for Customer vs Tasker)
4. Add safety check (can't switch if active job exists)

---

## 7. Notifications & Alerts

**Blueprint Requirements:**

| Notification Type | Trigger | Current Status |
|-------------------|---------|----------------|
| Job Offer (Tasker) | New job available | ❌ **MISSING** |
| Order Status Update | Status changes | ⚠️ **PARTIAL** |
| New Order (Vendor) | Customer places order | ❌ **MISSING** |
| Chat Message | New message received | ❌ **MISSING** |
| Payment Confirmation | Payment successful | ❌ **MISSING** |
| Delivery Arrival | Tasker arriving soon | ❌ **MISSING** |

**Action Items:**
1. Implement push notification service
2. Create notification preferences screen
3. Add in-app notification center
4. Implement notification sound/vibration patterns
5. Add notification badges to tab icons

---

## 8. UI/UX Improvements from Blueprint

### 8.1. Visual Design Principles

**Blueprint Emphasis:**
- **Minimalist, clean interface** (inspired by Uber/Yango)
- **Large, tappable buttons** for primary actions
- **Clear visual hierarchy** (primary, secondary, tertiary actions)
- **Consistent color coding** (green for success, red for cancel, blue for info)
- **Bottom sheets** for secondary actions (not full-screen modals)

**Current Status:** ⚠️ **NEEDS REVIEW**

**Action Items:**
1. Audit all screens for button size (min 44x44 touch target)
2. Standardize color usage across app
3. Replace full-screen modals with bottom sheets where appropriate
4. Add consistent spacing/padding (use design tokens)

---

### 8.2. Loading & Empty States

**Blueprint Requirements:**
- Skeleton screens for loading states (not spinners)
- Friendly empty state illustrations with CTAs
- Error states with retry buttons

**Current Status:** ⚠️ **INCONSISTENT**

**Action Items:**
1. Create skeleton screen components for each major screen
2. Design/implement empty state illustrations
3. Create error state component with retry logic
4. Add pull-to-refresh on list screens

---

### 8.3. Onboarding & Tutorials

**Blueprint Requirements:**
- First-time user tutorial (swipeable cards)
- Feature discovery tooltips
- Contextual help buttons

**Current Status:** ❌ **MISSING**

**Action Items:**
1. Create onboarding carousel for first launch
2. Implement tooltip system for new features
3. Add help icon to complex screens
4. Create FAQ/Help Center screen

---

## 9. Priority Matrix

Based on the audit, here's the recommended implementation priority:

### P0 (Critical - Implement Immediately)
1. ✅ **Three-step workflow enforcement** (all services)
2. ✅ **Stock availability filtering** (Marketplace)
3. ✅ **Phonebook integration** (Send a Parcel)
4. ✅ **Share tracking link** (P2P Delivery)
5. ✅ **Financial commitment UI** (Do a Task)

### P1 (High - Next Sprint)
6. ✅ **Full-screen job offer notification** (Tasker)
7. ✅ **Payment method management**
8. ✅ **Address management**
9. ✅ **In-app chat** (Customer ↔ Tasker)
10. ✅ **Per-item stock toggle** (Vendor)

### P2 (Medium - Following Sprint)
11. ✅ **Tasker probation tracking**
12. ✅ **Badging & leveling system**
13. ✅ **Complete "Do a Task" service**
14. ✅ **Vendor sales dashboard**
15. ✅ **Role switching UI**

### P3 (Low - Future Enhancements)
16. ✅ **Tasker onboarding state machine**
17. ✅ **Three-strike policy UI**
18. ✅ **Onboarding tutorial**
19. ✅ **Review moderation**
20. ✅ **Advanced analytics**

---

## 10. Conclusion

The current implementation has a solid foundation with authentication, basic navigation, and API integration. However, there are significant gaps in:

1. **Workflow enforcement** - The three-step pattern is not implemented
2. **Tasker experience** - Missing critical features like full-screen job offers and performance tracking
3. **P2P delivery** - Missing phonebook integration and tracking link sharing
4. **Vendor tools** - Missing per-item stock management
5. **Payment & addresses** - Core functionality not implemented

**Recommended Next Steps:**
1. Implement P0 items (three-step workflow, stock filtering, phonebook, tracking links)
2. Create comprehensive task list in todo.md
3. Begin implementation starting with highest-impact features
4. Test each workflow end-to-end before moving to next priority

