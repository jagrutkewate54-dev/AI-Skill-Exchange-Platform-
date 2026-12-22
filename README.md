# Skill Exchange

Find people to learn from by sharing what you can teach. Skill Exchange combines a responsive HTML, CSS and JavaScript dashboard with a Node.js, Express and MongoDB backend.

## Try it in a minute

Download the repository as a ZIP, extract the entire folder and open **frontend/index.html** in a modern browser. Choose **Explore the demo**. The sample profiles work offline and reset when you exit. Remove Figma from the learning list and save to see which match remains.

## Run with real accounts

Use Node.js 20.19 or newer and start a local MongoDB instance. In PowerShell, from the project root, run these once to install packages and prepare your local configuration.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value after `JWT_SECRET=` in `backend/.env`. Keep that file private. The example MongoDB address uses a local database named skill_exchange. From the backend folder run the following.

```powershell
node server.js
```

Open [Skill Exchange on your computer](http://127.0.0.1:5000/). The server listens on loopback and serves the frontend and API together. Stop it with Ctrl+C.

## See a mutual match

1. Create an account with a display name, email and password of at least eight characters.
2. Add **Python** under **I can teach** and **Docker** under **I want to learn**. Enable profile sharing and save.
3. Open another browser window in private mode. Register a second account with a different email, offer Docker, request Python and enable sharing. Save.
4. Refresh matches on the first dashboard. Each account should see the other. Disable sharing and save to leave matching.

Each list accepts up to 12 unique skills. Matching compares trimmed names without case sensitivity and requires an overlap in both directions. The dashboard lists up to 30 matches ranked by total overlap, with alphabetical ties. The matching rule runs locally for sample data and on the server for accounts. It uses exact skill names, so JS and JavaScript are different.

## Accounts and privacy

Password hashes stay on the server. Only an authenticated owner can update their skills. Sharing starts off. Other matching users see a display name and overlapping skills. Signing out clears the token in the page. Reloading requires a fresh sign-in, and tokens expire after two hours. This is a local learning project. Public deployment would need additional controls such as HTTPS and rate limiting.

## API

Use JSON request bodies. Both account endpoints return a token and a user object. For the remaining endpoints include `Authorization: Bearer <token>`.

| Request | Purpose |
| --- | --- |
| POST /api/auth/register | Create an account with name, email and password |
| POST /api/auth/login | Sign in with email and password |
| GET /api/auth/me | Read your profile |
| POST /api/skills/add-skills/:id | Save skillsOffered and skillsWanted arrays and an optional discoverable boolean for your own user._id |
| GET /api/skills/matches | Get mutual matches with learn and teach lists |

## Tests

Run `node --test` inside backend after installing dependencies. The test uses real HTTP, bcrypt and JWT with in-memory substitutes for MongoDB calls. It checks sign-in, invalid credentials, ownership, input validation, matching and opting out. Use the two-account walkthrough above to check the database connection and browser locally.
