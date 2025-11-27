import { Heart, MessageCircle, Calendar as CalendarIcon, MapPin, Clock, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Post, User } from '../types';
import { Textarea } from './ui/textarea';
import { useState } from 'react';

interface PostCardProps {
  post: Post;
  currentUser: User;
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  onRSVP: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onViewProfile?: (userId: string) => void;
}

export function PostCard({ post, currentUser, onLike, onComment, onRSVP, onDelete, onViewProfile }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const hasLiked = post.likes.includes(currentUser.id);
  const hasRSVP = post.eventDetails?.attendees.includes(currentUser.id);
  const isAuthor = post.authorId === currentUser.id;

  const formatTimestamp = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d atrás`;
    if (hours > 0) return `${hours}h atrás`;
    return 'Agora';
  };

  const handleComment = () => {
    if (commentText.trim()) {
      onComment(post.id, commentText);
      setCommentText('');
    }
  };

  return (
    <Card className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Avatar 
          className="cursor-pointer"
          onClick={() => onViewProfile?.(post.author.id)}
        >
          <AvatarImage src={post.author.photo} alt={post.author.name} />
          <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p 
              className="cursor-pointer hover:underline"
              onClick={() => onViewProfile?.(post.author.id)}
            >
              {post.author.name}
            </p>
            {post.author.role === 'official' && (
              <Badge variant="secondary" className="text-xs">Oficial</Badge>
            )}
            {post.type === 'news' && (
              <Badge className="text-xs bg-blue-500">Notícia</Badge>
            )}
          </div>
          <p className="text-sm text-gray-500">{post.author.course}</p>
          <p className="text-xs text-gray-400">{formatTimestamp(post.timestamp)}</p>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3">
        <p className="whitespace-pre-wrap">{post.content}</p>

        {/* Image */}
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt="Post"
            className="w-full rounded-lg object-cover max-h-96"
          />
        )}

        {/* Event Details */}
        {post.eventDetails && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg space-y-3 border border-indigo-100">
            <h3 className="text-indigo-900">{post.eventDetails.title}</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <CalendarIcon className="size-4 text-indigo-600" />
                <span>{new Date(post.eventDetails.date).toLocaleDateString('pt-BR')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-indigo-600" />
                <span>{post.eventDetails.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-indigo-600" />
                <span>{post.eventDetails.location}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button
                variant={hasRSVP ? "default" : "outline"}
                size="sm"
                onClick={() => onRSVP(post.id)}
                className={hasRSVP ? "bg-indigo-600" : ""}
              >
                {hasRSVP ? '✓ Presença Confirmada' : 'Confirmar Presença'}
              </Button>
              <span className="text-sm text-gray-600">
                {post.eventDetails.attendees.length} {post.eventDetails.attendees.length === 1 ? 'pessoa' : 'pessoas'}
              </span>
            </div>
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map(tag => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-2 border-t border-gray-200">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onLike(post.id)}
          className={hasLiked ? "text-red-500" : ""}
        >
          <Heart className={`size-5 mr-2 ${hasLiked ? 'fill-current' : ''}`} />
          {post.likes.length}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle className="size-5 mr-2" />
          {post.comments.length}
        </Button>
        {isAuthor && onDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(post.id)}
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            <Trash2 className="size-5 mr-2" />
            Apagar
          </Button>
        )}
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="space-y-4 pt-4 border-t border-gray-200">
          {post.comments.map(comment => (
            <div key={comment.id} className="flex gap-3">
              <Avatar className="size-8">
                <AvatarImage src={comment.author.photo} alt={comment.author.name} />
                <AvatarFallback>{comment.author.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 bg-gray-50 rounded-lg p-3">
                <p className="text-sm">{comment.author.name}</p>
                <p className="text-sm text-gray-700">{comment.content}</p>
              </div>
            </div>
          ))}

          <div className="flex gap-3">
            <Avatar className="size-8">
              <AvatarImage src={currentUser.photo} alt={currentUser.name} />
              <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder="Escreva um comentário..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={2}
              />
              <Button size="sm" onClick={handleComment}>
                Comentar
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}