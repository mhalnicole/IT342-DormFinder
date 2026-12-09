# DormFinder: Student Boarding House and Dormitory Listing System
### IT342 - Systems Integration and Architecture 1 | Cebu Institute of Technology - University
**Project Increment 3: Core System Features (Listings, Search, Viewing Appointments)**  
**Author:** Mhalia Nicole P. Paton-og (`mhals`)  
**Academic Term:** First Semester, A.Y. 2026-2027  
**Official Completion Report:** [`docs/Increment-3-Completion-Report.pdf`](docs/Increment-3-Completion-Report.pdf)  

---

## 1. Project Overview & Scope Alignment
**DormFinder** is a centralized web application designed to connect university students of Cebu Institute of Technology - University (CIT-U) with local accredited boarding house landlords and dormitory operators in surrounding barangays (Sambag 1, Sambag 2, Punta Princesa, Basak San Nicolas, and Guadalupe).

This repository contains the integrated implementation of **Project Increment 1 (User Accounts and Authentication)**, **Project Increment 2 (User Profile and Password Management)** and **Project Increment 3 (Core System Features)**, aligned with the approved **Software Requirements Specification (SRS)**:
- **Feature 1:** User Authentication and Role-Based Access Control (FR-001 to FR-006)
- **Feature 1 Extension:** Profile Management, Self-Service Password Reset, and Authenticated Password Change
- **Feature 2:** Dormitory and Room Listing Management (FR-007, FR-008, FR-010, FR-011)
- **Feature 3:** Room Search and Filters (FR-013, FR-014)
- **Feature 4:** Viewing Appointment Scheduling (FR-020, FR-021, FR-022, FR-024)
- **Role-Based Portals:** Separate, dedicated interfaces for **Students**, **Landlords**, and **Administrators**
- **Architecture:** Full three-tier integration (ReactJS Frontend + Spring Boot 3 Backend + MariaDB/MySQL Database)

---

## 2. Implemented Features Summary

### Increment 1 Core Features (Preserved & Fully Operational)
1. **User Account Creation (Registration):**
   - Dual-role registration workflow supporting **College Students** and **Boarding House Landlords**.
   - Input field validation, duplicate account prevention, and password hashing with **BCrypt (strength 12)**. Passwords need at least 8 characters, the same rule as reset and change password.
   - Atomic database persistence across relational tables (`users`, `student_profiles`, `landlord_profiles`).
2. **User Login and Logout:**
   - Authenticates credentials via Spring Security's `AuthenticationManager`.
   - Issues cryptographic **HMAC-SHA256 JWT tokens** valid for 24 hours.
   - Clean 401 Unauthorized handling, `/api/auth/me` session hydration, and token-clearing logout.
3. **Role-Based User Dashboards:**
   - Dedicated portals for Student (`/student/dashboard`), Landlord (`/landlord/dashboard`), and Admin (`/admin/dashboard`).
   - Protected client routing (`ProtectedRoute`, `RoleRoute`) and backend method-level security (`@PreAuthorize`).

### Increment 2 Core Features (User Profile and Password Management)
1. **User Profile Management:**
   - Authenticated users can view and edit their own profile information via `/profile` and their role dashboard tabs.
   - **Student Profile:** In-place editing of first name, last name, mobile phone number, academic program/course, year level (1 to 5), gender, and emergency contact.
   - **Landlord Profile:** In-place editing of first name, last name, mobile phone number, business permit number, and office/management address.
   - **Profile Isolation:** SecurityContext-backed user resolution guarantees users can only update their own records, preventing unauthorized profile modifications.
2. **Reset Password (Forgot Password):**
   - Accessible from the login screen (`/forgot-password`).
   - Generates a secure, single-use, 15-minute expiring token (`PasswordResetToken` table) and emails the reset link to the registered address (Spring Mail, Gmail SMTP). The email has a **Reset my password** button, the full link as a backup, and a plain-text copy for simple mail apps. The reset page reads the token from the link and never shows it to the user.
   - Always shows the same message, so the page does not reveal which emails are registered.
   - Real-time token verification endpoint (`GET /api/auth/verify-reset-token`).
   - Reset submission (`POST /api/auth/reset-password`) validates minimum 8-character length, enforces non-reuse of existing password, updates BCrypt hash, and marks token as used (`is_used = true`).
3. **Change Password:**
   - Authenticated users can change passwords from their profile or dashboard security tabs.
   - Strictly verifies current password matching against the stored BCrypt hash.
   - Enforces new password complexity and mismatch prevention.
   - Records the change time (`password_changed_at`), so login tokens issued before the change stop working. The user is signed out and asked to sign in again.

### Increment 3 Core Features (Listings, Search and Viewing Appointments)
1. **Property and Room Listing Management (Landlord, `/landlord/listings`):**
   - Create, edit and delete properties: name, classification, address, barangay, gender restriction, curfew and house rules (FR-007).
   - Add, edit and delete rooms under a property: room type (Single, Shared, Bedspace), capacity, vacant slots, monthly rate, security deposit, description and amenities (Wi-Fi, aircon, private bathroom, kitchen access) (FR-008). Editing rates and descriptions and deleting rooms is covered by FR-011.
   - Change a room's status to Available, Fully Occupied or Under Maintenance. Only Available rooms appear in student search (FR-010).
   - Landlords can only see and change their own properties and rooms.
2. **Room Search and Filters (Student, `/student/search`):**
   - Keyword search on property name, address and barangay (FR-013).
   - Filters for price range, room type, gender restriction and amenities (FR-014). Sorting by price is part of FR-018 (partial).
3. **Viewing Appointments:**
   - Students book a viewing for a room with a date (up to 60 days ahead), a fixed time slot and optional notes (FR-020). A Male only or Female only room can only be booked by a student of that gender. Time slots already confirmed for that room and date are hidden from the list.
   - Landlords see requests at `/landlord/appointments` and confirm or decline them, then mark confirmed visits as completed (FR-021).
   - Students track and cancel their requests at `/student/appointments` (FR-022).
   - A time slot that is already confirmed for a room cannot be booked or confirmed again (FR-024, partial: booked slots are not yet hidden in the picker).
4. **Dashboards:** The student and landlord dashboards show real counts (properties, rooms, pending and active viewing requests) and link to the new pages.

Not included in Increment 3: room photos and maps. Both were added later (see Project Hardening and Maps below).

### Project Hardening
1. **Error responses:** Every API error returns the same JSON shape (`success`, `message`) with the right status code: 400 for bad input, 401 for a missing or expired login, 403 for the wrong role, 404 for a missing record or another user's record, 409 for duplicates and conflicts, 503 when an outside service is down, and 500 with a general message (no stack traces).
2. **Pagination:** Room search and the admin user list return one page at a time (`page`, `size`, `totalElements`, `totalPages`). The pages show Previous and Next buttons.
3. **Data safety:** A room or property with pending or confirmed viewings cannot be deleted (409). Save, confirm, decline, cancel and upload buttons are disabled while a request is running, so a double click does not send it twice.
4. **Room photo gallery (Cloudinary, FR-009, FR-012):** Landlords upload up to 6 JPG, PNG or WEBP photos per room (5 MB each) from My Listings. The first photo is the cover shown on the room card. Landlords can make any photo the cover or delete it. Students click the card photo to open a gallery with arrows, thumbnails and keyboard support.
5. **Outside services:** Gmail SMTP and Cloudinary both use connect and read timeouts. If either one is down or not set up, the app does not crash. The user sees a clear message and the backend logs the cause.

### Maps and Distance to CIT-U (FR-015 to FR-017)
1. **Map pin (Landlord):** In the property form, the landlord clicks the map to drop a pin on the boarding house. The latitude and longitude are saved on the property. Both must be set together, or neither.
2. **Distance (Student):** Each room card shows how far the property is from CIT-U, for example `1.6 km from CIT-U`. The backend works this out as a straight-line distance with the Haversine formula, so no paid API is needed.
3. **Map views (Student):** Show Map on the search page puts every place that matches the search on one map (up to 50 rooms), next to the CIT-U marker. The booking form shows the room's location too.
4. **Sort:** Students can sort results by Nearest to CIT-U. Rooms without a pin come last.
5. **Map tiles:** The map uses Leaflet with free OpenStreetMap tiles, so there is no API key. If the tiles cannot load (no internet), the rest of the page still works.

### Property Verification (FR-029, FR-030)
1. **Pending by default:** Every new property starts as `PENDING`. Students only see and book rooms in `APPROVED` (Verified) places. Booking a room in an unverified place is refused by the backend too.
2. **Permit upload (Landlord):** On My Listings, the landlord uploads a photo of the business permit or barangay clearance for each place. It is stored on Cloudinary.
3. **Review queue (Admin):** The admin dashboard lists places by status. The admin views the permit, then chooses **Approve**, **Request Resubmission** or **Reject**. A reason is required to reject or request resubmission, and a place cannot be approved without a permit document.
4. **Resubmission:** When a rejected or returned place is edited, or a new permit is uploaded, it goes back to `PENDING` for another review.
5. **Badge:** Approved places show a green **Verified** badge on the student's room cards.
6. **Verified landlord:** When the admin approves a landlord's first place, the landlord's account is marked as verified.
7. **Fresh install:** The database starts with the demo accounts only. Log in as the landlord, add a place with rooms and a permit, then approve it as the admin before students can see it.

### Phone Use
1. **Phone layout:** Every page fits a phone screen (tested at 375 px wide). Forms switch to one column and buttons wrap instead of running off the screen.
2. **Install as an app (PWA):** The site has an app name, icons and a manifest. On iPhone, open it in Safari and tap Share, then Add to Home Screen. On Android, open it in Chrome and tap the menu, then Add to Home screen. It opens full screen with the DormFinder icon.
3. **Sharing a test link:** Phones need to reach the laptop running the app. A free Cloudflare quick tunnel works for this: run `cloudflared tunnel --url http://localhost:5173`, then start the backend with `FRONTEND_URL` set to the tunnel address so password reset emails link to it. The Vite settings already accept `trycloudflare.com` addresses.

---

## 3. Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | ReactJS + Vite | 18.2 / 5.1 | Responsive Single-Page Application (SPA) |
| **Routing & State**| React Router DOM + Context API | 7.x | Client-side routing, route guards, auth state |
| **Icons & UI** | Lucide React + Tailwind CSS | 0.344 | Modern clean dashboard styling and iconography |
| **Backend** | Spring Boot | 3.2.4 | RESTful web services and business logic |
| **Security** | Spring Security + JJWT | 6.x / 0.11.5 | BCrypt hashing, JWT issuance and token verification |
| **Persistence** | Spring Data JPA / Hibernate | 3.2.4 | Object-Relational Mapping (ORM) |
| **Database** | MariaDB / MySQL Server | 10.4 / 8.0 | Relational database (`localhost:3306`) |
| **Maps** | Leaflet + React Leaflet + OpenStreetMap tiles | 1.9 / 4.2 | Property map pins and the CIT-U marker |

---

## 4. Demo Accounts (Pre-Seeded in Database)

The backend includes a `DataInitializer` that automatically seeds test accounts on the first run:

| Role | Email | Password | Pre-Configured SRS Profile Details |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@dormfinder.com` | `Admin@123` | System Administrator, CIT-U Housing Office |
| **STUDENT** | `student@cit.edu` | `Student@123` | Juan Dela Cruz, ID: `23-0065-102`, BSIT Year 3 |
| **LANDLORD** | `landlord@dormfinder.com` | `Landlord@123` | Maria Santos, Permit: `BP-CEBU-2026-9041`, Sambag 1 |

---

## 5. Step-by-Step Setup & Execution Instructions

### Prerequisites
1. **Java Development Kit (JDK 17 or higher)** installed.
2. **Node.js (v18 or higher)** and **npm** installed.
3. **MariaDB or MySQL Server** running on `localhost:3306`.

### Step 1: Clone the Repository
```bash
git clone https://github.com/mhalnicole/IT342-DormFinder.git
cd IT342-DormFinder
```

### Step 2: Set Up the Database
Open your MySQL or MariaDB command line (or phpMyAdmin / MySQL Workbench) and run:
```sql
CREATE DATABASE IF NOT EXISTS dormfinder_db;
```
> **Note:** By default the backend connects as user `root` with an empty password (the XAMPP default). Change this with the environment variables below.

### Environment Variables
No secrets are stored in the repository. The backend reads them from environment variables:

| Variable | Needed? | Default when not set |
| --- | --- | --- |
| `JWT_SECRET` | Recommended | A random key is made at startup, so everyone must log in again after a restart. Use at least 32 characters. |
| `DB_URL` | Optional | `jdbc:mariadb://localhost:3306/dormfinder_db?createDatabaseIfNotExist=true` |
| `DB_USERNAME` | Optional | `root` |
| `DB_PASSWORD` | Optional | empty |
| `FRONTEND_URL` | Optional | `http://localhost:5173` (the only origin CORS allows, also used in reset links) |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Optional | Reset links are printed in the backend console instead of emailed |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Photo upload shows "Photo upload is not available right now" |

Example in Windows PowerShell, before starting the backend:
```bash
$env:JWT_SECRET="replace-with-a-long-random-string-of-32-or-more-characters"
```

### Step 3: Run the Spring Boot Backend
Open a terminal in the `backend` folder:
```bash
cd backend
# Windows:
.\mvnw.cmd spring-boot:run

# Linux / macOS:
./mvnw spring-boot:run
```
The backend starts on **`http://localhost:8080`**. Schema tables and seed accounts are initialized automatically.

### Step 4: Run the React Frontend
Open a second terminal in the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
The frontend starts on **`http://localhost:5173`**.

Open your browser and navigate to **`http://localhost:5173`**.

### Step 5 (Optional): Set Up Password Reset Emails
Forgot Password sends the reset link by email through Gmail. Create a Gmail App Password (Google Account, Security, 2-Step Verification, App passwords), then set these before starting the backend:
```bash
# Windows PowerShell:
$env:MAIL_USERNAME="yourgmail@gmail.com"
$env:MAIL_PASSWORD="your-16-character-app-password"
```
If they are not set, the backend prints the reset link in its console instead of sending an email. If Gmail cannot be reached within 5 seconds, the user sees "We could not send the reset email right now."

### Step 6 (Optional): Set Up Room Photos
Create a free Cloudinary account, open the dashboard and copy the cloud name, API key and API secret. Set them before starting the backend:
```bash
# Windows PowerShell:
$env:CLOUDINARY_CLOUD_NAME="your-cloud-name"
$env:CLOUDINARY_API_KEY="your-api-key"
$env:CLOUDINARY_API_SECRET="your-api-secret"
```
The keys stay on the backend only. The browser never sees them.

### Running the Tests
The tests do not need the database, Gmail or Cloudinary. Outside services are replaced with mocks, so the tests run the same on any computer.
```bash
cd backend
# Windows:
.\mvnw.cmd test
# Linux / macOS:
./mvnw test
```
Expected result: `Tests run: 70, Failures: 0, Errors: 0`. Some ERROR lines appear in the output on purpose. They come from the tests that pretend Gmail or Cloudinary is down.

What the tests cover:

| Test file | What it checks |
| --- | --- |
| `controller/ApiErrorHandlingTest` | Real security rules and error handler: valid requests (200, 201), bad input (400), no login (401), wrong role (403), another landlord's room (404), delete blocked by viewings (409), Gmail or Cloudinary down (503), pagination |
| `service/ExternalServiceTest` | Cloudinary with missing keys or no connection, Gmail failure, and Gmail not set up |
| `service/AuthServiceTest`, `UserServiceTest`, `PasswordResetServiceTest` | Register, profile, change password, forgot and reset password rules |
| `service/ListingServiceTest`, `AppointmentServiceTest` | Listing ownership, delete rules, map pin and distance to CIT-U, nearest sort, room photo gallery, property verification, booking and appointment status rules |
| `security/JwtUtilTest` | Creating and checking login tokens |

To run one test file only: `.\mvnw.cmd test -Dtest=ApiErrorHandlingTest`

---

## 6. REST API Endpoints Overview

### Public & Authentication Endpoints
- `POST /api/auth/register` - Register a new Student or Landlord account
- `POST /api/auth/login` - Authenticate credentials and receive a signed JWT
- `GET /api/auth/me` - Validate active session token and retrieve current user info
- `POST /api/auth/logout` - Terminate authenticated session
- `POST /api/auth/forgot-password` - Email a password reset link to a registered address
- `GET /api/auth/verify-reset-token` - Verify single-use reset token validity and expiry
- `POST /api/auth/reset-password` - Reset password with verified token and new credentials

### Authenticated User Profile & Security Endpoints
- `GET /api/users/profile` - Retrieve current authenticated user's profile and credentials
- `PUT /api/users/profile` - Update authenticated user's profile details and role attributes
- `PUT /api/users/change-password` - Change password verifying current password and new password

### Protected Role-Based Endpoints
- `GET /api/student/dashboard` - Retrieve student-specific metrics and profile (*Requires `ROLE_STUDENT`*)
- `GET /api/landlord/dashboard` - Retrieve landlord property, room and viewing request counts (*Requires `ROLE_LANDLORD`*)
- `GET /api/admin/dashboard` - Retrieve system health and user counts (*Requires `ROLE_ADMIN`*)
- `GET /api/admin/users` - List registered users one page at a time. Optional `keyword`, `page` (from 0) and `size` (1 to 50, default 10) (*Requires `ROLE_ADMIN`*)
- `PATCH /api/admin/users/{id}/toggle-status` - Activate or deactivate an account (*Requires `ROLE_ADMIN`*)
- `GET /api/admin/properties?status=PENDING` - Verification queue. `status` is `PENDING`, `APPROVED`, `REJECTED` or `NEEDS_RESUBMISSION` (*Requires `ROLE_ADMIN`*)
- `PATCH /api/admin/properties/{id}/verification` - Save a decision. Body: `status` and `note` (note required to reject or request resubmission) (*Requires `ROLE_ADMIN`*)

### Listing Endpoints (*Requires `ROLE_LANDLORD`*)
- `GET /api/landlord/properties` - List my properties with their rooms
- `POST /api/landlord/properties` - Create a property
- `PUT /api/landlord/properties/{id}` - Update a property
- `POST /api/landlord/properties/{id}/permit` - Upload the permit document for review (form field `file`, JPG, PNG or WEBP, up to 5 MB)
- `DELETE /api/landlord/properties/{id}` - Delete a property and its rooms (blocked with 409 while a room has pending or confirmed viewings)
- `POST /api/landlord/properties/{id}/rooms` - Add a room to a property
- `PUT /api/landlord/rooms/{id}` - Update a room
- `PATCH /api/landlord/rooms/{id}/status` - Change a room's availability status
- `POST /api/landlord/rooms/{id}/photo` - Add a room photo to Cloudinary (form field `file`, JPG, PNG or WEBP, up to 5 MB, 6 per room)
- `PATCH /api/landlord/rooms/{roomId}/photos/{photoId}/cover` - Make a photo the cover
- `DELETE /api/landlord/rooms/{roomId}/photos/{photoId}` - Delete a room photo
- `DELETE /api/landlord/rooms/{id}` - Delete a room (blocked with 409 while it has pending or confirmed viewings)

### Search and Appointment Endpoints
- `GET /api/student/rooms` - Search available rooms with keyword, price, type, gender, amenity and sort parameters, plus `page` (from 0) and `size` (1 to 50, default 9) (*Requires `ROLE_STUDENT`*)
- `GET /api/student/rooms/{id}` - Get one room's details (*Requires `ROLE_STUDENT`*)
- `GET /api/student/appointments/time-slots` - List the bookable time slots. Add `?roomId=&date=` to leave out slots already confirmed for that room and date (*Requires `ROLE_STUDENT`*)
- `POST /api/student/appointments` - Request a viewing (*Requires `ROLE_STUDENT`*)
- `GET /api/student/appointments` - List my viewing requests (*Requires `ROLE_STUDENT`*)
- `PATCH /api/student/appointments/{id}/cancel` - Cancel my viewing request (*Requires `ROLE_STUDENT`*)
- `GET /api/landlord/appointments` - List viewing requests for my rooms (*Requires `ROLE_LANDLORD`*)
- `PATCH /api/landlord/appointments/{id}/confirm` - Confirm a pending request (*Requires `ROLE_LANDLORD`*)
- `PATCH /api/landlord/appointments/{id}/decline` - Decline a pending request (*Requires `ROLE_LANDLORD`*)
- `PATCH /api/landlord/appointments/{id}/complete` - Mark a confirmed visit as completed (*Requires `ROLE_LANDLORD`*)

---

## 7. Project Documentation
- **Software Requirements Specification (SRS):** Prepared using CIT-U IT342 SRS specification.
- **Project Increment 2 Completion Report:** [`docs/Increment-2-Completion-Report.pdf`](docs/Increment-2-Completion-Report.pdf)
- **Project Increment 3 Completion Report:** [`docs/Increment-3-Completion-Report.pdf`](docs/Increment-3-Completion-Report.pdf)

---

## 8. License & Academic Integrity
Developed by **Mhalia Nicole P. Paton-og** for **IT342: Systems Integration and Architecture 1**, College of Computer Studies, Cebu Institute of Technology - University. All rights reserved.
