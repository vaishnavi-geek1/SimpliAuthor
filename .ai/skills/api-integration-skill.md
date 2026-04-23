# API Integration Skill

## Overview
This skill provides AI prompts for creating API service layers that integrate with the backend, following the frontend API integration rules.

## Prompt Template

```
You are an expert in API integration. Generate an API service module for the frontend based on the following requirements:

**API Requirements:**
[Describe the API endpoints, data models, and integration needs]

**Technical Context:**
- Custom ApiClient class for HTTP requests
- Automatic JWT token injection
- TypeScript for type safety
- Error handling with user-friendly messages
- Follow frontend-rules.md API guidelines

**Backend Endpoints:**
[List the API endpoints with methods, paths, request/response schemas]

**Data Models:**
[Define TypeScript interfaces for request/response data]

**Integration Points:**
[Describe how this service integrates with components and global state]

Generate the complete service code with:
1. TypeScript interfaces for all data models
2. Service class with static methods
3. Proper error handling and logging
4. Loading state management
5. Integration with ApiClient
6. Optimistic updates where appropriate

**Example Output Format:**
```typescript
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
  role: string;
}

export interface UpdateUserData extends Partial<CreateUserData> {
  id: string;
}

export class UserService {
  static async getUsers(filters?: UserFilters): Promise<User[]> {
    try {
      const response = await apiClient.get('/api/users', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch users:', error);
      throw new Error('Unable to load users. Please try again.');
    }
  }

  static async getUserById(id: string): Promise<User> {
    try {
      const response = await apiClient.get(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user:', error);
      throw new Error('User not found.');
    }
  }

  static async createUser(data: CreateUserData): Promise<User> {
    try {
      const response = await apiClient.post('/api/users', data);
      return response.data;
    } catch (error) {
      console.error('Failed to create user:', error);
      throw new Error('Failed to create user. Please check your input.');
    }
  }

  static async updateUser(data: UpdateUserData): Promise<User> {
    try {
      const response = await apiClient.put(`/api/users/${data.id}`, data);
      return response.data;
    } catch (error) {
      console.error('Failed to update user:', error);
      throw new Error('Failed to update user. Please try again.');
    }
  }

  static async deleteUser(id: string): Promise<void> {
    try {
      await apiClient.delete(`/api/users/${id}`);
    } catch (error) {
      console.error('Failed to delete user:', error);
      throw new Error('Failed to delete user. Please try again.');
    }
  }
}

// React hook for user operations
export function useUsers() {
  const { toast } = useToast();

  const createUser = async (data: CreateUserData) => {
    try {
      const user = await UserService.createUser(data);
      toast({
        title: 'Success',
        description: 'User created successfully',
      });
      return user;
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create user',
        variant: 'destructive',
      });
      throw error;
    }
  };

  return { createUser };
}
```

**Validation Checklist:**
- [ ] TypeScript interfaces match backend schemas
- [ ] Proper error handling with user-friendly messages
- [ ] Integration with ApiClient and auth headers
- [ ] Loading states and optimistic updates
- [ ] Consistent with service layer pattern
- [ ] Proper logging for debugging
```

## Usage Instructions

1. Define all API endpoints and their schemas
2. Specify error handling requirements
3. Include any special authentication or permissions
4. Mention caching or optimistic update needs
5. Review generated service against API client patterns
6. Test integration with components

## Common Patterns

### CRUD Service
```
**API Requirements:**
Create a complete CRUD service for managing projects.

**Endpoints:**
- GET /api/projects - List projects with filters
- GET /api/projects/:id - Get project details
- POST /api/projects - Create new project
- PUT /api/projects/:id - Update project
- DELETE /api/projects/:id - Delete project

**Data Models:**
- Project: id, name, description, status, createdAt, updatedAt
- ProjectFilters: status, assignedUser, dateRange
```

### File Upload Service
```
**API Requirements:**
Create a service for handling file uploads with progress tracking.

**Endpoints:**
- POST /api/upload - Upload file
- GET /api/files - List user files
- DELETE /api/files/:id - Delete file

**Features:**
- Progress callbacks
- File type validation
- Size limits
- Error recovery
```

### Real-time Service
```
**API Requirements:**
Create a service for real-time notifications using WebSocket or Server-Sent Events.

**Endpoints:**
- WebSocket /api/notifications
- GET /api/notifications - Get notification history

**Features:**
- Connection management
- Reconnection logic
- Message parsing
- Notification preferences
```

## Best Practices

- Use descriptive method names that match REST conventions
- Implement proper TypeScript types for all data
- Handle network errors gracefully with retry logic
- Provide user-friendly error messages
- Use optimistic updates for better UX
- Implement proper loading states
- Log errors for debugging but avoid sensitive data
- Cache frequently accessed data appropriately
- Use React Query or SWR for advanced caching needs
- Implement proper cleanup for subscriptions