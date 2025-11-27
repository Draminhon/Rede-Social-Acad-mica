import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { ImageIcon, Calendar, FileText, Loader2 } from 'lucide-react';
import { Post, User } from '../types';
import { categorizeEvent } from '../lib/api';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';

interface CreatePostDialogProps {
  open: boolean;
  onClose: () => void;
  onCreatePost: (post: Omit<Post, 'id' | 'timestamp'>) => Promise<void>;
  currentUser: User;
}

export function CreatePostDialog({ open, onClose, onCreatePost, currentUser }: CreatePostDialogProps) {
  const [postType, setPostType] = useState<'text' | 'image' | 'event'>('text');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  const handleCategorizeEvent = async () => {
    if (!content.trim()) return;
    
    setIsLoading(true);
    try {
      const result = await categorizeEvent(content);
      setSuggestedTags(result.tags);
      toast.success(`IA sugeriu ${result.tags.length} tags para seu evento`);
    } catch (error) {
      console.error('Error categorizing event:', error);
      toast.error('Erro ao categorizar evento');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.error('Por favor, adicione conteúdo ao post');
      return;
    }

    if (postType === 'event' && (!eventTitle.trim() || !eventDate || !eventTime || !eventLocation.trim())) {
      toast.error('Por favor, preencha todos os campos do evento');
      return;
    }

    setIsLoading(true);

    try {
      // Create post - backend will handle moderation
      const newPost: Omit<Post, 'id' | 'timestamp'> = {
        authorId: currentUser.id,
        author: currentUser,
        type: postType === 'event' ? 'event' : postType === 'image' ? 'image' : 'text',
        content,
        imageUrl: postType === 'image' ? imageUrl : undefined,
        eventDetails: postType === 'event' ? {
          title: eventTitle,
          date: eventDate,
          time: eventTime,
          location: eventLocation,
          attendees: [],
          suggestedTags
        } : undefined,
        likes: [],
        comments: [],
        tags: postType === 'event' ? suggestedTags : undefined,
        moderationStatus: 'approved'
      };

      await onCreatePost(newPost);
      
      // Reset form
      setContent('');
      setImageUrl('');
      setEventTitle('');
      setEventDate('');
      setEventTime('');
      setEventLocation('');
      setSuggestedTags([]);
      onClose();
    } catch (error: any) {
      // Error already handled and shown by onCreatePost
      console.error('Error in submit:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Criar Nova Publicação</DialogTitle>
        </DialogHeader>

        <Tabs value={postType} onValueChange={(v) => setPostType(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="text">
              <FileText className="size-4 mr-2" />
              Texto
            </TabsTrigger>
            <TabsTrigger value="image">
              <ImageIcon className="size-4 mr-2" />
              Imagem
            </TabsTrigger>
            <TabsTrigger value="event">
              <Calendar className="size-4 mr-2" />
              Evento
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="space-y-4">
            <div>
              <Label htmlFor="content">Conteúdo</Label>
              <Textarea
                id="content"
                placeholder="O que você quer compartilhar?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
              />
            </div>
          </TabsContent>

          <TabsContent value="image" className="space-y-4">
            <div>
              <Label htmlFor="image-content">Legenda</Label>
              <Textarea
                id="image-content"
                placeholder="Adicione uma legenda..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="image-url">URL da Imagem</Label>
              <Input
                id="image-url"
                type="url"
                placeholder="https://exemplo.com/imagem.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
          </TabsContent>

          <TabsContent value="event" className="space-y-4">
            <div>
              <Label htmlFor="event-title">Título do Evento</Label>
              <Input
                id="event-title"
                placeholder="Nome do evento"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="event-content">Descrição</Label>
              <Textarea
                id="event-content"
                placeholder="Descreva seu evento..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="event-date">Data</Label>
                <Input
                  id="event-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="event-time">Hora</Label>
                <Input
                  id="event-time"
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="event-location">Local</Label>
              <Input
                id="event-location"
                placeholder="Local do evento"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
              />
            </div>
            <div>
              <Button
                type="button"
                variant="outline"
                onClick={handleCategorizeEvent}
                disabled={isLoading || !content.trim()}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Categorizando com IA...
                  </>
                ) : (
                  '🤖 Sugerir Tags com IA'
                )}
              </Button>
              {suggestedTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {suggestedTags.map(tag => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Verificando com IA...
              </>
            ) : (
              'Publicar'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}