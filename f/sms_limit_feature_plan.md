# Plan: Limits to Send SMS Feature

This document outlines the plan for implementing the backend support for the "Limits to Send SMS" feature.

## 1. Data Model

To support storing SMS limits for each Sender ID, a new column must be added to the database.

- **Table:** `sender_ids` (Assuming this is the table for storing sender ID information)
- **Column to Add:**
  - **Name:** `sms_limit`
  - **Type:** `INTEGER`
  - **Attributes:** `NULLABLE`, `DEFAULT NULL`

### Schema Definition (Example in SQL)

```sql
ALTER TABLE sender_ids
ADD COLUMN sms_limit INTEGER DEFAULT NULL;
```

This change allows each sender ID to have an optional daily, weekly, or monthly sending limit. A `NULL` value indicates no limit is set.

## 2. API Design

The following API endpoints are required to allow the frontend application to retrieve and update SMS limits.

### 2.1. Retrieve Sender IDs

This endpoint will fetch the list of all available Sender IDs, including their respective SMS limits.

- **Endpoint:** `GET /api/sender-ids`
- **Method:** `GET`
- **Description:** Retrieves a list of all sender IDs and their settings.
- **Success Response:**
  - **Code:** `200 OK`
  - **Content:** An array of Sender ID objects.
  ```json
  [
    {
      "id": "sid_12345",
      "name": "Marketing",
      "details": "For promotional campaigns",
      "limit": 1000
    },
    {
      "id": "sid_67890",
      "name": "Support",
      "details": "For customer support messages",
      "limit": null
    }
  ]
  ```

### 2.2. Update SMS Limit for a Sender ID

This endpoint will update the SMS limit for a single, specified Sender ID.

- **Endpoint:** `PUT /api/sender-ids/{id}`
- **Method:** `PUT`
- **Description:** Updates the SMS limit for a specific Sender ID.
- **URL Parameters:**
  - `id` (string, required): The unique identifier of the Sender ID.
- **Request Body:**
  - **Content-Type:** `application/json`
  ```json
  {
    "limit": 500
  }
  ```
  _Note: To remove a limit, the value should be `null`._
  ```json
  {
    "limit": null
  }
  ```
- **Success Response:**
  - **Code:** `200 OK`
  - **Content:** The full, updated Sender ID object.
  ```json
  {
    "id": "sid_12345",
    "name": "Marketing",
    "details": "For promotional campaigns",
    "limit": 500
  }
  ```
- **Error Responses:**
  - **Code:** `404 Not Found`
  - **Content:** If the Sender ID with the specified `id` does not exist.

  ```json
  {
    "error": "Sender ID not found"
  }
  ```

  - **Code:** `400 Bad Request`
  - **Content:** If the request body is invalid (e.g., `limit` is not a number or null).

  ```json
  {
    "error": "Invalid 'limit' value. Must be an integer or null."
  }
  ```

## 3. Next Steps

Once this plan is approved, the backend development can begin, followed by integration testing with the existing frontend components. No frontend changes are anticipated as the components are already in place.
