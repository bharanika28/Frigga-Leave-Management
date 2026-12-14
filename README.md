# FRIGGA – Employee Leave Management System

A MERN stack web application that helps employees submit leave requests and allows administrators to manage, approve, or reject them.

## Features

### Employee
- Apply for leave.
- Select leave type and date range.
- Provide a reason for leave.
- View leave request status.

### Admin
- View leave requests.
- Search and filter requests.
- Approve or reject leave applications.
- Refresh leave records.

## Technologies Used

- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Libraries:** Recharts, Lucide React

## Project Structure

```text
Frigga-Leave-Management/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
└── server/
    ├── models/
    ├── server.js
    └── package.json
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/leaves | Get all leave requests |
| POST | /api/leaves | Create a leave request |
| PATCH | /api/leaves/:id | Update leave status |

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/bharanika28/Frigga-Leave-Management.git
cd Frigga-Leave-Management
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Start backend:

```bash
node server.js
```

### 3. Frontend setup

Open another terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Start frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Testing

The following workflows were manually tested:

- Employee leave application.
- Saving leave requests in MongoDB.
- Retrieving leave records through the API.
- Admin approval workflow.
- Updating leave status in MongoDB.

## Known Limitations

- Employee and admin role switching is intended for demonstration; it is not secure authentication or authorization.
- Leave balance and some dashboard information use demo values.
- Production authentication and role-based access control are not implemented.

## Screenshots

Add application screenshots here.

## AI Development Experience – Code0

Document 3–5 actual development activities performed using the Code0 VS Code extension.

For each activity, explain:
1. Task performed using Code0.
2. How Code0 helped.
3. What was independently verified.
4. Final outcome.

**Note:** Only include tasks that were actually performed using Code0.

## Repository

https://github.com/bharanika28/Frigga-Leave-Management
