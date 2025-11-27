import { projectId, publicAnonKey } from '../utils/supabase/info';
import { User, Post, Group } from '../types';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-5a4a22cc`;

// Helper to get auth token from session
export async function getAuthToken(): Promise<string | null> {
  const token = localStorage.getItem('supabase_access_token');
  return token;
}

// Helper for API requests
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = await getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  console.log(`API Request to ${endpoint}:`, { 
    method: options.method || 'GET',
    hasToken: !!token,
    body: options.body 
  });

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  console.log(`API Response from ${endpoint}:`, { 
    status: response.status, 
    ok: response.ok 
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    console.error(`API Error from ${endpoint}:`, error);
    throw new Error(error.error || `Request failed with status ${response.status}`);
  }

  return response.json();
}

// ==================== AUTH API ====================

export async function signUp(email: string, password: string, name: string, course: string, bio?: string) {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name, course, bio }),
  });
}

export async function getCurrentUser(): Promise<{ user: User }> {
  return apiRequest('/auth/me');
}

export async function updateProfile(updates: Partial<User>): Promise<{ user: User }> {
  return apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

// ==================== POST API ====================

export async function createPost(postData: {
  type: 'text' | 'image' | 'event' | 'news';
  content: string;
  imageUrl?: string;
  eventDetails?: any;
}): Promise<{ post: Post; moderation: any }> {
  return apiRequest('/posts', {
    method: 'POST',
    body: JSON.stringify(postData),
  });
}

export async function getPosts(): Promise<{ posts: Post[] }> {
  return apiRequest('/posts');
}

export async function getPost(postId: string): Promise<{ post: Post }> {
  return apiRequest(`/posts/${postId}`);
}

export async function deletePost(postId: string): Promise<{ message: string }> {
  return apiRequest(`/posts/${postId}`, {
    method: 'DELETE',
  });
}

export async function likePost(postId: string): Promise<{ post: Post; liked: boolean }> {
  return apiRequest(`/posts/${postId}/like`, {
    method: 'POST',
  });
}

export async function addComment(postId: string, content: string): Promise<{ comment: any; post: Post; moderation: any }> {
  return apiRequest(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export async function rsvpEvent(postId: string): Promise<{ post: Post; attending: boolean }> {
  return apiRequest(`/posts/${postId}/rsvp`, {
    method: 'POST',
  });
}

// ==================== GROUP API ====================

export async function createGroup(groupData: {
  name: string;
  description: string;
  category: string;
  image?: string;
}): Promise<{ group: Group }> {
  return apiRequest('/groups', {
    method: 'POST',
    body: JSON.stringify(groupData),
  });
}

export async function getGroups(): Promise<{ groups: Group[] }> {
  return apiRequest('/groups');
}

export async function joinGroup(groupId: string): Promise<{ group: Group; joined: boolean }> {
  return apiRequest(`/groups/${groupId}/join`, {
    method: 'POST',
  });
}

// ==================== USER API ====================

export async function getUserProfile(userId: string): Promise<{ user: User }> {
  return apiRequest(`/users/${userId}`);
}

export async function getUserPosts(userId: string): Promise<{ posts: Post[] }> {
  return apiRequest(`/users/${userId}/posts`);
}

// ==================== MODERATION API ====================

export async function moderateContent(content: string): Promise<{
  category: string;
  feedback?: string;
  confidence: number;
}> {
  return apiRequest('/moderate', {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export async function categorizeEvent(description: string): Promise<{
  tags: string[];
  confidence: number;
}> {
  return apiRequest('/categorize', {
    method: 'POST',
    body: JSON.stringify({ description }),
  });
}