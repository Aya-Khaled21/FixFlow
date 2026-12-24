# FixFlow — Database Design Document

**Version:** 1.0  
**Database:** MongoDB  
**ODM:** Mongoose

---

## 1. Database Overview

FixFlow uses MongoDB as its primary database.

The database is organized into separate collections to maintain clear data responsibilities and relationships.

### Core Collections

1. Users
    
2. Projects
    
3. Issues
    

### Planned Collections

4. Comments
    
5. Activities
    

The first three collections are required for MVP development. Comments and Activities are planned for a subsequent development phase.

---

## 2. Users Collection

**Collection Name:** `users`

Responsible for storing registered user account information.

### Fields

|Field|Data Type|Constraints|
|---|---|---|
|_id|ObjectId|Primary identifier|
|name|String|Required, max 50 characters|
|email|String|Required, unique, lowercase|
|passwordHash|String|Required, select: false|
|createdAt|Date|Automatically generated|
|updatedAt|Date|Automatically generated|

### Example Document

```
{
  "_id": "USER_OBJECT_ID",
  "name": "Aya",
  "email": "aya@example.com",
  "passwordHash": "HASHED_PASSWORD",
  "createdAt": "2026-12-16T10:00:00.000Z",
  "updatedAt": "2026-12-16T10:00:00.000Z"
}
```

### Important Rules

- Email addresses must be unique.
    
- Passwords must be hashed using bcrypt before storage.
    
- The original password must never be stored.
    
- Password hashes must not be returned in ordinary user responses.
    
- Mongoose timestamps will automatically manage createdAt and updatedAt.
    

---

## 3. Projects Collection

**Collection Name:** `projects`

Responsible for storing projects created by registered developers.

### Fields

|Field|Data Type|Constraints|
|---|---|---|
|_id|ObjectId|Primary identifier|
|name|String|Required, max 80 characters|
|description|String|Optional, max 1000 characters|
|owner|ObjectId|Required, reference to User|
|createdAt|Date|Automatically generated|
|updatedAt|Date|Automatically generated|

### Example Document

```
{
  "_id": "PROJECT_OBJECT_ID",
  "name": "FixFlow",
  "description": "A developer issue management platform",
  "owner": "USER_OBJECT_ID",
  "createdAt": "2026-12-16T10:00:00.000Z",
  "updatedAt": "2026-12-16T10:00:00.000Z"
}
```

### Important Rules

- Every project must belong to an existing user.
    
- A user can own multiple projects.
    
- Only the project owner can access or modify the project.
    
- Deleting a project must also remove its associated issues.
    

---

## 4. Issues Collection

**Collection Name:** `issues`

Responsible for storing bugs, features, and development tasks.

### Fields

|Field|Data Type|Constraints|
|---|---|---|
|_id|ObjectId|Primary identifier|
|project|ObjectId|Required, reference to Project|
|title|String|Required, max 120 characters|
|description|String|Required, max 5000 characters|
|type|String|bug, feature, task|
|priority|String|low, medium, high, critical|
|status|String|todo, in_progress, in_review, done|
|dueDate|Date|Optional|
|bugDetails|Object|Optional|
|createdAt|Date|Automatically generated|
|updatedAt|Date|Automatically generated|

### Bug Details Subdocument

The bugDetails object contains:

|Field|Data Type|Constraints|
|---|---|---|
|stepsToReproduce|String|Optional|
|expectedBehavior|String|Optional|
|actualBehavior|String|Optional|
|environment|String|Optional|

These fields are primarily used when the issue type is Bug.

### Example Document

```
{
  "_id": "ISSUE_OBJECT_ID",
  "project": "PROJECT_OBJECT_ID",
  "title": "Login form validation fails",
  "description": "The login form accepts invalid email formats.",
  "type": "bug",
  "priority": "high",
  "status": "todo",
  "dueDate": null,
  "bugDetails": {
    "stepsToReproduce": "Enter an invalid email and submit the form.",
    "expectedBehavior": "The system should display a validation error.",
    "actualBehavior": "The form submits the invalid value.",
    "environment": "Chrome on Windows 11"
  },
  "createdAt": "2026-12-16T10:00:00.000Z",
  "updatedAt": "2026-12-16T10:00:00.000Z"
}
```

### Important Rules

- Every issue must belong to an existing project.
    
- Each issue must have a valid type, priority, and status.
    
- Only the owner of the associated project can manage its issues.
    
- Bug-specific information is optional.
    
- When the issue type is not Bug, bugDetails should be empty or omitted.
    

---

## 5. Planned Collections

### 5.1 Comments Collection

**Collection Name:** `comments`

Planned for the next development phase.

|Field|Data Type|Constraints|
|---|---|---|
|_id|ObjectId|Primary identifier|
|issue|ObjectId|Reference to Issue|
|user|ObjectId|Reference to User|
|content|String|Required|
|createdAt|Date|Automatically generated|
|updatedAt|Date|Automatically generated|

Each comment belongs to one issue and is written by one user.

### 5.2 Activities Collection

**Collection Name:** `activities`

Planned for tracking important changes.

|Field|Data Type|Constraints|
|---|---|---|
|_id|ObjectId|Primary identifier|
|project|ObjectId|Reference to Project|
|issue|ObjectId|Reference to Issue, optional|
|actor|ObjectId|Reference to User|
|action|String|Required|
|details|Object|Additional change information|
|createdAt|Date|Automatically generated|

Examples of recorded activities:

- Project created.
    
- Issue created.
    
- Issue priority changed.
    
- Issue status changed.
    
- Issue deleted.
    

---

## 6. Relationships

|Relationship|Cardinality|Implementation|
|---|---|---|
|User → Projects|One-to-Many|Project.owner|
|Project → Issues|One-to-Many|Issue.project|
|Issue → Comments|One-to-Many|Comment.issue|
|User → Comments|One-to-Many|Comment.user|
|Project → Activities|One-to-Many|Activity.project|
|User → Activities|One-to-Many|Activity.actor|

The first two relationships are implemented in the MVP.

---

## 7. Indexing Strategy

Indexes will be used to improve frequently executed database queries.

### Users

- Unique index on email.
    

### Projects

- Compound index on owner and createdAt.
    

Purpose: Retrieve a user's projects efficiently, ordered by creation date.

### Issues

- Compound index on project and createdAt.
    
- Compound index on project and status.
    
- Compound index on project and priority.
    
- Text index on title and description.
    

Purpose:

- Retrieve project issues efficiently.
    
- Filter issues by status and priority.
    
- Search issue descriptions and titles.
    

Additional indexes will be considered after evaluating actual query patterns.

---

## 8. Data Integrity & Deletion Strategy

### Project Deletion

When a project is deleted:

1. Verify that the authenticated user owns the project.
    
2. Delete all issues associated with the project.
    
3. Delete the project itself.
    

This operation should use a MongoDB transaction when supported by the deployment environment, so the related deletions either complete together or roll back together.

### Issue Deletion

An issue can only be deleted by the owner of its associated project.

### User Ownership

Every protected operation must verify ownership on the backend.

---

## 9. Database Design Decisions

### Why Referencing?

Referencing keeps independently managed entities in separate collections and avoids duplicating complete documents.

### Why Separate Issues?

Projects may contain many issues. Keeping issues in their own collection allows independent querying, filtering, pagination, and management.

### Why Embedded Bug Details?

Bug reproduction information is closely related to the issue itself and does not need an independent collection in the MVP.

### Why Separate Activities?

Activity records are historical records that may grow over time and have a different purpose from the main project and issue documents.

---

**End of Document — FixFlow Database Design v1.0**