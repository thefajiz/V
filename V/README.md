# Mental Health Web App

A modern web application for mental health support, featuring a React frontend and FastAPI backend.

## 🚀 Features

- **User Authentication**
  - Secure login/signup with JWT tokens
  - Session management with automatic token refresh
  - Admin authentication with separate token handling

- **Wellness Assessment**
  - Initial assessment during login/signup
  - Mood tracking and wellness goal setting
  - Personalized exercise recommendations

- **Chat Interface**
  - Real-time chat with AI assistant (Fatoom)
  - Chat history and session management
  - Styled chat bubbles and typing indicators

- **Admin Dashboard**
  - System instructions management
  - Critical message monitoring
  - Usage statistics and analytics

- **User Profile**
  - Profile management
  - Assessment history
  - Personalized recommendations

## 🛠 Tech Stack

### Frontend
- React 18
- Vite
- Zustand (State Management)
- Axios (API Client)
- TailwindCSS
- Heroicons
- React Hot Toast

### Backend
- FastAPI
- JWT Authentication
- SQLAlchemy
- PostgreSQL

## 📦 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd mental-health-app
```

2. **Install dependencies**
```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
pip install -r requirements.txt
```

3. **Environment Setup**
```bash
# Frontend (.env)
VITE_API_BASE_URL=http://localhost:8000
VITE_API_URL=http://localhost:8000

# Backend (.env)
DATABASE_URL=postgresql://user:password@localhost:5432/mental_health
SECRET_KEY=your-secret-key
```

4. **Start the development servers**
```bash
# Frontend
cd frontend
npm run dev

# Backend
cd backend
uvicorn main:app --reload
```

## 🔐 Authentication Flow

### User Authentication
1. Login with email/password
2. Receive JWT token
3. Complete wellness assessment
4. Redirect to chat interface

### Admin Authentication
1. Login with admin password
2. Receive admin-specific JWT token
3. Access admin dashboard

## 🔄 API Integration

### Endpoints
- `/auth/login` - User login
- `/auth/register` - User registration
- `/api/admin/login` - Admin login
- `/wellness/assessment/login` - Wellness assessment
- `/chat` - Chat interface
- `/users/me` - User profile
- `/history/sessions` - Chat history

### Request/Response Format
```json
// Assessment Request
{
  "feeling": "very_good",
  "wellness_goal": "reduce_stress"
}

// Assessment Response
{
  "exercises": [...],
  "message": "Welcome message"
}
```

## 🎨 UI Components

### Core Components
- `InputField` - Form input with validation
- `Button` - Styled button with variants
- `Card` - Content container
- `ChatBubble` - Message display
- `ChatHistorySidebar` - Chat session list

### Animation Components
- `AnimatedText` - Text animations
- `HoverEffect` - Hover interactions
- `MicroInteraction` - Micro-interactions
- `LoadingSpinner` - Loading indicators
- `Fatoom3DAssistant` - 3D assistant widget

## 🔒 Security

- JWT token storage in localStorage
- Token refresh mechanism
- Protected routes
- CORS configuration
- Input validation
- Error handling

## 📱 Responsive Design

- Mobile-first approach
- Responsive layouts
- Adaptive components
- Touch-friendly interactions

## 🧪 Testing

```bash
# Frontend tests
npm run test

# Backend tests
pytest
```

## 📚 Documentation

- API documentation available at `/docs` when running the backend
- Component documentation in code comments
- TypeScript interfaces for type safety

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- FastAPI team
- React team
- All contributors and maintainers 