# Skill Exchange API

A Node.js backend for people who want to teach one skill and learn another. A user can register, sign in and save two lists, such as **Git** to offer and **Docker** to learn.

The current implementation covers accounts and skill profiles. The frontend and AI matching are outside this version.

> **Local demo only.** Use disposable test data and keep the server off public networks. Registration and skill updates currently return the user document including the password hash. The skill update route accepts a user ID without checking the caller's token or ownership. Address both issues before using real accounts.

## Run locally

Use Node.js 20.19 or newer, npm and a running local MongoDB instance. From the repository root, run the following in PowerShell.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value after `JWT_SECRET=` in the local `.env` file. Keep it private. The example database address uses MongoDB on the same computer. Start the API with `node server.js` and wait for **MongoDB Connected**.

Open [localhost on port 5000](http://localhost:5000/) to see **Skill Exchange API Running**. This checks the HTTP server only.

## Try the API

Send JSON with the header `Content-Type: application/json`. Use the same test account for the first two requests.

| Method | Path | Input |
| --- | --- | --- |
| POST | `/api/auth/register` | `name`, `email`, `password` |
| POST | `/api/auth/login` | `email`, `password` |
| POST | `/api/skills/add-skills/:id` | `skillsOffered`, `skillsWanted` |

Replace `:id` with the `_id` from registration. This example updates both skill lists.

```json
{
  "skillsOffered": ["Git", "Python"],
  "skillsWanted": ["Docker", "Linux"]
}
```

## Code guide

- [Server](backend/server.js) mounts the Express routes and loads configuration.
- [Authentication](backend/Authenticationroutes.js) uses bcrypt for passwords and issues a JWT at login.
- [Skills](backend/Skillroutes.js) updates the selected profile.
- [Database connection](backend/Database.js) and [user model](backend/model.js) use Mongoose.
