# Testing Setup - Mock Login

## What Was Added

A temporary mock login system has been implemented in `src/services/api.ts` to allow testing without a backend server.

## Files Modified

- `src/services/api.ts` - Added mock authentication logic

## Mock Login Details

**Location**: `src/services/api.ts:17-66`

**How it works**:
- Accepts any non-empty email and password combination
- Creates a mock user profile with the provided email
- Stores a mock JWT token in AsyncStorage
- Falls back to mock data if backend is unavailable

**Test Credentials**:
- Email: Any valid email format (e.g., `test@example.com`)
- Password: Any non-empty password (e.g., `password`)

## How to Restore Real Backend

### Step 1: Remove Mock Logic
In `src/services/api.ts`, replace the current `login` method (lines 17-66) with:

```typescript
async login(email: string, password: string): Promise<{ user: User; token: string }> {
  try {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    await AsyncStorage.setItem('authToken', data.token);
    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}
```

### Step 2: Update Backend URL
In `src/services/api.ts`, update the `BASE_URL` constant (line 5):

```typescript
const BASE_URL = 'https://your-backend-url.com/api';
```

### Step 3: Ensure Backend Endpoints
Your backend needs to handle these endpoints:
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/issues` - Fetch issues
- `POST /api/issues` - Create new issue
- `GET /api/user/profile` - Get user profile
- `POST /api/upload` - Image upload

## Current Mock Behavior

- **Login**: Any email/password combination works
- **User Profile**: Returns mock user data
- **API Calls**: Most will fail since no backend is connected
- **Token Storage**: Uses mock token for authentication

## Next Steps

1. Keep mock for UI/UX testing
2. Set up backend server at expected URL
3. Remove mock logic when backend is ready
4. Test with real authentication flow

## Warning

Remember to remove the mock logic before production deployment!