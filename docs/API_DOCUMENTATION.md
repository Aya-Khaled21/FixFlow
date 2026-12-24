# FixFlow — API Documentation

**Version:** 1.0  
**API Style:** RESTful API  
**Base URL:** `/api/v1`  
**Content Type:** `application/json`

---

## 1. API Architecture

FixFlow follows a layered backend architecture.

The request lifecycle is:

1. Client sends an HTTP request.
    
2. Express Router matches the endpoint.
    
3. Authentication middleware verifies the user when required.
    
4. Validation middleware validates incoming data.
    
5. Controller handles the HTTP request.
    
6. Service executes business logic.
    
7. Mongoose interacts with MongoDB.
    
8. Controller returns a standardized HTTP response.
    

### Backend Responsibilities

|Layer|Responsibility|
|---|---|
|Routes|Define API endpoints|
|Middleware|Authentication, validation, error handling|
|Controllers|Handle HTTP requests and responses|
|Services|Implement business logic|
|Models|Define MongoDB document structures|
|Validators|Validate request data|
|Utils|Shared helper functions|

---

## 2. Authentication Strategy

The application uses JWT-based authentication.

### Authentication Mechanism

- Successful registration and login generate a JWT.
    
- The token is sent using a secure HTTP-only cookie.
    
- Protected endpoints require a valid authentication cookie.
    
- Logout clears the authentication cookie.
    
- Passwords are hashed using bcrypt.
    

### Security Requirements

- Cookies must use the HttpOnly attribute.
    
- Secure cookies must be enabled in production.
    
- CORS must allow only the configured frontend origin.
    
- Credentialed requests must be configured correctly.
    
- Cookie-based state-changing requests must have appropriate CSRF and origin protections.
    
- JWT expiration must be configured.
    

### Protected Endpoints

All endpoints require authentication except:

- POST `/auth/register`
    
- POST `/auth/login`
    
- GET `/health`
    

---

## 3. Authentication Endpoints

### POST /auth/register

Creates a new user account.

**Request Body:**

```
{
  "name": "Aya",
  "email": "aya@example.com",
  "password": "StrongPassword123",
  "confirmPassword": "StrongPassword123"
}
```

**Success:** `201 Created`

**Possible Errors:**

- `400` Invalid or missing fields.
    
- `409` Email already exists.
    

### POST /auth/login

Authenticates an existing user.

**Request Body:**

```
{
  "email": "aya@example.com",
  "password": "StrongPassword123"
}
```

**Success:** `200 OK`

**Possible Errors:**

- `400` Invalid request data.
    
- `401` Invalid credentials.
    

### POST /auth/logout

Clears the authentication cookie.

**Success:** `200 OK`

### GET /auth/me

Returns the authenticated user's profile.

**Success:** `200 OK`

---

## 4. Project Endpoints

All project endpoints require authentication.

### GET /projects

Returns the authenticated user's projects.

**Query Parameters:**

- `page`: Page number.
    
- `limit`: Number of results per page.
    
- `search`: Search by project name.
    
- `sortBy`: Allowed project sorting field.
    
- `sortOrder`: `asc` or `desc`.
    

**Success:** `200 OK`

### POST /projects

Creates a new project.

**Request Body:**

```
{
  "name": "FixFlow",
  "description": "A developer issue management platform"
}
```

The project owner must be derived from the authenticated user, never from client-provided ownership data.

**Success:** `201 Created`

### GET /projects/:projectId

Returns a specific project owned by the authenticated user.

**Success:** `200 OK`

**Possible Errors:**

- `400` Invalid project ID.
    
- `404` Project not found or not accessible.
    

### PATCH /projects/:projectId

Updates an existing project.

**Request Body:**

```
{
  "name": "Updated Project Name",
  "description": "Updated description"
}
```

Only explicitly permitted project fields can be modified.

**Success:** `200 OK`

### DELETE /projects/:projectId

Deletes the specified project and its associated issues.

The backend must verify project ownership and perform the related deletion safely.

**Success:** `200 OK`

---

## 5. Issue Endpoints

All issue endpoints require authentication.

### GET /projects/:projectId/issues

Returns issues belonging to a specific project.

**Query Parameters:**

|Parameter|Description|
|---|---|
|search|Search by title or description|
|type|Filter by issue type|
|priority|Filter by priority|
|status|Filter by status|
|sortBy|Sort by an allowed field|
|sortOrder|asc or desc|
|page|Current page|
|limit|Results per page|

Multiple filters can be combined.

Example:

`GET /projects/PROJECT_ID/issues?status=todo&priority=high&page=1&limit=10`

**Success:** `200 OK`

### POST /projects/:projectId/issues

Creates a new issue inside an owned project.

**Request Body:**

```
{
  "title": "Login validation fails",
  "description": "Invalid email formats are accepted",
  "type": "bug",
  "priority": "high",
  "status": "todo",
  "dueDate": null,
  "bugDetails": {
    "stepsToReproduce": "Enter an invalid email and submit",
    "expectedBehavior": "Display a validation error",
    "actualBehavior": "The form submits the invalid value",
    "environment": "Chrome on Windows 11"
  }
}
```

**Success:** `201 Created`

### GET /issues/:issueId

Returns a specific issue after verifying access through its associated project.

**Success:** `200 OK`

### PATCH /issues/:issueId

Updates permitted issue fields.

**Request Body:**

```
{
  "title": "Updated issue title",
  "priority": "critical",
  "description": "Updated description"
}
```

**Success:** `200 OK`

### PATCH /issues/:issueId/status

Updates only the issue status.

**Request Body:**

```
{
  "status": "in_progress"
}
```

Allowed values:

- `todo`
    
- `in_progress`
    
- `in_review`
    
- `done`
    

**Success:** `200 OK`

### DELETE /issues/:issueId

Deletes an issue after verifying project ownership.

**Success:** `200 OK`

---

## 6. Dashboard Endpoint

### GET /dashboard/summary

Returns statistics belonging to the authenticated user's projects and issues.

**Expected Data:**

- Total projects.
    
- Total issues.
    
- Completed issues.
    
- Pending issues.
    
- Issues grouped by status.
    
- Issues grouped by priority.
    

**Success:** `200 OK`

All statistics must be dynamically calculated from database records.

---

## 7. Standard Response Format

### Successful Response

```
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```
{
  "success": false,
  "message": "An error occurred",
  "errors": []
}
```

### Paginated Response

```
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "currentPage": 1,
      "limit": 10,
      "totalItems": 50,
      "totalPages": 5
    }
  }
}
```

---

## 8. HTTP Status Codes

|Status Code|Description|
|---|---|
|200|Successful request|
|201|Resource created|
|400|Invalid request|
|401|Authentication required or invalid|
|404|Resource not found or inaccessible|
|409|Resource conflict|
|500|Unexpected server error|

The API should avoid revealing whether another user's private resources exist.

---

## 9. API Security Rules

1. All project and issue operations must verify ownership.
    
2. User identity must come from the verified authentication context.
    
3. Client input must be validated before processing.
    
4. MongoDB ObjectIds must be validated.
    
5. Sort fields and pagination limits must be restricted to allowed values.
    
6. Sensitive fields must never be returned in public API responses.
    
7. Unexpected internal errors must not expose stack traces or secrets.
    
8. Database operations must be scoped to the authenticated user where appropriate.
    

---

## 10. API Scope

The initial API version includes:

- Authentication.
    
- Project management.
    
- Issue management.
    
- Search and filtering.
    
- Pagination and sorting.
    
- Dashboard analytics.
    

Comments and activity tracking endpoints will be introduced in a later version.

---

**End of Document — FixFlow API Documentation v1.0**