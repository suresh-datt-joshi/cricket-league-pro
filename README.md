# Cricket League Pro

A comprehensive web application for managing cricket leagues, teams, players, and live match scoring. Built with React and Node.js, this platform provides real-time match updates, team management, player statistics, and leaderboard tracking.


## 📸 Screenshots

A quick look at the UI and features of the application.

---

### 🖼️ Preview Gallery (Top 2 Screenshots)

<div align="center">

<img width="450" alt="Screenshot Preview 2" src="https://github.com/user-attachments/assets/71a8a44d-0681-4beb-8ad1-219dcf100c3e" />

<img width="430" alt="Screenshot Preview 1" src="https://github.com/user-attachments/assets/ff81ebe6-7c43-41cb-9521-67985cb7814e" />


</div>

---

<details>
<summary><strong>📂 View More Screenshots</strong></summary>
<br/>

### 🧑‍🤝‍🧑 Teams Page  
<img width="1887" height="870" alt="Teams Page" src="https://github.com/user-attachments/assets/33f8a49b-e98f-466f-9901-8fffa0fcfa17" />

---

### ⚽ Live Matches  
<img width="1551" height="706" alt="Live Matches" src="https://github.com/user-attachments/assets/f59d38b5-4c20-48f9-b5ee-00ed98c62b96" />

---

### 📝 Live Scoring  
<img width="1732" height="806" alt="Live Scoring" src="https://github.com/user-attachments/assets/84ff5583-cdb1-4725-96a9-56a9056caa21" />

---

### 🏆 Leaderboard  
<img width="1888" height="871" alt="Leaderboard" src="https://github.com/user-attachments/assets/a3617902-b3ce-4688-8b52-7e6c102cf1b8" />

---

### 🎥 Match Highlights  
<img width="1574" height="601" alt="Match Highlights" src="https://github.com/user-attachments/assets/2d971ad9-9940-4387-bcd1-d7d507c59285" />

---

### 📄 Team Details  
<img width="1733" height="771" alt="Team Details" src="https://github.com/user-attachments/assets/522b4f30-b055-4d0a-a3c8-828a84cc5ed9" />

</details>


## 🏏 Features

### Team Management
- Create and manage multiple teams
- Add/remove players from teams
- Assign captain and vice-captain roles
- View detailed team information and player rosters

### Player Management
- Register players with roles (Batsman, Bowler, All-Rounder, Wicket-Keeper)
- Track player statistics (runs, wickets, catches)
- Manage bowling styles and player attributes
- View individual player performance metrics

### Match Management
- Schedule upcoming matches
- Live match scoring with real-time updates
- Track match status (upcoming, live, completed, suspended)
- Manage toss decisions and match details
- Record detailed batting and bowling performances
- Track fall of wickets with dismissal types
- Match awards (Man of the Match, Best Batsman, Best Bowler, Super Striker, Electric Fielder)

### Statistics & Analytics
- Real-time leaderboard
- Team and player statistics
- Match highlights and summaries
- Performance tracking across matches

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI library
- **React Router DOM 7** - Client-side routing
- **Vite** - Build tool and development server
- **Axios** - HTTP client for API requests
- **date-fns** - Date formatting and manipulation

### Backend
- **Node.js** - Runtime environment
- **Express 5** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management




## 📁 Project Structure

```
cricket-league-pro/
├── client/                 # Frontend React application
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── layouts/       # Layout components
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                # Backend Node.js application
│   ├── config/           # Configuration files
│   │   └── db.js         # Database connection
│   ├── controllers/      # Request handlers
│   │   ├── matchController.js
│   │   ├── playerController.js
│   │   ├── statsController.js
│   │   └── teamController.js
│   ├── models/           # Mongoose schemas
│   │   ├── Match.js
│   │   ├── Player.js
│   │   └── Team.js
│   ├── routes/           # API routes
│   │   └── api/
│   │       ├── matches.js
│   │       ├── players.js
│   │       ├── stats.js
│   │       └── teams.js
│   ├── server.js         # Server entry point
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cricket-league-pro
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

### Configuration

1. **Create environment file for server**
   
   Create a `.env` file in the `server/` directory:
   ```env
   MONGO_URI=your_mongodb_connection_string
   PORT=5001
   CLIENT_URL=http://localhost:5173
   ```

2. **Update API base URL in client** (if needed)
   
   The client should be configured to point to your backend API URL. Update the API base URL in your client-side API service files if necessary.

### Running the Application

1. **Start the MongoDB server**
   
   Make sure MongoDB is running locally or use MongoDB Atlas connection string.

2. **Start the backend server**
   ```bash
   cd server
   node server.js
   ```
   
   The server will start on `http://localhost:5001` (or the port specified in your `.env` file).

3. **Start the frontend development server**
   ```bash
   cd client
   npm run dev
   ```
   
   The client will start on `http://localhost:5173` (default Vite port).

4. **Access the application**
   
   Open your browser and navigate to `http://localhost:5173`

## 📡 API Endpoints

### Teams
- `POST /api/teams` - Create a new team
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id` - Get team by ID
- `DELETE /api/teams/:teamId` - Delete a team
- `POST /api/teams/:teamId/players` - Add player to team
- `DELETE /api/teams/:teamId/players/:playerId` - Remove player from team
- `PUT /api/teams/:teamId/roles` - Set captain and vice-captain

### Players
- `POST /api/players` - Create a new player
- `GET /api/players` - Get all players
- `GET /api/players/:id` - Get player by ID
- `PUT /api/players/:id` - Update player
- `DELETE /api/players/:id` - Delete player

### Matches
- `POST /api/matches` - Schedule a new match
- `GET /api/matches` - Get matches (filtered by status)
- `GET /api/matches/:id` - Get match by ID
- `PUT /api/matches/:id/start` - Start a match
- `PUT /api/matches/:id/toss` - Update toss decision
- `PUT /api/matches/:id/score` - Update match score
- `PUT /api/matches/:id/suspend` - Suspend a match
- `DELETE /api/matches/:id` - Delete a match

### Statistics
- `GET /api/stats` - Get various statistics
- `GET /api/stats/leaderboard` - Get leaderboard data

## 🎯 Key Features Explained

### Live Scoring
- Real-time score updates during matches
- Track batting performances (runs, balls, fours, sixes)
- Record bowling statistics (overs, wickets, runs conceded)
- Monitor fall of wickets with detailed dismissal information

### Match Awards
- Man of the Match
- Best Batsman
- Best Bowler
- Super Striker (highest strike rate)
- Electric Fielder (most catches/fielding contributions)

### Player Roles
- **Batsman** - Specialized batting role
- **Bowler** - Specialized bowling role
- **All-Rounder** - Both batting and bowling capabilities
- **Wicket-Keeper** - Specialized wicket-keeping role

### Match Status
- **Upcoming** - Scheduled but not started
- **Live** - Currently in progress
- **Completed** - Match finished
- **Suspended** - Temporarily paused

## 🏗️ Build for Production

### Frontend
```bash
cd client
npm run build
```
The production build will be in the `client/dist/` directory.

### Backend
The backend server can be run directly with Node.js or deployed using process managers like PM2.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.



**Note**: Make sure to keep your MongoDB connection string secure and never commit sensitive information to version control.

