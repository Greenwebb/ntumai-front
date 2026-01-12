
// API configuration

// Environment configuration
export const API_CONFIG = {
  // Base URLs for different environments
  BASE_URL: {
    development: 'https://api.ntumai.com',
    staging: 'https://api.ntumai.com',
    production: 'https://api.ntumai.com',
  },
  
  // WebSocket URLs
  WS_URL: {
    development: 'wss://api.ntumai.com/ws',
    staging: 'wss://api.ntumai.com/ws',
    production: 'wss://api.ntumai.com/ws',
  },
  
  // Default request configuration
  DEFAULT_TIMEOUT: 30000, // 30 seconds
  DEFAULT_RETRIES: 3,
  DEFAULT_CACHE_TIMEOUT: 300000, // 5 minutes
  
  // Request limits
  MAX_REQUEST_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_CONCURRENT_REQUESTS: 10,
  
  // Authentication
  TOKEN_STORAGE_KEY: 'auth_token',
  REFRESH_TOKEN_STORAGE_KEY: 'refresh_token',
  TOKEN_REFRESH_THRESHOLD: 300000, // 5 minutes before expiry
  
  // Cache configuration
  CACHE_PREFIX: 'ntumai_api_',
  CACHE_VERSION: '1.0',
  
  // Rate limiting
  RATE_LIMIT: {
    requests: 100,
    window: 60000, // 1 minute
  },
  
  // File upload
  UPLOAD: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    CHUNK_SIZE: 1024 * 1024, // 1MB chunks
  },
  
  // Pagination
  PAGINATION: {
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  
  // Location
  LOCATION: {
    DEFAULT_RADIUS: 5000, // 5km
    MAX_RADIUS: 50000, // 50km
  },
  
  // Search
  SEARCH: {
    MIN_QUERY_LENGTH: 2,
    DEBOUNCE_DELAY: 300, // ms
    MAX_SUGGESTIONS: 10,
  },
};

// Get current environment
export const getCurrentEnvironment = (): 'development' | 'staging' | 'production' => {
  if (__DEV__) {
    return 'development';
  }
  
  // You can add more sophisticated environment detection here
  // For example, checking bundle identifier or build configuration
  return 'production';
};

// Get base URL for current environment
export const getBaseUrl = (): string => {
  const env = getCurrentEnvironment();
  return API_CONFIG.BASE_URL[env];
};

// Get WebSocket URL for current environment
export const getWebSocketUrl = (): string => {
  const env = getCurrentEnvironment();
  return API_CONFIG.WS_URL[env];
};

// API endpoints configuration
export const ENDPOINTS = {
  // Authentication (Ntumai API)
  AUTH: {
    REQUEST_OTP: '/api/v1/auth/request-otp',
    VERIFY_OTP: '/api/v1/auth/verify-otp',
    SELECT_ROLE: '/api/v1/auth/select-role',
    ME: '/api/v1/auth/me',
    UPDATE_PROFILE: '/api/v1/auth/me',
    START_OTP: '/api/v1/auth/otp/start',
    VERIFY_OTP_CODE: '/api/v1/auth/otp/verify',
  },
  
  // Deliveries (Ntumai API)
  DELIVERIES: {
    CREATE: '/deliveries',
    LIST: '/deliveries',
    GET: '/deliveries/:id',
    ATTACH_PRICING: '/deliveries/:id/attach-pricing',
    CANCEL: '/deliveries/:id/cancel',
    PREFLIGHT: '/deliveries/:id/preflight',
    SET_PAYMENT_METHOD: '/deliveries/:id/set-payment-method',
    SUBMIT: '/deliveries/:id/submit',
    CONFIG_LIMITS: '/deliveries/config/delivery-limits',
    CONFIG_PAYMENT_METHODS: '/deliveries/config/payment-methods',
    CONFIG_VEHICLE_TYPES: '/deliveries/config/vehicle-types',
  },
  
  // Deliveries - Rider (Ntumai API)
  RIDER_DELIVERIES: {
    GET_NEARBY: '/rider/deliveries',
    ACCEPT: '/rider/deliveries/:id/accept',
    MARK_DELIVERY: '/rider/deliveries/:id/mark-delivery',
  },
  
  // Marketplace (Ntumai API)
  MARKETPLACE: {
    // Products
    SEARCH_PRODUCTS: '/marketplace/products/search',
    GET_PRODUCT: '/marketplace/products/:productId',
    GET_PRODUCT_REVIEWS: '/marketplace/products/:productId/reviews',
    ADD_PRODUCT_REVIEW: '/marketplace/products/:productId/reviews',
    VOTE_REVIEW: '/marketplace/products/reviews/:reviewId/vote',
    
    // Brands & Categories
    GET_BRANDS: '/marketplace/brands',
    GET_BRAND_PRODUCTS: '/marketplace/brands/:brandId/products',
    GET_CATEGORIES: '/marketplace/categories',
    GET_CATEGORY_PRODUCTS: '/marketplace/categories/:categoryId/products',
    
    // Stores
    GET_STORES: '/marketplace/stores',
    GET_STORE: '/marketplace/stores/:storeId',
    GET_STORE_PRODUCTS: '/marketplace/stores/:storeId/products',
    GET_STORE_REVIEWS: '/marketplace/stores/:storeId/reviews',
    GET_STORE_REVIEW_SUMMARY: '/marketplace/stores/:storeId/reviews/summary',
    
    // Customer - Cart
    GET_CART: '/marketplace/customer/cart',
    ADD_TO_CART: '/marketplace/customer/cart/add',
    UPDATE_CART_ITEM: '/marketplace/customer/cart/items/:itemId',
    REMOVE_CART_ITEM: '/marketplace/customer/cart/items/:itemId',
    CLEAR_CART: '/marketplace/customer/cart/clear',
    APPLY_DISCOUNT: '/marketplace/customer/cart/apply-discount',
    REMOVE_DISCOUNT: '/marketplace/customer/cart/remove-discount',
    
    // Customer - Orders
    CREATE_ORDER: '/marketplace/customer/orders',
    GET_ORDERS: '/marketplace/customer/orders',
    GET_ORDER: '/marketplace/customer/orders/:orderId',
    CANCEL_ORDER: '/marketplace/customer/orders/:orderId/cancel',
    PROCESS_PAYMENT: '/marketplace/customer/orders/:orderId/process-payment',
    RATE_ORDER: '/marketplace/customer/orders/:orderId/rate',
    REORDER: '/marketplace/customer/orders/:orderId/reorder',
    
    // Customer - Checkout
    CALCULATE_DELIVERY: '/marketplace/customer/checkout/calculate-delivery',
    
    // Customer - Favorites & Wishlist
    GET_FAVORITES: '/marketplace/customer/favorites',
    TOGGLE_FAVORITE: '/marketplace/customer/favorites/toggle',
    GET_WISHLIST: '/marketplace/customer/wishlist',
    TOGGLE_WISHLIST: '/marketplace/customer/wishlist/toggle',
    
    // Customer - Gifts
    CREATE_GIFT: '/marketplace/customer/gifts',
    GET_GIFTS: '/marketplace/customer/gifts',
    GET_GIFT_DESIGNS: '/marketplace/customer/gifts/designs',
    REDEEM_GIFT: '/marketplace/customer/gifts/redeem',
    
    // Customer - Promotions
    GET_PROMOTIONS: '/marketplace/customer/promotions',
    
    // Vendor - Store Management
    CREATE_STORE: '/marketplace/vendor/stores',
    UPDATE_STORE: '/marketplace/vendor/stores/:storeId',
    GET_STORE_ADMIN: '/marketplace/vendor/stores/:storeId',
    GET_STORE_ORDERS: '/marketplace/vendor/stores/:storeId/orders',
    PAUSE_STORE: '/marketplace/vendor/stores/:storeId/pause',
    
    // Vendor - Product Management
    CREATE_PRODUCT: '/marketplace/vendor/stores/:storeId/products',
    UPDATE_PRODUCT: '/marketplace/vendor/stores/:storeId/products/:productId',
    DELETE_PRODUCT: '/marketplace/vendor/stores/:storeId/products/:productId',
    UPDATE_INVENTORY: '/marketplace/vendor/stores/:storeId/products/:productId/inventory',
    UPDATE_PRICING: '/marketplace/vendor/stores/:storeId/products/:productId/pricing',
  },
  
  // Matching (Ntumai API - Tasker Bookings)
  MATCHING: {
    CREATE_BOOKING: '/matching/bookings',
    GET_BOOKING: '/matching/bookings/:bookingId',
    EDIT_BOOKING: '/matching/bookings/:bookingId',
    CANCEL_BOOKING: '/matching/bookings/:bookingId/cancel',
    COMPLETE_BOOKING: '/matching/bookings/:bookingId/complete',
    UPDATE_PROGRESS: '/matching/bookings/:bookingId/progress',
    RESPOND_TO_OFFER: '/matching/bookings/:bookingId/respond',
    GET_TIMERS: '/matching/bookings/:bookingId/timers',
  },
  
  // Payments
  PAYMENTS: {
    METHODS: '/payments/methods',
    ADD_METHOD: '/payments/methods',
    UPDATE_METHOD: '/payments/methods/:id',
    DELETE_METHOD: '/payments/methods/:id',
    CREATE_INTENT: '/payments/create-intent',
    CONFIRM_PAYMENT: '/payments/confirm',
    REFUND: '/payments/:id/refund',
  },
  
  // Shifts (Ntumai API - Tasker)
  SHIFTS: {
    START: '/shifts/start',
    GET_ALL: '/shifts',
    GET_BY_ID: '/shifts/:shiftId',
    END: '/shifts/:shiftId/end',
    UPDATE_LOCATION: '/shifts/:shiftId/location',
    PAUSE: '/shifts/:shiftId/pause',
    RESUME: '/shifts/:shiftId/resume',
    GET_CURRENT: '/shifts/current',
    GET_ACTIVE_COUNT: '/shifts/active/count',
    GET_PERFORMANCE: '/shifts/analytics/performance',
    BULK_END: '/shifts/bulk-end',
    EXPORT_DATA: '/shifts/export/data',
    GET_HEATMAP: '/shifts/heatmap/data',
    SEARCH_ALL: '/shifts/search/all',
    GET_STATISTICS: '/shifts/statistics/overview',
    GET_DAILY_SUMMARY: '/shifts/summary/daily',
    GET_WEEKLY_SUMMARY: '/shifts/summary/weekly',
    GET_MONTHLY_SUMMARY: '/shifts/summary/monthly',
  },
  
  // Tracking (Ntumai API)
  TRACKING: {
    GET_BOOKING_TIMELINE: '/tracking/booking/:bookingId',
    GET_BOOKING_LOCATION: '/tracking/booking/:bookingId/location',
    GET_DELIVERY_TIMELINE: '/tracking/delivery/:deliveryId',
    CREATE_EVENT: '/tracking/events',
  },
  
  // Reviews
  REVIEWS: {
    LIST: '/reviews',
    CREATE: '/reviews',
    UPDATE: '/reviews/:id',
    DELETE: '/reviews/:id',
    RESTAURANT_REVIEWS: '/restaurants/:restaurantId/reviews',
    USER_REVIEWS: '/users/:userId/reviews',
  },
  
  // Search
  SEARCH: {
    GLOBAL: '/search',
    RESTAURANTS: '/search/restaurants',
    MENU_ITEMS: '/search/menu-items',
    SUGGESTIONS: '/search/suggestions',
    AUTOCOMPLETE: '/search/autocomplete',
  },
  

  
  // Notifications
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: '/notifications/:id/read',
    MARK_ALL_READ: '/notifications/read-all',
    DELETE: '/notifications/:id',
    SETTINGS: '/notifications/settings',
    REGISTER_DEVICE: '/notifications/register-device',
  },
  
  // Analytics
  ANALYTICS: {
    TRACK_EVENT: '/analytics/track',
    BATCH_EVENTS: '/analytics/batch',
  },
  
  // File upload
  UPLOAD: {
    IMAGE: '/upload/image',
    DOCUMENT: '/upload/document',
    AVATAR: '/upload/avatar',
  },
  
  // System
  SYSTEM: {
    HEALTH: '/health',
    VERSION: '/version',
    CONFIG: '/config',
  },
};

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

// Error codes
export const ERROR_CODES = {
  // Network errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  CONNECTION_ERROR: 'CONNECTION_ERROR',
  
  // Authentication errors
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  UNAUTHORIZED: 'UNAUTHORIZED',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT: 'INVALID_FORMAT',
  
  // Business logic errors
  RESTAURANT_CLOSED: 'RESTAURANT_CLOSED',
  ITEM_UNAVAILABLE: 'ITEM_UNAVAILABLE',
  MINIMUM_ORDER_NOT_MET: 'MINIMUM_ORDER_NOT_MET',
  DELIVERY_UNAVAILABLE: 'DELIVERY_UNAVAILABLE',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  
  // System errors
  SERVER_ERROR: 'SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
} as const;

// Request headers
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'X-Client-Version': '1.0.0',
  'X-Platform': 'mobile',
};

// Cache keys
export const CACHE_KEYS = {
  USER_PROFILE: 'user_profile',
  RESTAURANTS: 'restaurants',
  MENU: 'menu',
  ORDERS: 'orders',
  PAYMENT_METHODS: 'payment_methods',
  NOTIFICATIONS: 'notifications',
  SEARCH_RESULTS: 'search_results',
  LOCATION_RESULTS: 'location_results',
};

// WebSocket events
export const WS_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',
  
  // Order tracking
  ORDER_STATUS_UPDATE: 'order_status_update',
  DRIVER_LOCATION_UPDATE: 'driver_location_update',
  
  // Notifications
  NEW_NOTIFICATION: 'new_notification',
  
  // Real-time updates
  RESTAURANT_STATUS_UPDATE: 'restaurant_status_update',
  MENU_UPDATE: 'menu_update',
};

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_CACHING: true,
  ENABLE_OFFLINE_MODE: true,
  ENABLE_ANALYTICS: true,
  ENABLE_CRASH_REPORTING: true,
  ENABLE_PUSH_NOTIFICATIONS: true,
  ENABLE_LOCATION_TRACKING: true,
  ENABLE_BIOMETRIC_AUTH: true,
  ENABLE_DARK_MODE: true,
  ENABLE_REAL_TIME_TRACKING: true,
  ENABLE_VOICE_SEARCH: false,
  ENABLE_AR_MENU: false,
};