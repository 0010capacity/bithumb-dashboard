# Bithumb API 404 Error - Root Cause & Fix

## Issue Summary
**404 NOT_FOUND error on POST /v1/order**

Console logs showed:
```
[Auth Token] Method: POST, Endpoint: /v1/order, Nonce: dec769ea-c7e9-4d24-9c7c-a9b141f7514e
[Private API POST] Endpoint: /v1/order, Data: {"market":"KRW-BTC","side":"bid","ord_type":"market","price":100}
[HTTP/2 404  31ms]
[API Error] /v1/order - Object { message: "요청한 리소스를 찾을 수 없습니다.", code: "NOT_FOUND" }
```

## Root Cause
**Wrong endpoint path:** The code was using `/v1/order` (singular) but the correct Bithumb API endpoint is `/v1/orders` (plural).

### Endpoint Reference (from official Bithumb API docs)
- `POST /v1/orders` - **Create new order** (was incorrectly `/v1/order`)
- `GET /v1/orders` - List orders
- `GET /v1/orders/{uuid}` - Get individual order
- `DELETE /v1/orders/{uuid}` - Cancel order

## Files Changed

### 1. `src/constants/endpoints.js`
**Before:**
```javascript
// Orders
ORDER: '/v1/order',
ORDERS: '/v1/orders',
ORDERS_CHANCE: '/v1/orders/chance',
ORDER_CANCEL: '/v1/order',
```

**After:**
```javascript
// Orders
ORDER: '/v1/orders',        // GET individual order or DELETE cancel
ORDERS: '/v1/orders',       // GET list, POST create
ORDERS_CHANCE: '/v1/orders/chance',
ORDER_CANCEL: '/v1/orders', // DELETE cancel
```

### 2. `src/services/privateApi.js`
Updated three functions to use correct endpoint paths:

**getOrder()** - Now uses path parameter format:
```javascript
const endpoint = `${PRIVATE_API.ORDERS}/${uuid}`;
const data = await privateApi.get(endpoint, accessKey, secretKey);
```

**createOrder()** - Now uses `/v1/orders` endpoint:
```javascript
const data = await privateApi.post(
  PRIVATE_API.ORDERS,  // Changed from PRIVATE_API.ORDER
  accessKey,
  secretKey,
  orderParams,
);
```

**cancelOrder()** - Now uses path parameter format:
```javascript
const endpoint = `${PRIVATE_API.ORDER_CANCEL}/${uuid}`;
const data = await privateApi.delete(endpoint, accessKey, secretKey);
```

## Why This Works
1. Bithumb API follows RESTful conventions where:
   - Plural noun `/v1/orders` = collection operations (list, create)
   - Singular with ID `/v1/orders/{uuid}` = individual operations (get, delete)

2. The authentication flow was working correctly (no 401 errors), so the issue was purely an incorrect endpoint path

3. GET endpoints like `/v1/orders`, `/v1/orders/chance`, `/v1/ticker` were working, which masked the root cause

## Testing
To verify the fix:
1. Navigate to Trading panel
2. Fill in order details (Market: KRW-BTC, Side: Buy, Amount: 100)
3. Click "주문" (Order)
4. Check console logs:
   - Should see `[Private API POST] Endpoint: /v1/orders`
   - Should receive 200 status with order confirmation
   - Should NOT see 404 error

## Related Issue History
- Previous debugging fixed authentication (JWT tokens, nonce, timestamp)
- Public API endpoints were working correctly
- Private API GET endpoints were working (accounts, orders/chance, orders)
- Only POST order creation was failing due to endpoint typo

## Security Notes
- This fix does not change authentication mechanism
- Token generation with query_hash remains the same
- All previous security improvements are preserved