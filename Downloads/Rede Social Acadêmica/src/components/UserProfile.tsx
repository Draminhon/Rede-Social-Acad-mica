import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { User, Post } from '../types';
import { Mail, GraduationCap, ArrowLeft } from 'lucide-react';

interface UserProfileProps {
  user: User;
  posts?: Post[];
  isCurrentUser?: boolean;
  onBack?: () => void;
}

export function UserProfile({ user, posts = [], isCurrentUser = false, onBack }: UserProfileProps) {
  const getRoleBadge = () => {
    switch (user.role) {
      case 'official':
        return <Badge className="bg-blue-500">Oficial</Badge>;
      case 'staff':
        return <Badge className="bg-purple-500">Professor/Staff</Badge>;
      default:
        return <Badge variant="secondary">Aluno</Badge>;
    }
  };

  const userPosts = posts.filter(post => post.authorId === user.id);

  return (
    <div className="space-y-4">
      {!isCurrentUser && onBack && (
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-5 mr-2" />
          Voltar
        </Button>
      )}
      
      <Card className="p-6 space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <Avatar className="size-32">
            <AvatarImage src={user.photo} alt={user.name} />
            <AvatarFallback className="text-3xl">{user.name.charAt(0)}</AvatarFallback>
          </Avatar>

          <div>
            <h2>{user.name}</h2>
            <p className="text-gray-600 mt-1">{user.bio}</p>
          </div>

          {getRoleBadge()}
        </div>

        <div className="space-y-3 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-3 text-gray-700">
            <GraduationCap className="size-5 text-indigo-600" />
            <span>{user.course}</span>
          </div>
          <div className="flex items-center gap-3 text-gray-700">
            <Mail className="size-5 text-indigo-600" />
            <span className="text-sm">{user.email}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <p className="text-gray-600">
            <span className="text-indigo-600">{userPosts.length}</span> {userPosts.length === 1 ? 'publicação' : 'publicações'}
          </p>
        </div>
      </Card>
    </div>
  );
}