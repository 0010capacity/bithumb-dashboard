# Bithumb API Authentication Fix Guide

## 🔍 Problem Identified

The application was receiving `UNAUTHORIZED` errors when attempting to access private APIs (orders, accounts, etc.) even with newly created API keys.

### Root Cause
The `generateAuthToken()` function in `src/services/bithumbApi.js` was incorrectly implemented - it was simply returning the `accessKey` instead of generating a properly signed JWT token. Bithumb's Private API requires JWT authentication with HMAC-SHA256 signature.

**Before (Incorrect):**
```javascript
const generateAuthToken = (accessKey, secretKey, method, endpoint, data) => {
  return accessKey;  // ❌ Wrong! Just returning the key
};
```

## ✅ Solution Implemented

### 1. Installed Required Dependency
```bash
npm install jsonwebtoken
```

### 2. Updated Authentication Implementation

The `generateAuthToken()` function now properly creates a JWT token signed with the secret key:

```javascript
const generateAuthToken = (accessKey, secretKey, method, endpoint, data) => {
  try {
    const nonce = Date.now().toString();

    const payload = {
      access_key: accessKey,
      nonce: nonce,
      timestamp: Date.now(),
    };

    const token = jwt.sign(payload, secretKey, {
      algorithm: "HS256",
      expiresIn: "1m",  // Token expires in 1 minute
    });

    return token;
  } catch (error) {
    console.error("[Auth Token Generation Error]", error.message);
    throw new Error(`토큰 생성 실패: ${error.message}`);
  }
};
```

### 3. Key Changes

| Aspect | Before | After |
|--------|--------|-------|
| Token Generation | Returns plain access key | Generates signed JWT token |
| Algorithm | None | HS256 (HMAC-SHA256) |
| Payload | N/A | Contains access_key, nonce, timestamp |
| Expiration | N/A | 1 minute |
| Error Handling | No error handling | Try-catch with descriptive errors |

## 🚀 What This Fixes

The following Private API endpoints should now work correctly:

- ✅ `/v1/accounts` - Account information
- ✅ `/v1/orders` - Order list
- ✅ `/v1/order` - Individual order operations
- ✅ `/v1/orders/chance` - Order availability info
- ✅ `/v1/deposits` - Deposit history
- ✅ `/v1/withdraws` - Withdrawal history
- ✅ `/v1/status/wallet` - Wallet status
- ✅ `/v1/api_keys` - API key information

## 📋 How Authentication Works Now

1. **Request Preparation**: When calling a private API endpoint, the `privateApi.get()`, `privateApi.post()`, or `privateApi.delete()` methods are invoked.

2. **Token Generation**: The `generateAuthToken()` function creates a JWT payload containing:
   - `access_key`: Your Bithumb API access key
   - `nonce`: Current timestamp (prevents replay attacks)
   - `timestamp`: When the token was created

3. **Signing**: The payload is signed using HMAC-SHA256 with your secret key.

4. **Authorization Header**: The JWT token is sent in the `Authorization` header as `Bearer {token}`.

5. **Server Validation**: Bithumb's server verifies the signature and timestamp, then processes your request.

## 🔐 Important Security Notes

1. **Never expose your Secret Key**:
   - It's used to sign all API requests
   - Store it securely (use environment variables or secure storage)
   - Never commit it to version control

2. **API Key Permissions**:
   - Ensure your API key has the required permissions for the endpoints you're using
   - Check the Bithumb API dashboard for key permissions

3. **Token Expiration**:
   - Tokens expire after 1 minute
   - A new token is generated for each request (this is fine - it's normal behavior)

## 🧪 Testing the Fix

To verify the authentication is now working:

1. Navigate to the API key settings page in your application
2. Enter your Bithumb API credentials (Access Key and Secret Key)
3. Try to view your account balance or order history
4. Check the browser console for log messages:
   ```
   [API Request] GET /v1/accounts
   [Auth Token Generated] Access Key: xxxxx***
   [API Response] /v1/orders - Status: 200
   ```

## ❌ If You Still Get UNAUTHORIZED Errors

1. **Double-check your API keys**:
   - Verify you copied them correctly (no extra spaces)
   - Ensure they're still active in Bithumb dashboard

2. **Check API key permissions**:
   - Go to Bithumb API key management
   - Verify the key has permissions for the endpoints you're accessing
   - Some endpoints require "Read" permission, others require "Write"

3. **Check the browser console**:
   - Look for specific error messages
   - Check network tab to see the actual API response

4. **Verify system time**:
   - The server validates request timestamps
   - If your computer's clock is significantly off, requests will fail
   - Sync your system time if needed

## 📚 Files Modified

- `src/services/bithumbApi.js` - Updated authentication implementation
- `package.json` - Added `jsonwebtoken` dependency

## 🔗 Related Documentation

- Bithumb API Documentation: `bithumb-api-docs.md`
- API Endpoints: `src/constants/endpoints.js`
- Helper Functions: `src/utils/apiHelpers.js`
