# FixFlow — Software Requirements Specification (SRS)

**Version:** 1.0  
**Project:** FixFlow  
**Project Type:** Full-Stack Web Application  
**Technology:** MERN Stack

---

## 1. Introduction

### 1.1 Purpose

FixFlow is a web-based issue and project management platform designed to help individual developers organize their software projects, track bugs, manage development tasks, and monitor project progress.

This document defines the functional and non-functional requirements of FixFlow and describes the expected system behavior.

### 1.2 Scope

The system allows registered developers to create and manage personal projects and their associated issues through a centralized workspace.

The main capabilities include:

- User authentication and authorization.
    
- Project management.
    
- Issue and bug tracking.
    
- Search, filtering, sorting, and pagination.
    
- Interactive Kanban board.
    
- Dashboard analytics.
    

### 1.3 Target Users

**Individual Developers**

Developers who need to organize their personal software projects, manage tasks, and track bugs throughout the development process.

---

## 2. User Roles

### 2.1 Registered User

A registered user can:

- Create and manage personal projects.
    
- Create, update, and delete issues within owned projects.
    
- View project progress.
    
- Organize issues using a Kanban board.
    
- Search and filter issues.
    
- View dashboard statistics.
    

### 2.2 Guest User

A guest user can:

- Access the public landing page.
    
- Register for a new account.
    
- Log in to an existing account.
    

A guest cannot access protected application resources.

**Note:** FixFlow is designed for individual developers in its first version. Team collaboration and multi-user project membership are outside the initial scope.

---

## 3. Functional Requirements

### FR-01: User Registration

The system shall allow new users to create an account by providing:

- Name.
    
- Email address.
    
- Password.
    
- Password confirmation.
    

The system shall:

- Validate all required fields.
    
- Validate email format.
    
- Prevent duplicate email registration.
    
- Securely hash passwords before storing them.
    

### FR-02: User Authentication

The system shall allow registered users to:

- Log in using their email and password.
    
- Log out securely.
    
- Access protected resources only after successful authentication.
    

The system shall use JWT-based authentication.

### FR-03: User Authorization

The system shall ensure that users can access and modify only their own projects and associated issues.

Every protected resource request must be checked on the backend.

### FR-04: Project Management

The system shall allow authenticated users to:

- Create a project.
    
- View all their projects.
    
- View project details.
    
- Update project information.
    
- Delete a project.
    

Each project shall contain:

- Project name.
    
- Description.
    
- Creation date.
    
- Last updated date.
    
- Project owner.
    

### FR-05: Issue Management

The system shall allow users to create, view, update, and delete issues belonging to their projects.

Each issue shall contain:

- Title.
    
- Description.
    
- Issue type.
    
- Priority.
    
- Status.
    
- Optional due date.
    
- Creation date.
    
- Last updated date.
    
- Associated project.
    

### FR-06: Issue Types

The system shall support the following issue types:

- Bug.
    
- Feature.
    
- Task.
    

### FR-07: Issue Priorities

The system shall support four priority levels:

- Low.
    
- Medium.
    
- High.
    
- Critical.
    

### FR-08: Issue Status Management

The system shall support the following statuses:

- To Do.
    
- In Progress.
    
- In Review.
    
- Done.
    

Users shall be able to change an issue's status through the issue details interface or the Kanban board.

### FR-09: Bug Reporting Details

For issues of type Bug, the system shall provide optional fields for:

- Steps to Reproduce.
    
- Expected Behavior.
    
- Actual Behavior.
    
- Environment / Browser.
    

These fields help developers document and investigate software defects.

### FR-10: Issue Search and Filtering

The system shall allow users to:

- Search issues by title or description.
    
- Filter issues by status.
    
- Filter issues by priority.
    
- Filter issues by type.
    
- Combine multiple filters.
    

Filtering and searching shall be processed on the backend.

### FR-11: Sorting and Pagination

The system shall support:

- Sorting issues by creation date.
    
- Sorting issues by priority.
    
- Pagination of issue results.
    

The API shall return pagination information, including the current page and total number of results.

### FR-12: Kanban Board

The system shall display issues in columns according to their status.

Users shall be able to move issues between columns using drag-and-drop interactions.

The updated status shall be persisted in the database.

### FR-13: Dashboard Analytics

The dashboard shall display:

- Total number of projects.
    
- Total number of issues.
    
- Number of completed issues.
    
- Number of pending issues.
    
- Number of issues grouped by status.
    
- Number of issues grouped by priority.
    

Statistics shall be calculated using database queries rather than hardcoded values.

---

## 4. Business Rules

**BR-01:** Every project must belong to one registered user.

**BR-02:** Every issue must belong to one project.

**BR-03:** A user cannot access another user's projects or issues.

**BR-04:** An issue must have a valid type, priority, and status.

**BR-05:** An issue cannot exist independently of its associated project.

**BR-06:** Deleting a project shall also remove its associated issues after explicit user confirmation.

**BR-07:** Due dates are optional.

**BR-08:** Bug-specific fields are optional and are primarily used for issues of type Bug.

**BR-09:** Dashboard statistics must reflect the user's own projects and issues only.

---

## 5. Non-Functional Requirements

### NFR-01: Security

- Passwords must be hashed before database storage.
    
- Protected endpoints must validate authentication.
    
- Authorization checks must be performed on the backend.
    
- Sensitive information must not be exposed in API responses.
    
- User input must be validated and handled safely.
    

### NFR-02: Performance

- Database queries should retrieve only the necessary data.
    
- Pagination must be used for large issue lists.
    
- Frequently queried fields should be considered for database indexing.
    

### NFR-03: Usability

- The interface should be simple and intuitive.
    
- Users should receive clear feedback after important actions.
    
- Loading, empty, and error states should be handled properly.
    

### NFR-04: Responsiveness

The application should work correctly on:

- Desktop computers.
    
- Tablets.
    
- Mobile devices.
    

### NFR-05: Maintainability

- Code should follow a consistent folder structure.
    
- Backend responsibilities should be separated into routes, controllers, services, and models where appropriate.
    
- Reusable frontend components should be implemented.
    
- Errors should be handled consistently.
    

### NFR-06: Reliability

- Failed operations should return meaningful error responses.
    
- Data changes should be persisted correctly.
    
- Important user flows should be covered by automated tests.
    

---

## 6. Main User Stories

### US-01: Create an Account

As a guest user, I want to register an account so that I can start managing my projects.

**Acceptance Criteria:**

- Registration succeeds with valid information.
    
- Duplicate email addresses are rejected.
    
- Invalid input produces meaningful validation errors.
    
- Passwords are never stored in plain text.
    

### US-02: Create a Project

As a registered developer, I want to create a project so that I can organize my development work.

**Acceptance Criteria:**

- The project is created with valid information.
    
- The project is associated with the authenticated user.
    
- The new project appears in the projects list.
    
- Other users cannot access it.
    

### US-03: Report a Bug

As a developer, I want to report a bug with reproduction details so that I can investigate and resolve it later.

**Acceptance Criteria:**

- A Bug issue can be created within an existing project.
    
- Required fields are validated.
    
- Optional reproduction details can be saved.
    
- The issue appears in the project's issue list.
    

### US-04: Update Issue Status

As a developer, I want to update an issue's status so that I can monitor its progress.

**Acceptance Criteria:**

- An issue can be moved to another status.
    
- The backend persists the new status.
    
- The UI reflects the updated status.
    
- Invalid status values are rejected.
    

### US-05: Filter Issues

As a developer, I want to filter issues by priority and status so that I can focus on specific tasks.

**Acceptance Criteria:**

- Filtering works individually.
    
- Multiple filters can be combined.
    
- Results match the selected criteria.
    
- Pagination works with the active filters.
    

### US-06: View Project Analytics

As a developer, I want to view project statistics so that I can understand my development progress.

**Acceptance Criteria:**

- Statistics are calculated from actual database records.
    
- Counts are limited to the authenticated user's data.
    
- Statistics update when relevant project or issue data changes.
    

---

## 7. Out of Scope

The following features are excluded from Version 1.0:

- Team collaboration.
    
- Real-time chat and notifications.
    
- GitHub API integration.
    
- AI-powered bug detection.
    
- Subscription and payment systems.
    
- Mobile applications.
    

These features may be considered in future versions.

---

## 8. Project Success Criteria

FixFlow Version 1.0 will be considered successful when:

1. Users can register, authenticate, and securely access their own data.
    
2. Project and issue management operations work correctly.
    
3. Search, filtering, sorting, and pagination return accurate results.
    
4. The Kanban board updates issue statuses correctly.
    
5. Dashboard analytics display accurate database-driven statistics.
    
6. The application is responsive across common screen sizes.
    
7. Important backend operations are covered by automated tests.
    
8. The application is deployed and documented.
    

---

**End of Document — FixFlow SRS v1.0**