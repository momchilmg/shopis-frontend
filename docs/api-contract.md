# Shop API Contract

This document describes the HTTP API contract used by the standalone frontend project.

The backend runs separately from the frontend. Examples below assume:

```txt
http://localhost:5000
```

Replace this base URL with the actual backend URL when needed.

## Response Shapes

Validation, missing-resource, and conflict errors use:

```json
{ "message": "..." }
```

Paginated responses use:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 10,
  "totalCount": 0,
  "totalPages": 0
}
```

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/categories` | Create category |
| `GET` | `/api/categories` | List categories |
| `GET` | `/api/categories/{id}` | Get category |
| `PUT` | `/api/categories/{id}` | Update category |
| `DELETE` | `/api/categories/{id}` | Delete empty category |
| `POST` | `/api/products` | Create product |
| `GET` | `/api/products/{id}` | Get active product |
| `PUT` | `/api/products/{id}` | Update active product |
| `GET` | `/api/products?page=1&pageSize=10` | Browse active products |
| `GET` | `/api/categories/{categoryId}/products?page=1&pageSize=10` | Browse active products by category |
| `DELETE` | `/api/products/{id}` | Soft-delete product |
| `POST` | `/api/orders` | Create order |
| `POST` | `/api/orders/lookup` | Lookup order by order number and customer email |

## Categories

### Create Category

```http
POST /api/categories
Content-Type: application/json
```

Request body:

```json
{
  "name": "Coffee"
}
```

### List Categories

```http
GET /api/categories
```

### Get Category

```http
GET /api/categories/{id}
```

### Update Category

```http
PUT /api/categories/{id}
Content-Type: application/json
```

Request body:

```json
{
  "name": "Specialty Coffee"
}
```

### Delete Category

```http
DELETE /api/categories/{id}
```

### Category Rules

- `name` is required, not blank, maximum 100 characters.
- Category route ids must be greater than 0.
- Missing category returns `404 Not Found`.
- Deleting a category with any associated product records, including soft-deleted products, returns `409 Conflict`.
- Categories are physically deleted only when no products reference them.

## Products

### Create Product

```http
POST /api/products
Content-Type: application/json
```

Request body:

```json
{
  "name": "Espresso Beans",
  "description": "Whole bean coffee",
  "price": 12.50,
  "stockQuantity": 10,
  "categoryId": 1
}
```

### Get Active Product

```http
GET /api/products/{id}
```

### Update Active Product

```http
PUT /api/products/{id}
Content-Type: application/json
```

Request body:

```json
{
  "name": "Espresso Beans 250g",
  "description": "Updated description",
  "price": 13.25,
  "stockQuantity": 8,
  "categoryId": 1
}
```

### Browse Active Products

```http
GET /api/products?page=1&pageSize=10
```

### Browse Active Products by Category

```http
GET /api/categories/{categoryId}/products?page=1&pageSize=10
```

### Soft-Delete Product

```http
DELETE /api/products/{id}
```

### Product Rules

- `name` is required, not blank, maximum 150 characters.
- `description` is required, not blank, maximum 1000 characters.
- `price` must be at least `0.01`, at most `9999999999999999.99`, and have no more than 2 decimal places.
- `stockQuantity` must be greater than or equal to 0.
- `categoryId` is required and must be greater than 0.
- Missing or soft-deleted products return `404 Not Found`.
- Soft-deleted products are hidden from normal product detail and browsing routes.

### Pagination Rules

- `page` defaults to `1` and must be greater than or equal to 1.
- `pageSize` defaults to `10`.
- `pageSize` must be between 1 and 100.
- Invalid pagination returns `400 Bad Request`.
- Product listing and category browsing return only products where `IsDeleted == false`.
- Category browsing validates `categoryId`; missing category returns `404 Not Found`.

### Soft-Delete Rules

- Product delete marks `IsDeleted` and `DeletedAtUtc`.
- Product rows are not physically deleted through the normal product API.
- Soft-deleted products remain relevant for guarded category deletion and historical order traceability.

## Orders

### Create Order

```http
POST /api/orders
Content-Type: application/json
```

Request body:

```json
{
  "customerName": "Ada Lovelace",
  "customerEmail": "ada@example.com",
  "customerPhone": "+359888123456",
  "shippingAddress": "1 Computation Way",
  "items": [
    {
      "productId": 1,
      "quantity": 2
    }
  ]
}
```

Example response:

```json
{
  "id": 1,
  "orderNumber": "ORD-20260501-00000001",
  "customerName": "Ada Lovelace",
  "customerEmail": "ada@example.com",
  "customerPhone": "+359888123456",
  "shippingAddress": "1 Computation Way",
  "createdAtUtc": "2026-05-01T12:00:00Z",
  "totalAmount": 25.00,
  "items": [
    {
      "id": 1,
      "productId": 1,
      "productNameSnapshot": "Espresso Beans",
      "unitPriceSnapshot": 12.50,
      "quantity": 2,
      "lineTotalSnapshot": 25.00
    }
  ]
}
```

### Lookup Order

```http
POST /api/orders/lookup
Content-Type: application/json
```

Request body:

```json
{
  "orderNumber": "ORD-20260501-00000001",
  "customerEmail": "ada@example.com"
}
```

### Order Creation Rules

- `customerName` is required, not blank, maximum 150 characters.
- `customerEmail` is required, not blank, basic email format, maximum 254 characters.
- `customerPhone` is required, not blank, maximum 30 characters.
- `shippingAddress` is required, not blank, maximum 500 characters.
- `items` is required and must contain at least one item.
- Each item requires `productId > 0` and `quantity > 0`.
- Duplicate `productId` values in one checkout request return `400 Bad Request`.
- Missing or soft-deleted products return `404 Not Found`.
- Quantity above available stock returns `400 Bad Request`.
- Client-submitted totals are not accepted or trusted.
- The server generates `orderNumber`.
- `customerEmail` is normalized before storage for later lookup.
- Product stock is decremented only after all validation passes.
- Order creation persists order, order items, snapshots, total amount, and stock decrement in one transaction.
- Failed validation creates no partial order, no partial order items, and no stock decrement.

### Order Lookup Rules

- Lookup uses `orderNumber` plus `customerEmail`.
- `orderNumber` is required, not blank, maximum 40 characters, and lookup is tolerant of lowercase input.
- `customerEmail` is required, not blank, basic email format, maximum 254 characters.
- Phone and shipping address are required for order creation but are not required for lookup.
- Missing or nonmatching order lookup returns `404 Not Found`.

### Historical Order Rules

- Order responses use persisted `Order` and `OrderItem` snapshot fields.
- Historical responses do not use current product navigation data.
- Product rename, price change, description change, stock quantity change, or soft delete does not change historical order responses.
- Item snapshots include `productNameSnapshot`, `unitPriceSnapshot`, `quantity`, and `lineTotalSnapshot`.

## Validation Summary

- Invalid body, route, or query input returns `400 Bad Request`.
- Missing categories, products, or orders return `404 Not Found`.
- Guarded category delete conflicts return `409 Conflict`.
- Route ids must be greater than 0.