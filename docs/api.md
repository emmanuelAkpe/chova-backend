# CHOVA API — Route Reference

Base URL: `http://localhost:3001/api/v1`

---

## Auth

### Register

**POST** `/auth/register`

Creates a new restaurant and owner operator account. Returns a JWT.

**Headers**
```
Content-Type: application/json
```

**Request Body**
```json
{
  "email": "owner@restaurant.com",
  "password": "securepass123",
  "restaurantName": "The Copper Pot"
}
```

| Field            | Type   | Rules                          |
|------------------|--------|--------------------------------|
| `email`          | string | valid email, required          |
| `password`       | string | min 8 characters, required     |
| `restaurantName` | string | min 2 characters, required     |

**Responses**

`201 Created`
```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "operator": {
      "id": "<operatorId>",
      "email": "owner@restaurant.com",
      "restaurantId": "<restaurantId>",
      "capabilities": ["MANAGE_MENU", "MANAGE_ORDERS", "MANAGE_QUEUE", "MANAGE_OPERATORS", "VIEW_ANALYTICS"]
    }
  }
}
```

`409 Conflict` — email already registered
```json
{
  "success": false,
  "error": {
    "code": "EMAIL_TAKEN",
    "message": "An account with this email already exists."
  }
}
```

`422 Unprocessable` — validation failure
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "<zod message>"
  }
}
```

---

### Login

**POST** `/auth/login`

Authenticates an existing operator. Returns a JWT.

**Headers**
```
Content-Type: application/json
```

**Request Body**
```json
{
  "email": "owner@restaurant.com",
  "password": "securepass123"
}
```

| Field      | Type   | Rules                 |
|------------|--------|-----------------------|
| `email`    | string | valid email, required |
| `password` | string | required              |

**Responses**

`200 OK`
```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "operator": {
      "id": "<operatorId>",
      "email": "owner@restaurant.com",
      "restaurantId": "<restaurantId>",
      "capabilities": ["MANAGE_MENU", "MANAGE_ORDERS", "MANAGE_QUEUE", "MANAGE_OPERATORS", "VIEW_ANALYTICS"]
    }
  }
}
```

`401 Unauthorized` — wrong email or wrong password
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password."
  }
}
```

`422 Unprocessable` — validation failure
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "<zod message>"
  }
}
```

---

## Health

### Health Check

**GET** `/health`

No auth required.

`200 OK`
```json
{
  "success": true,
  "data": { "status": "ok" }
}
```
