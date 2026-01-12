# Ntumai API Integration Documentation

**Base URL:** `https://api.ntumai.com`

**API Documentation:** https://api.ntumai.com/api/docs

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-token>
```

### Authentication Flow

1. **Request OTP**
   - **Endpoint:** `POST /api/v1/auth/request-otp`
   - **Body:** `{ "phone": "+254712345678" }` or `{ "email": "user@example.com" }`
   - **Response:** OTP sent to phone/email

2. **Verify OTP**
   - **Endpoint:** `POST /api/v1/auth/verify-otp`
   - **Body:** `{ "phone": "+254712345678", "otp": "123456" }`
   - **Response:** `{ "accessToken": "...", "refreshToken": "...", "user": {...} }`

3. **Select Role** (during onboarding)
   - **Endpoint:** `POST /api/v1/auth/select-role`
   - **Body:** `{ "role": "CUSTOMER" | "TASKER" | "VENDOR" }`
   - **Requires:** Valid JWT token

4. **Get Current User**
   - **Endpoint:** `GET /api/v1/auth/me`
   - **Requires:** Valid JWT token
   - **Response:** Current user information

## User Roles

- **CUSTOMER**: Creates orders, deliveries, and errands
- **TASKER** (RIDER): Fulfills deliveries and tasks (requires KYC)
- **VENDOR**: Manages products and marketplace orders (requires KYC)

## Deliveries API

### Customer Endpoints

- **Create Delivery**
  - `POST /deliveries`
  - Body: `CreateDeliveryDto` (pickup/dropoff locations, package details)

- **List Deliveries**
  - `GET /deliveries`
  - Query params: status, page, limit

- **Get Delivery Details**
  - `GET /deliveries/{id}`

- **Submit Delivery**
  - `POST /deliveries/{id}/submit`
  - Finalizes delivery and starts matching

- **Cancel Delivery**
  - `POST /deliveries/{id}/cancel`

- **Set Payment Method**
  - `POST /deliveries/{id}/set-payment-method`

### Rider (Tasker) Endpoints

- **Get Nearby Deliveries**
  - `GET /rider/deliveries`
  - Returns available deliveries near rider's location

- **Accept Delivery**
  - `POST /rider/deliveries/{id}/accept`

- **Mark as Delivered**
  - `POST /rider/deliveries/{id}/mark-delivery`

### Configuration Endpoints

- **Get Delivery Limits**
  - `GET /deliveries/config/delivery-limits`

- **Get Payment Methods**
  - `GET /deliveries/config/payment-methods`

- **Get Vehicle Types**
  - `GET /deliveries/config/vehicle-types`

## Marketplace API

### Product Browsing

- **Search Products**
  - `GET /marketplace/products/search`
  - Query params: q (search query), category, brand, minPrice, maxPrice

- **Get Product Details**
  - `GET /marketplace/products/{productId}`

- **Get All Brands**
  - `GET /marketplace/brands`

- **Get Products by Brand**
  - `GET /marketplace/brands/{brandId}/products`

- **Get All Categories**
  - `GET /marketplace/categories`

- **Get Products by Category**
  - `GET /marketplace/categories/{categoryId}/products`

### Store Management

- **Get All Stores**
  - `GET /marketplace/stores`

- **Get Store Details**
  - `GET /marketplace/stores/{storeId}`

- **Get Store Products**
  - `GET /marketplace/stores/{storeId}/products`

### Cart Management (Customer)

- **Get Cart**
  - `GET /marketplace/customer/cart`

- **Add Item to Cart**
  - `POST /marketplace/customer/cart/add`
  - Body: `{ "productId": "...", "quantity": 1, "variantId": "..." }`

- **Update Cart Item**
  - `PUT /marketplace/customer/cart/items/{itemId}`

- **Remove Cart Item**
  - `DELETE /marketplace/customer/cart/items/{itemId}`

- **Clear Cart**
  - `POST /marketplace/customer/cart/clear`

- **Apply Discount**
  - `POST /marketplace/customer/cart/apply-discount`

### Order Management (Customer)

- **Create Order**
  - `POST /marketplace/customer/orders`
  - Creates order from cart

- **Get Order History**
  - `GET /marketplace/customer/orders`

- **Get Order Details**
  - `GET /marketplace/customer/orders/{orderId}`

- **Cancel Order**
  - `POST /marketplace/customer/orders/{orderId}/cancel`

- **Rate Order**
  - `POST /marketplace/customer/orders/{orderId}/rate`

- **Reorder**
  - `POST /marketplace/customer/orders/{orderId}/reorder`

### Vendor Store Management

- **Create Store**
  - `POST /marketplace/vendor/stores`

- **Update Store**
  - `PATCH /marketplace/vendor/stores/{storeId}`

- **Get Store Orders**
  - `GET /marketplace/vendor/stores/{storeId}/orders`

- **Create Product**
  - `POST /marketplace/vendor/stores/{storeId}/products`

- **Update Product**
  - `PATCH /marketplace/vendor/stores/{storeId}/products/{productId}`

- **Delete Product**
  - `DELETE /marketplace/vendor/stores/{storeId}/products/{productId}`

## Matching API (Tasker Bookings)

- **Create Booking**
  - `POST /matching/bookings`
  - Starts matching process for tasker jobs

- **Get Booking Details**
  - `GET /matching/bookings/{bookingId}`

- **Respond to Offer**
  - `POST /matching/bookings/{bookingId}/respond`
  - Body: `{ "action": "accept" | "decline" }`

- **Update Progress**
  - `POST /matching/bookings/{bookingId}/progress`

- **Complete Booking**
  - `POST /matching/bookings/{bookingId}/complete`

- **Cancel Booking**
  - `POST /matching/bookings/{bookingId}/cancel`

## Shifts API (Tasker)

- **Start Shift**
  - `POST /shifts/start`
  - Body: `{ "location": { "latitude": ..., "longitude": ... } }`

- **Get Current Shift**
  - `GET /shifts/current`

- **End Shift**
  - `POST /shifts/{shiftId}/end`

- **Pause Shift**
  - `POST /shifts/{shiftId}/pause`

- **Resume Shift**
  - `POST /shifts/{shiftId}/resume`

- **Update Location**
  - `PUT /shifts/{shiftId}/location`

- **Get Shift Summary**
  - `GET /shifts/summary/daily`
  - `GET /shifts/summary/weekly`
  - `GET /shifts/summary/monthly`

## Tracking API

- **Get Delivery Tracking**
  - `GET /tracking/delivery/{deliveryId}`
  - Returns tracking timeline and events

- **Get Current Location**
  - `GET /tracking/booking/{bookingId}/location`

- **Create Tracking Event**
  - `POST /tracking/events`
  - Body: `{ "deliveryId": "...", "eventType": "...", "location": {...} }`

## Notifications API

- Push notifications and in-app messages
- (Endpoints to be documented based on further API exploration)

## Payments API

- Payment methods and transaction processing
- (Endpoints to be documented based on further API exploration)

## Users API

- User profile and preferences management
- (Endpoints to be documented based on further API exploration)

## Wallet API

- Wallet balance and transaction history
- (Endpoints to be documented based on further API exploration)

## Integration Priority

### Phase 1: Core Authentication & User Flow
1. ✅ Authentication (request-otp, verify-otp, select-role, get user)
2. ✅ User profile management

### Phase 2: Marketplace
1. ✅ Product search and browsing
2. ✅ Cart management
3. ✅ Order creation and management

### Phase 3: Deliveries
1. ✅ Create and manage deliveries (customer)
2. ✅ Accept and fulfill deliveries (tasker)
3. ✅ Delivery tracking

### Phase 4: Tasker Features
1. ✅ Shift management
2. ✅ Booking/matching system
3. ✅ Real-time location updates

### Phase 5: Additional Features
1. Notifications
2. Payments
3. Wallet
4. Reviews and ratings

## Error Handling

All API responses follow this structure:

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

## Rate Limiting

- API client includes rate limiting support
- Default: 100 requests per minute per user
- Exceeded rate limit returns 429 status code

## Caching Strategy

- GET requests cached for 5 minutes by default
- Cache invalidated on POST/PUT/PATCH/DELETE operations
- User-specific data not cached across sessions
