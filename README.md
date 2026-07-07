# 🌙 Sueñarium

**Sueñarium** is a full-stack creative writing platform where users can save and share dreams, story ideas, book chapters, characters, fictional worlds, scripts and other creative concepts.

Users can keep their entries private or publish them to receive comments, threaded replies and ratings from other members of the community.

> A place to turn dreams, ideas and drafts into stories.

---

## ✨ Main Features

### 🔐 Authentication

- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Protected backend routes
- User-specific private content

### ✍️ Creative entries

Users can create, edit and delete different types of content:

- Dreams
- Ideas
- Chapters
- Characters
- Worldbuilding notes
- Scripts

Entries can also be associated with categories such as:

- Books
- Movies
- Videogames
- Series
- Personal content
- Other creative projects

### 🌐 Public and private content

Every entry can be marked as:

- **Private:** visible only to its author
- **Public:** available in the community exploration section

### 💬 Comments and replies

- Comment on public entries
- Reply to other comments
- Delete your own comments
- Entry authors can moderate comments on their publications

### ⭐ Community ratings

- Users can rate public entries from 1 to 5 stars
- Authors cannot rate their own content
- Each user can submit only one rating per entry
- Ratings can be updated
- The platform calculates the average rating and total number of votes

### 🏆 Rankings

Public entries can be ranked by user ratings for different periods:

- Today
- Yesterday
- Current month
- Current year
- All time

### 🔎 Search and filters

The public catalogue and rankings can be filtered by:

- Text search
- Entry type
- Creative category
- Ranking period

---

## 🛠️ Tech Stack

### Frontend

- React
- Tailwind CSS
- Axios
- Local Storage for session persistence

### Backend

- Node.js
- Express
- JSON Web Tokens
- bcrypt
- Prisma ORM
- REST API

### Database

- SQLite for local development
- Designed to be migrated to PostgreSQL for deployment

---

## 🏗️ Project Architecture

```text
Sue-arium/
├── client/                    # React frontend
│   ├── public/
│   ├── src/
│   │   └── App.js
│   ├── .env.example
│   └── package.json
│
├── prisma/
│   ├── migrations/            # Database migrations
│   └── schema.prisma          # Prisma data model
│
├── .env.example               # Backend environment variables
├── .gitignore
├── index.js                   # Express API
├── package.json
└── README.md
```

---

## 🗃️ Data Model

The application uses four main entities:

### User

Represents a registered account. A user can create entries, comments and ratings.

### Entry

Represents a dream, idea, chapter, character, script or worldbuilding note. Each entry belongs to one user and can be public or private.

### Comment

Represents feedback written on an entry. Comments can contain replies through a self-referencing relationship.

### Rating

Represents a score from 1 to 5 given by a user to a public entry.

A unique database constraint prevents the same user from rating the same entry more than once.

---

## 🚀 Local Installation

### Requirements

- Node.js 18 or later
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mgambinm/Sue-arium.git
cd Sue-arium
```

### 2. Configure the backend

Install the backend dependencies:

```bash
npm install
```

Create your local environment file from the example:

#### PowerShell

```powershell
Copy-Item .env.example .env
```

#### macOS or Linux

```bash
cp .env.example .env
```

Edit `.env` and configure a secure JWT secret:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace_with_a_long_random_secret"
PORT=4000
```

### 3. Create the database

Run the Prisma migrations:

```bash
npx prisma migrate dev
```

Generate the Prisma client:

```bash
npx prisma generate
```

### 4. Start the backend

Development mode:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:4000
```

### 5. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create the frontend environment file:

#### PowerShell

```powershell
Copy-Item .env.example .env
```

#### macOS or Linux

```bash
cp .env.example .env
```

### 6. Start the frontend

```bash
npm start
```

The application will normally be available at:

```text
http://localhost:3000
```

---

## 🔌 Main API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create a user account |
| POST | `/login` | Authenticate and obtain a JWT |

### Entries

| Method | Endpoint | Description |
|---|---|---|
| GET | `/entries` | Get the authenticated user's entries |
| GET | `/entries/public` | Explore public entries |
| GET | `/entries/top` | Get ranked public entries |
| GET | `/entries/:id` | Get a single accessible entry |
| POST | `/entries` | Create an entry |
| PUT | `/entries/:id` | Update an owned entry |
| DELETE | `/entries/:id` | Delete an owned entry |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/entries/:id/comments` | Get entry comments and replies |
| POST | `/entries/:id/comments` | Add a comment or reply |
| POST | `/comments/:id/replies` | Reply to a comment |
| DELETE | `/comments/:id` | Delete an allowed comment |

### Ratings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/entries/:id/ratings` | Create or update a rating |
| GET | `/entries/:id/ratings` | Get rating statistics |
| GET | `/entries/:id/ratings/me` | Get the authenticated user's rating |

---

## 📸 Screenshots

### Login and registration

![Sueñarium login](docs/images/login.png)

### Creative workspace

![Sueñarium creative workspace](docs/images/workspace.png)

### Public exploration and filters

![Sueñarium public entries](docs/images/explore.png)

### Comments and replies

![Sueñarium comments](docs/images/comments.png)

### Rating rankings

![Sueñarium rankings](docs/images/ranking.png)

---

## 🧭 Planned Improvements

- Deploy the frontend and backend
- Migrate the production database to PostgreSQL
- Add public user profiles
- Replace email display names with usernames
- Add pagination for public entries and comments
- Add automated backend tests
- Improve accessibility and form validation
- Add password recovery
- Add content reporting and moderation tools

---

## 👨‍💻 Author

Developed by **Miguel Gambín Martínez**.

- GitHub: [mgambinm](https://github.com/mgambinm)
- Email: miguelgambinm@gmail.com
