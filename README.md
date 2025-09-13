# Post Comment Service

A full-stack social media application built with React, Node.js, Express, and Prisma. Users can create posts, view a feed of posts, and add comments to posts with a modern, responsive UI.

## 🚀 Features

- **User Authentication**: Sign up and login with email/password
- **Post Management**: Create, view, and delete posts
- **Comment System**: Add comments to posts with pagination
- **Responsive Design**: Modern UI with dark/light mode toggle
- **Real-time Updates**: Dynamic content loading and updates
- **Database Integration**: SQLite database with Prisma ORM

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **Prisma** ORM with SQLite database
- **Zod** for request validation
- **CORS**, **Helmet**, **Morgan** for security and logging

### Frontend
- **React 19** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Hook Form** with Zod validation

## 📁 Project Structure

```
post-comment-service/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── App.tsx          # Main application component
│   │   ├── auth.tsx         # Authentication context
│   │   ├── main.tsx         # Application entry point
│   │   └── index.css        # Global styles
│   ├── package.json
│   └── vite.config.ts
├── src/                     # Backend source code
│   ├── index.ts            # Express server setup
│   └── generated/          # Prisma generated client
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Database migrations
├── dist/                   # Compiled backend code
└── package.json           # Backend dependencies
```

## 🗄️ Database Schema

The application uses three main models:

- **Post**: Contains title, content, author information, and timestamps
- **Comment**: Linked to posts with content and author information
- **User**: User accounts with username and profile information

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd post-comment-service
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development servers**

   **Backend (Terminal 1):**
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:3000`

   **Frontend (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`

## 📚 API Endpoints

### Posts
- `GET /api/posts` - Get paginated list of posts
- `POST /api/posts` - Create a new post
- `GET /api/posts/:id` - Get a specific post
- `DELETE /api/posts/:id` - Delete a post

### Comments
- `GET /api/posts/:id/comments` - Get paginated comments for a post
- `POST /api/posts/:id/comments` - Add a comment to a post

### Health
- `GET /api/health` - Health check endpoint

## 🎨 Frontend Features

### Pages
- **Login/Signup**: User authentication with form validation
- **Feed**: Paginated list of all posts with infinite scroll
- **Create Post**: Form to create new posts
- **Post Detail**: Individual post view with comments section

### Components
- **Layout**: Responsive header with navigation and theme toggle
- **FeedCard**: Post display component with author info and actions
- **Avatar**: User avatar with initials fallback
- **ThemeToggle**: Dark/light mode switcher

## 🔧 Development

### Backend Development
```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Frontend Development
```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Database Management
```bash
# Generate Prisma client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio (database GUI)
npx prisma studio

# Reset database
npx prisma db push --force-reset
```

## 🎯 Key Features Implementation

### Pagination
Both posts and comments use cursor-based pagination for efficient loading of large datasets.

### Authentication
Simple email/password authentication with form validation using Zod schemas.

### Responsive Design
Mobile-first design with Tailwind CSS, featuring:
- Dark/light mode toggle
- Responsive navigation
- Mobile-optimized forms
- Backdrop blur effects

### Error Handling
Comprehensive error handling on both frontend and backend with user-friendly error messages.

## 🚀 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set environment variables
3. Deploy the `dist/` folder to your hosting service

### Frontend Deployment
1. Build the frontend: `cd frontend && npm run build`
2. Deploy the `dist/` folder to your hosting service

## 📝 Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🔗 Links

- [Prisma Documentation](https://www.prisma.io/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Documentation](https://vitejs.dev)
