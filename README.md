# Full-Stack Blog with Authentication (CodTech IT Solutions — Task 1)

A full-stack blogging web application built as **Task 1** for the **CodTech IT Solutions** Full Stack Web Development internship[cite: 1, 23]. It supports account registration, login/logout with HMAC-signed HTTP-only cookies, password hashing with `bcryptjs`, SQLite persistence via `better-sqlite3`, and owner-restricted CRUD operations on blog posts.

## Features

- **Authentication & Session Management**: Register accounts, log in, persist sessions across refreshes with `HttpOnly` cookies, and log out.
- **Public Blog Feed**: View all published posts with author attribution and timestamps.
- **Owner-Restricted CRUD**: Authenticated users can publish posts and edit or delete only posts they own (`403 Forbidden` enforced on the backend for non-owners).
- **XSS-Safe Rendering**: Escapes post titles, authors, and bodies in the client before rendering.

## Tech Stack

- **Backend**: Node.js, Express, `cookie-parser`, `dotenv`, `bcryptjs`
- **Database**: SQLite (`better-sqlite3` with foreign keys and `ON DELETE CASCADE`)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Dev Tooling**: `nodemon`

## Project Structure

```text
codetech-task1-blog/
├── middleware/
│   └── auth.js
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── screenshots/
│   ├── login.png
│   ├── publish.png
│   ├── edit.png
│   └── delete.png
├── .env.example
├── .gitignore
├── db.js
├── package.json
├── README.md
└── server.js
```

## Setup & Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set a strong `SESSION_SECRET`:
   ```powershell
   Copy-Item .env.example .env
   ```
   ```env
   PORT=3000
   SESSION_SECRET=replace-with-a-random-secret
   ```

3. **Run the server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser. `blog.db` is created automatically on first run and ignored by Git.

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a user and set `ct_session` cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user and set `ct_session` cookie |
| `POST` | `/api/auth/logout` | Public | Clear `ct_session` cookie |
| `GET` | `/api/auth/me` | Public | Return current signed-in user or `null` |
| `GET` | `/api/posts` | Public | List all posts ordered by newest first |
| `POST` | `/api/posts` | Required | Create a new post for the authenticated user |
| `PUT` | `/api/posts/:id` | Owner | Update a post owned by the authenticated user |
| `DELETE` | `/api/posts/:id` | Owner | Delete a post owned by the authenticated user |

## Screenshots

| Login / Auth | Publish Post | Edit Post | Delete Post |
| :---: | :---: | :---: | :---: |
| ![Login](./screenshots/login.png) | ![Publish](./screenshots/publish.png) | ![Edit](./screenshots/edit.png) | ![Delete](./screenshots/delete.png) |

- **Name:** S. Kanika
- - **Name:** S. Kanika
- **Intern ID:** CIS1495
- **Domain:** Full Stack Web Development
- **Domain:** Full Stack Web Development