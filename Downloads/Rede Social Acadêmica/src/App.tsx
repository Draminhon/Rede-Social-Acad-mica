import { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { PostCard } from './components/PostCard';
import { GroupCard } from './components/GroupCard';
import { UserProfile } from './components/UserProfile';
import { CreatePostDialog } from './components/CreatePostDialog';
import { CreateGroupDialog } from './components/CreateGroupDialog';
import { Button } from './components/ui/button';
import { Plus, Calendar as CalendarIcon, Home, Users, Loader2 } from 'lucide-react';
import { User, Post, Group } from './types';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { supabase } from './lib/supabase';
import * as api from './lib/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('feed');
  const [posts, setPosts] = useState<Post[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  // Load data when user is authenticated
  useEffect(() => {
    if (currentUser) {
      loadPosts();
      loadGroups();
    }
  }, [currentUser]);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        localStorage.setItem('supabase_access_token', session.access_token);
        const userData = await api.getCurrentUser();
        setCurrentUser(userData.user);
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const loadPosts = async () => {
    setIsLoadingData(true);
    try {
      const { posts: fetchedPosts } = await api.getPosts();
      setPosts(fetchedPosts);
    } catch (error) {
      console.error('Error loading posts:', error);
      toast.error('Erro ao carregar posts');
    } finally {
      setIsLoadingData(false);
    }
  };

  const loadGroups = async () => {
    try {
      const { groups: fetchedGroups } = await api.getGroups();
      setGroups(fetchedGroups);
    } catch (error) {
      console.error('Error loading groups:', error);
      toast.error('Erro ao carregar grupos');
    }
  };

  const handleLogin = async (userId: string, accessToken: string) => {
    try {
      const userData = await api.getCurrentUser();
      setCurrentUser(userData.user);
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Erro ao carregar dados do usuário');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('supabase_access_token');
    setCurrentUser(null);
    setPosts([]);
    setGroups([]);
  };

  const handleCreatePost = async (newPost: Omit<Post, 'id' | 'timestamp'>) => {
    try {
      const { post } = await api.createPost({
        type: newPost.type,
        content: newPost.content,
        imageUrl: newPost.imageUrl,
        eventDetails: newPost.eventDetails
      });
      
      setPosts([post, ...posts]);
      toast.success('Post publicado com sucesso! ✨');
    } catch (error: any) {
      console.error('Error creating post:', error);
      toast.error(error.message || 'Erro ao criar post');
      throw error; // Re-throw to prevent dialog from closing
    }
  };

  const handleLike = async (postId: string) => {
    if (!currentUser) return;
    
    try {
      const { post: updatedPost } = await api.likePost(postId);
      setPosts(posts.map(post => post.id === postId ? updatedPost : post));
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Erro ao curtir post');
    }
  };

  const handleComment = async (postId: string, content: string) => {
    if (!currentUser) return;

    try {
      const { post: updatedPost, moderation } = await api.addComment(postId, content);
      
      if (moderation.category === 'mild-toxicity') {
        toast.warning('Comentário pode conter linguagem ofensiva');
      }
      
      setPosts(posts.map(post => post.id === postId ? updatedPost : post));
      toast.success('Comentário adicionado');
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error(error.message || 'Erro ao adicionar comentário');
    }
  };

  const handleRSVP = async (postId: string) => {
    if (!currentUser) return;

    try {
      const { post: updatedPost } = await api.rsvpEvent(postId);
      setPosts(posts.map(post => post.id === postId ? updatedPost : post));
      toast.success('Presença atualizada');
    } catch (error) {
      console.error('Error updating RSVP:', error);
      toast.error('Erro ao atualizar presença');
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!currentUser) return;

    try {
      const { group: updatedGroup } = await api.joinGroup(groupId);
      setGroups(groups.map(group => group.id === groupId ? updatedGroup : group));
      toast.success('Grupo atualizado');
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error('Erro ao atualizar grupo');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await api.deletePost(postId);
      setPosts(posts.filter(post => post.id !== postId));
      toast.success('Post excluído com sucesso');
    } catch (error: any) {
      console.error('Error deleting post:', error);
      toast.error(error.message || 'Erro ao excluir post');
    }
  };

  const handleViewProfile = async (userId: string) => {
    try {
      const { user } = await api.getUserProfile(userId);
      setViewingUser(user);
      setViewingUserId(userId);
      setActiveTab('userProfile');
    } catch (error) {
      console.error('Error loading user profile:', error);
      toast.error('Erro ao carregar perfil');
    }
  };

  const handleBackToProfile = () => {
    setViewingUserId(null);
    setViewingUser(null);
    setActiveTab('profile');
  };

  const handleGroupCreated = () => {
    loadGroups();
  };

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="size-8 animate-spin mx-auto mb-4 text-indigo-600" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const eventPosts = posts.filter(post => post.type === 'event');
  const canCreateNews = currentUser.role === 'official' || currentUser.role === 'staff';

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <Header currentUser={currentUser} onLogout={handleLogout} />

      <div className="flex max-w-7xl mx-auto">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        <main className="flex-1 p-4 pb-20 lg:pb-4">
          {/* Feed Tab */}
          {activeTab === 'feed' && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <Home className="size-6 text-indigo-600" />
                  <h2>Feed</h2>
                </div>
                <Button onClick={() => setShowCreatePost(true)}>
                  <Plus className="size-5 mr-2" />
                  Criar Post
                </Button>
              </div>

              {posts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={currentUser}
                  onLike={handleLike}
                  onComment={handleComment}
                  onRSVP={handleRSVP}
                  onDelete={handleDeletePost}
                  onViewProfile={handleViewProfile}
                />
              ))}
            </div>
          )}

          {/* Events Tab */}
          {activeTab === 'events' && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="size-6 text-indigo-600" />
                  <h2>Eventos</h2>
                </div>
                <Button onClick={() => setShowCreatePost(true)}>
                  <Plus className="size-5 mr-2" />
                  Criar Evento
                </Button>
              </div>

              {eventPosts.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CalendarIcon className="size-12 mx-auto mb-4 text-gray-300" />
                  <p>Nenhum evento agendado</p>
                </div>
              ) : (
                eventPosts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={currentUser}
                    onLike={handleLike}
                    onComment={handleComment}
                    onRSVP={handleRSVP}
                    onDelete={handleDeletePost}
                    onViewProfile={handleViewProfile}
                  />
                ))
              )}
            </div>
          )}

          {/* Groups Tab */}
          {activeTab === 'groups' && (
            <div className="max-w-5xl mx-auto">
              <div className="mb-6 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="size-6 text-indigo-600" />
                    <h2>Grupos e Comunidades</h2>
                  </div>
                  <p className="text-gray-600 mt-1">Participe de grupos do seu interesse!</p>
                </div>
                <Button onClick={() => setShowCreateGroup(true)}>
                  <Plus className="size-5 mr-2" />
                  Criar Grupo
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groups.map(group => (
                  <GroupCard
                    key={group.id}
                    group={group}
                    currentUser={currentUser}
                    onJoin={handleJoinGroup}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl mx-auto space-y-4">
              <UserProfile user={currentUser} posts={posts} isCurrentUser={true} />
              
              <div className="mt-6">
                <h3 className="mb-4">Suas Publicações</h3>
                {posts.filter(p => p.authorId === currentUser.id).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>Você ainda não fez nenhuma publicação</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {posts.filter(p => p.authorId === currentUser.id).map(post => (
                      <PostCard
                        key={post.id}
                        post={post}
                        currentUser={currentUser}
                        onLike={handleLike}
                        onComment={handleComment}
                        onRSVP={handleRSVP}
                        onDelete={handleDeletePost}
                        onViewProfile={handleViewProfile}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* User Profile Tab */}
          {activeTab === 'userProfile' && viewingUserId && (
            <div className="max-w-2xl mx-auto space-y-4">
              <UserProfile 
                user={viewingUser!} 
                posts={posts}
                isCurrentUser={false}
                onBack={handleBackToProfile}
              />
              
              <div className="mt-6">
                <h3 className="mb-4">Publicações</h3>
                {posts.filter(p => p.authorId === viewingUserId).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>Este usuário ainda não fez nenhuma publicação</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {posts.filter(p => p.authorId === viewingUserId).map(post => (
                      <PostCard
                        key={post.id}
                        post={post}
                        currentUser={currentUser}
                        onLike={handleLike}
                        onComment={handleComment}
                        onRSVP={handleRSVP}
                        onDelete={handleDeletePost}
                        onViewProfile={handleViewProfile}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />

      <CreatePostDialog
        open={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        onCreatePost={handleCreatePost}
        currentUser={currentUser}
      />

      <CreateGroupDialog
        open={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        onGroupCreated={handleGroupCreated}
      />
    </div>
  );
}