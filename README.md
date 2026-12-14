# IssueFlow Tracker

IssueFlow Tracker is a full-stack issue management application developed using the MERN stack. It provides a simple and organized way to manage projects, track issues, and collaborate through comments while maintaining secure authentication and authorization.

The application allows authenticated users to create projects, report issues, assign priorities and statuses, and manage discussions through comments. Access to resources is protected using JWT authentication and ownership-based authorization to ensure that users can only access and modify their own data.

This project was developed as part of the Frigga Cloud Software Developer Intern technical assessment to demonstrate full-stack development, REST API design, database integration, authentication, validation, testing, and the effective use of AI-assisted development tools.

---

# Features

## Authentication

- User Registration
- User Login
- Password hashing using bcryptjs
- JWT Authentication
- Protected API routes
- User-specific resource access

## Project Management

- Create Project
- View All Projects
- View Project by ID
- Update Project
- Delete Project
- Owner-based authorization

## Issue Management

- Create Issue
- Retrieve All Issues
- Retrieve Issue by ID
- Update Issue
- Delete Issue
- Priority Management
- Status Management
- Assignee Validation
- Pagination Support

## Comment Management

- Create Comment
- Retrieve Comments for an Issue
- Update Comment
- Delete Comment
- Author-based authorization
- Pagination Support

## Validation & Error Handling

- Request validation
- Email validation
- Password validation
- MongoDB ObjectId validation
- Duplicate email validation
- Ownership verification
- JWT verification
- Appropriate HTTP status codes
- Consistent JSON responses

---

# Technologies Used

## Frontend

- React.js

## Backend

- Node.js
- Express.js

## Database

- MongoDB
- Mongoose

## Authentication

- JSON Web Token (JWT)
- bcryptjs

## API Testing

- Postman

## AI Development Tool

- Code0 VS Code Extension

## Version Control

- Git
- GitHub

---

# Project Structure

```
IssueFlow_Tracker/
│
├── CLIENT_FOLDER/
│
├── SERVER_FOLDER/
│   │
│   ├── Config/
│   │     └── db.js
│   │
│   ├── controllers/
│   │     ├── authController.js
│   │     ├── projectController.js
│   │     ├── issueController.js
│   │     └── commentController.js
│   │
│   ├── middleware/
│   │     └── authMiddleware.js
│   │
│   ├── models/
│   │     ├── User.js
│   │     ├── Project.js
│   │     ├── Issue.js
│   │     └── Comment.js
│   │
│   ├── routes/
│   │     ├── authRoutes.js
│   │     ├── projectRoutes.js
│   │     ├── issueRoutes.js
│   │     └── commentRoutes.js
│   │
│   ├── package.json
│   └── server.js
│
├── Postman/
│     └── IssueFlow.postman_collection.json
│
├── Screenshots/
│
└── README.md
```

---

# Application Architecture

```
                        React Frontend
                               │
                               │ HTTP Requests
                               ▼
                    Express.js REST API
                               │
                ┌──────────────┼──────────────┐
                │              │              │
                ▼              ▼              ▼
        Authentication   Business Logic   Validation
                │              │              │
                └──────────────┼──────────────┘
                               ▼
                        Mongoose Models
                               │
                               ▼
                          MongoDB Database
```

---

# Database Models

The application consists of four primary MongoDB collections.

## User

Stores user account information required for authentication.

Fields

- Name
- Email
- Password (Hashed)
- Created At
- Updated At

---

## Project

Stores projects created by authenticated users.

Fields

- Name
- Description
- Owner
- Members
- Created At
- Updated At

Each project is associated with a single owner. Only the owner can update or delete the project.

---

## Issue

Stores issues created within projects.

Fields

- Title
- Description
- Project
- Reporter
- Assignee
- Priority
- Status
- Due Date
- Created At
- Updated At

Issues are linked to their respective projects and maintain references to reporters and assignees.

---

## Comment

Stores discussions related to issues.

Fields

- Content
- Issue
- Author
- Created At
- Updated At

Only the author of a comment is permitted to update or delete it.

---

# Security Features

The application implements several security measures to protect user data and API access.

- Passwords are securely hashed using bcryptjs before storage.
- JWT-based authentication protects all secured endpoints.
- Protected routes verify the authenticity of access tokens.
- Project ownership validation prevents unauthorized access.
- Comment author validation restricts modification to the original author.
- Input validation is performed before processing every request.
- Invalid ObjectIds are detected before database queries.
- Duplicate user registrations are prevented through unique email validation.
- Consistent error responses avoid exposing internal implementation details.

---
# REST API Endpoints

All protected endpoints require a valid JWT access token.

Authorization Header

```
Authorization: Bearer <JWT_TOKEN>
```

---

## Authentication APIs

| Method | Endpoint | Description | Authentication |
|---------|----------|-------------|----------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login existing user | No |
| GET | `/api/auth/me` | Retrieve authenticated user *(placeholder endpoint)* | Yes |

---

## Project APIs

| Method | Endpoint | Description | Authentication |
|---------|----------|-------------|----------------|
| POST | `/api/projects` | Create a new project | Yes |
| GET | `/api/projects` | Retrieve all projects owned by the user | Yes |
| GET | `/api/projects/:id` | Retrieve a project by ID | Yes |
| PATCH | `/api/projects/:id` | Update a project | Yes |
| DELETE | `/api/projects/:id` | Delete a project | Yes |

---

## Issue APIs

| Method | Endpoint | Description | Authentication |
|---------|----------|-------------|----------------|
| POST | `/api/issues` | Create an issue | Yes |
| GET | `/api/issues` | Retrieve issues | Yes |
| GET | `/api/issues/:id` | Retrieve issue by ID | Yes |
| PATCH | `/api/issues/:id` | Update issue | Yes |
| DELETE | `/api/issues/:id` | Delete issue | Yes |

---

## Comment APIs

| Method | Endpoint | Description | Authentication |
|---------|----------|-------------|----------------|
| POST | `/api/issues/:issueId/comments` | Add comment to an issue | Yes |
| GET | `/api/issues/:issueId/comments` | Retrieve comments for an issue | Yes |
| PATCH | `/api/comments/:commentId` | Update comment | Yes |
| DELETE | `/api/comments/:commentId` | Delete comment | Yes |

---

# Authentication

The application uses JSON Web Tokens (JWT) to secure protected endpoints.

After a successful registration or login, the server returns a JWT access token.

Example response:

```json
{
    "token": "<jwt_token>",
    "user": {
        "id": "...",
        "name": "...",
        "email": "..."
    }
}
```

Include the token in every protected request.

Example

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

# Setup Instructions

## 1. Clone the Repository

```bash
git clone https://github.com/<your-github-username>/IssueFlow_Tracker.git

cd IssueFlow_Tracker
```

---

## 2. Backend Setup

Navigate to the backend folder.

```bash
cd SERVER_FOLDER
```

Install dependencies.

```bash
npm install
```

---

## 3. Frontend Setup

Navigate to the frontend folder.

```bash
cd CLIENT_FOLDER
```

Install dependencies.

```bash
npm install
```

---

# Environment Variables

Create a `.env` file inside the `SERVER_FOLDER`.

Example

```env
PORT=5000

MongoDB_url=your_mongodb_connection_string

JWT_SECRET=your_secure_secret_key
```

The JWT secret should be a strong random string.

---

# Running the Backend

Navigate to the backend directory.

```bash
cd SERVER_FOLDER
```

Start the server.

```bash
npm start
```

Server output

```
Server is running on port 5000
```

---

# Running the Frontend

Navigate to the frontend directory.

```bash
cd CLIENT_FOLDER
```

Run the development server.

```bash
npm run dev
```

The frontend will be available in your browser after the development server starts.

---

# Database

MongoDB is used as the application's primary database.

Collections

- Users
- Projects
- Issues
- Comments

Relationships

- One User → Many Projects
- One Project → Many Issues
- One Issue → Many Comments

---

# Request Validation

The application validates incoming requests before performing database operations.

Examples include:

- Required field validation
- Email format validation
- Password validation
- MongoDB ObjectId validation
- Duplicate email detection
- Ownership verification
- Assignee validation
- Pagination parameter validation
- Unsupported field validation

Invalid requests return appropriate HTTP status codes with descriptive JSON responses.

---

# Error Handling

The backend returns consistent HTTP status codes.

| Status Code | Meaning |
|-------------|---------|
| 200 | Success |
| 201 | Resource Created |
| 400 | Invalid Request |
| 401 | Authentication Required / Invalid Token |
| 404 | Resource Not Found |
| 409 | Duplicate Resource |
| 500 | Internal Server Error |

---

# Postman Collection

All APIs were tested using Postman during development.

The exported collection is included in the repository.

```
Postman/
└── IssueFlow.postman_collection.json
```

To use the collection:

1. Open Postman.
2. Select **Import**.
3. Choose `IssueFlow.postman_collection.json`.
4. Execute the Register or Login request.
5. Copy the returned JWT token.
6. Configure the Authorization header for protected endpoints.

```
Authorization: Bearer <JWT_TOKEN>
```

The collection includes requests for:

- Authentication APIs
- Project APIs
- Issue APIs
- Comment APIs

---

# API Testing

The backend APIs were manually tested using Postman.

Testing covered both successful and failure scenarios to verify validation, authentication, authorization, and expected API responses before integrating the frontend.

---
# Screenshots

The following screenshots demonstrate the successful execution and validation of the application's APIs.

---

## Authentication

### User Registration

> **Add Register API Screenshot Here**

![RegiterApi](Screenshots\Authentication\Correct_register.png)

---

### User Login

> **Add Login API Screenshot Here**

![LoginApi](Screenshots/Authentication/Correct_login.png)

---

### JWT Authentication

> **Add Protected Route Screenshot Here**

![Jwt](Screenshots/Authentication/Project_jwt_check.png)
---

## Project Management

### Create Project

![CreateProject](Screenshots/Projects/Correct_project.png)

---

### Retrieve Projects

![Retrieve](Screenshots/Projects/project_getallproject.png)
![RetrievebyId](Screenshots/Projects/Project_getbyid.png)
---

### Update Project

![Update](Screenshots/Projects/Project_updated.png)

---

### Delete Project

![Delete](Screenshots/Projects/Project_delete.png)

---

## Issue Management

### Create Issue

![CreateIssue](Screenshots/Issues/Correct_issue.png)

---

### Retrieve Issues

![Retrieve](Screenshots/Issues/Issue_getallIssue.png)
![RetrivebyId](Screenshots/Issues/Issue_getIssuebyId.png)

---

### Update Issue

![Update](Screenshots/Issues/Issue_updateIssue.png)

---

### Delete Issue

![Delete](Screenshots/Issues/Issue_delete.png)

---

## Comment Management

### Create Comment

![CreateComment](Screenshots/Comments/Correct_comment.png)

---

### Retrieve Comments

![Retrieve](Screenshots/Comments/Comment_getallcomment.png)
![RetrievebyId](Screenshots/Comments/Comment_getbyid.png)

---

### Update Comment

![Update](Screenshots/Comments/Comment_updatecomment.png)

---

### Delete Comment

![Delete](Screenshots/Comments/Comment_delete.png)

---

# Testing & Validation

All backend APIs were manually validated using Postman.

The testing process included both successful execution paths and various validation scenarios to ensure that the application handled invalid requests appropriately.

The following functionality was verified:

## Authentication

- Successful user registration
- Duplicate email validation
- Email format validation
- Password validation
- Password hashing using bcryptjs
- Successful user login
- Invalid credentials handling
- JWT generation after registration
- JWT generation after login
- Protected route authentication

## Project APIs

- Project creation
- Retrieve all owned projects
- Retrieve project by ID
- Update project
- Delete project
- Owner authorization
- Invalid project ID validation

## Issue APIs

- Issue creation
- Retrieve issues
- Retrieve issue by ID
- Update issue
- Delete issue
- Assignee validation
- Priority validation
- Status validation
- Pagination
- Invalid issue ID validation

## Comment APIs

- Comment creation
- Retrieve comments
- Update comment
- Delete comment
- Author authorization
- Pagination
- Invalid comment ID validation

The API responses, validation rules, and authorization behavior were verified manually using Postman before proceeding to the next implementation stage.

---

# AI Development Experience (Code0)

Code0 was used throughout development to assist with implementing backend components, generating initial code structures, and improving development productivity. Every generated implementation was reviewed, understood, and validated manually before being accepted into the project.

The following development activities were completed using Code0.

---

## 1. Recreated the Backend Models and Authentication Skeleton

### Objective

Recreate the previously developed backend structure after uncommitted work was lost.

### Code0 Contribution

Code0 recreated the following components:

- User model
- Project model
- Issue model
- Comment model
- Authentication MVC skeleton
- Authentication routes
- Middleware placeholders

### Manual Verification

After generation, each model was reviewed field by field to verify:

- Schema structure
- Collection relationships
- Required validations
- Indexes
- References between models

The authentication routes and controller structure were also verified before further implementation.

### Outcome

The backend structure was successfully restored and used as the foundation for the remaining development.

---

## 2. User Registration and Login

### Objective

Implement secure user authentication.

### Code0 Contribution

Code0 assisted with implementing:

- User registration
- User login
- Password hashing using bcryptjs
- Password verification
- Duplicate email handling
- Request validation
- Error responses

JWT token generation was later added after approval.

### Manual Verification

The implementation was reviewed line by line to understand:

- Input validation
- Password hashing
- Email normalization
- bcrypt password comparison
- JWT generation
- HTTP response codes

The APIs were validated using Postman for both successful and failure scenarios.

### Outcome

Secure user registration and login functionality was successfully completed.

---

## 3. JWT Authentication and Project CRUD

### Objective

Secure project operations using authenticated users.

### Code0 Contribution

Code0 implemented:

- JWT verification middleware
- Owner-scoped Project CRUD operations
- Ownership validation
- Protected API routes

### Manual Verification

The generated implementation was reviewed to understand:

- JWT verification flow
- Protected route handling
- Ownership checks
- Database queries
- Error handling

Every Project API was tested using Postman.

### Outcome

Only authenticated project owners can create, retrieve, update, and delete their own projects.

---

## 4. Issue Management

### Objective

Develop complete Issue CRUD functionality.

### Code0 Contribution

Code0 assisted in implementing:

- Issue CRUD operations
- Assignee validation
- Priority validation
- Status validation
- Pagination
- Ownership verification

### Manual Verification

Each controller was reviewed line by line to understand:

- Validation logic
- MongoDB queries
- Pagination
- Authorization
- Error handling

All Issue APIs were manually tested using Postman.

### Outcome

Issue management functionality was completed with validation, authorization, and pagination support.

---

## 5. Comment Management

### Objective

Implement comments for issues.

### Code0 Contribution

Code0 generated:

- Comment CRUD APIs
- Author authorization
- Issue ownership validation
- Pagination support

### Manual Verification

The generated implementation was reviewed to verify:

- Authorization rules
- Query logic
- Pagination
- Response formats
- Validation behavior

Every Comment API was validated using Postman.

### Outcome

Comment functionality was successfully integrated and tested.

---

# Independent Verification

Although Code0 assisted during development, every generated implementation was independently reviewed before acceptance.

The following activities were performed manually:

- Reviewed generated code line by line
- Understood controller logic
- Verified validation rules
- Verified MongoDB queries
- Tested every endpoint using Postman
- Verified authentication and authorization
- Debugged runtime errors
- Confirmed expected API responses before proceeding to the next module

This approach ensured that the final implementation was understood, validated, and functioning correctly rather than being accepted without verification.

---
# Known Limitations

The current implementation focuses on the backend functionality required for the technical assessment. The following features are not included in this version:

- Password reset functionality
- Email verification
- File or image attachments for issues
- Role-based access control
- Real-time notifications
- Activity history and audit logs

These features can be considered for future development if the project is extended.

---

# Repository Contents

```
IssueFlow_Tracker/
│
├── CLIENT_FOLDER/
│
├── SERVER_FOLDER/
│
├── Screenshots/
│
├── Postman/
│     └── IssueFlow.postman_collection.json
│
└── README.md
```

---

# Submission Checklist

The repository contains:

- Backend source code
- Frontend source code
- README documentation
- Postman Collection
- API validation screenshots
- Project structure
- Setup instructions
- Environment configuration guide
- Code0 development summary

---

# GitHub Repository Setup

Before publishing the repository, ensure that:

- `.env` is included in `.gitignore`
- `node_modules` is **not** committed
- Sensitive credentials are removed
- The repository is set to **Public**
- The README is updated with screenshots
- The Postman collection is included in the `Postman` folder

---

# Screenshots Folder Structure

Store screenshots using the following structure.

```
Screenshots/
│
├── Authentication/
│      ├── register.png
│      ├── login.png
│      └── jwt.png
│
├── Projects/
│      ├── create-project.png
│      ├── get-projects.png
│      ├── update-project.png
│      └── delete-project.png
│
├── Issues/
│      ├── create-issue.png
│      ├── get-issues.png
│      ├── update-issue.png
│      └── delete-issue.png
│
└── Comments/
       ├── create-comment.png
       ├── get-comments.png
       ├── update-comment.png
       └── delete-comment.png
```

The screenshots referenced throughout this README should be placed in these folders.

---

# Postman Collection

The exported Postman collection is available inside:

```
Postman/
└── IssueFlow.postman_collection.json
```

Import this collection into Postman to execute the API requests.

Protected endpoints require a valid JWT access token obtained from either the Register or Login API.

---

# Author

**Rithish K**

B.E. Computer Science and Engineering

GitHub:
> Add your GitHub profile link here.

---

# Acknowledgements

This project was developed as part of the **Frigga Cloud Software Developer Intern Technical Assessment**.

Development was supported using the **Code0 VS Code Extension** for selected implementation tasks. All generated code was manually reviewed, understood, tested, and validated before being incorporated into the final application.

---

# License

This project was developed for educational and technical assessment purposes.

It may be referenced for learning and demonstration purposes but should not be reused for commercial distribution without permission.