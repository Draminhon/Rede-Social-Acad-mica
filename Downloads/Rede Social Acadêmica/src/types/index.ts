export interface User {
  id: string;
  name: string;
  email: string;
  course: string;
  photo: string;
  bio: string;
  role: 'student' | 'staff' | 'official';
}

export interface Post {
  id: string;
  authorId: string;
  author: User;
  type: 'text' | 'image' | 'event' | 'news';
  content: string;
  imageUrl?: string;
  eventDetails?: EventDetails;
  likes: string[];
  comments: Comment[];
  timestamp: number;
  tags?: string[];
  moderationStatus?: 'pending' | 'approved' | 'rejected';
}

export interface EventDetails {
  title: string;
  date: string;
  time: string;
  location: string;
  attendees: string[];
  suggestedTags?: string[];
}

export interface Comment {
  id: string;
  authorId: string;
  author: User;
  content: string;
  timestamp: number;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  image: string;
  members: string[];
  createdBy: string;
  category: string;
}
