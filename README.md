# Express TypeScript Task Management API

A TypeScript Express.js server that provides a RESTful API for task management with authentication, filtering, sorting, and pagination.

## Features

- **Task Management**: Full CRUD operations for tasks
- **Authentication**: Mock JWT-based authentication
- **Filtering & Sorting**: Search tasks by title/description and filter by status
- **Pagination**: Efficient data pagination
- **TypeScript**: Fully typed with proper interfaces
- **CORS Support**: Cross-origin resource sharing enabled

## API Endpoints

### Authentication
- `POST /api/login` - Login with email/password (returns mock token)

### Tasks
- `GET /api/tasks` - Get all tasks (with filtering, sorting, pagination)
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

## Installation

```bash
npm install
```

## Usage

```bash
# Start the development server
npm run dev

# Or build and run
npm start
```

The server will run on `http://localhost:3001`

## API Usage Examples

### Login
```bash
curl -X POST http://localhost:3001/api/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password"}'
```

### Get Tasks
```bash
curl -H "Authorization: Bearer mock-token-123" \
  http://localhost:3001/api/tasks
```

### Create Task
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mock-token-123" \
  -d '{"title": "New Task", "description": "Task description", "priority": "high"}'
```

## Query Parameters

- `search` - Search in title and description
- `status` - Filter by status (comma-separated: todo,in_progress,done)
- `sortBy` - Sort field (default: createdAt)
- `sortDir` - Sort direction (asc/desc, default: desc)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

## Task Schema

```typescript
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}
```
