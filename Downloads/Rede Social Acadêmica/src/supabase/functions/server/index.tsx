import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
import { seedInitialData } from "./seedData.tsx";

const app = new Hono();

// Supabase clients
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Groq API configuration
const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY');
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Storage bucket name
const BUCKET_NAME = 'make-5a4a22cc-uploads';

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize storage bucket and seed data on startup
async function initStorage() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
    if (!bucketExists) {
      const { error } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: false,
        fileSizeLimit: 5242880, // 5MB
      });
      if (error) {
        console.log('Error creating bucket:', error);
      } else {
        console.log('Storage bucket created successfully');
      }
    }
  } catch (error) {
    console.log('Error initializing storage:', error);
  }
}

async function init() {
  await initStorage();
  await seedInitialData(kv);
}

init();

// Helper: Verify auth token
async function verifyAuth(authHeader: string | null) {
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  if (!token) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

// Helper: Moderate content with Groq AI
async function moderateContentWithGroq(content: string) {
  if (!GROQ_API_KEY) {
    // Fallback to simple keyword detection if no API key
    return await simpleModerationFallback(content);
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-70b-versatile',
        messages: [{
          role: 'system',
          content: 'You are a content moderator for a university social network. Classify the following text into one of these categories: acceptable, spam, mild-toxicity, severe-toxicity. Respond with ONLY the category name followed by a brief feedback message (max 100 chars). Format: "category|feedback"'
        }, {
          role: 'user',
          content: content
        }],
        temperature: 0.3,
        max_tokens: 100
      })
    });

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content || 'acceptable|Content approved';
    const [category, feedback] = result.split('|');
    
    return {
      category: category.trim().toLowerCase(),
      feedback: feedback?.trim() || '',
      confidence: 0.9
    };
  } catch (error) {
    console.log('Groq API error during moderation:', error);
    return await simpleModerationFallback(content);
  }
}

// Helper: Simple moderation fallback
async function simpleModerationFallback(content: string) {
  const lowerContent = content.toLowerCase();
  const spamKeywords = ['ganhe dinheiro', 'clique aqui', 'promoção imperdível', 'compre agora'];
  const toxicKeywords = ['idiota', 'burro', 'estúpido', 'lixo', 'ódio'];
  const severeToxicKeywords = ['bullying', 'racismo', 'discriminação'];
  
  if (spamKeywords.some(keyword => lowerContent.includes(keyword))) {
    return {
      category: 'spam',
      feedback: 'Seu post foi retido por parecer spam. Por favor, reformule com conteúdo genuíno.',
      confidence: 0.85
    };
  }
  
  if (severeToxicKeywords.some(keyword => lowerContent.includes(keyword))) {
    return {
      category: 'severe-toxicity',
      feedback: 'Seu conteúdo viola nossas diretrizes da comunidade.',
      confidence: 0.92
    };
  }
  
  if (toxicKeywords.some(keyword => lowerContent.includes(keyword))) {
    return {
      category: 'mild-toxicity',
      feedback: 'Seu post contém linguagem que pode ser ofensiva.',
      confidence: 0.78
    };
  }
  
  return {
    category: 'acceptable',
    confidence: 0.95
  };
}

// Helper: Categorize event with Groq AI
async function categorizeEventWithGroq(description: string) {
  if (!GROQ_API_KEY) {
    return await simpleCategorizationFallback(description);
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{
          role: 'system',
          content: 'You categorize university events. Suggest 2-3 relevant tags from this list: #festa, #academico, #esporte, #cultura, #tecnologia, #palestra, #workshop, #social. Respond with ONLY the tags separated by commas.'
        }, {
          role: 'user',
          content: description
        }],
        temperature: 0.5,
        max_tokens: 50
      })
    });

    const data = await response.json();
    const tagsString = data.choices?.[0]?.message?.content || '#evento';
    const tags = tagsString.split(',').map((t: string) => t.trim()).filter((t: string) => t.startsWith('#')).slice(0, 3);
    
    return {
      tags: tags.length > 0 ? tags : ['#evento'],
      confidence: 0.85
    };
  } catch (error) {
    console.log('Groq API error during categorization:', error);
    return await simpleCategorizationFallback(description);
  }
}

// Helper: Simple categorization fallback
async function simpleCategorizationFallback(description: string) {
  const tags: string[] = [];
  const lowerDesc = description.toLowerCase();
  
  if (lowerDesc.includes('festa') || lowerDesc.includes('celebração')) tags.push('#festa');
  if (lowerDesc.includes('estudo') || lowerDesc.includes('aula') || lowerDesc.includes('acadêmico')) tags.push('#academico');
  if (lowerDesc.includes('esporte') || lowerDesc.includes('futebol') || lowerDesc.includes('jogo')) tags.push('#esporte');
  if (lowerDesc.includes('palestra') || lowerDesc.includes('seminário')) tags.push('#palestra');
  if (lowerDesc.includes('workshop') || lowerDesc.includes('oficina')) tags.push('#workshop');
  if (lowerDesc.includes('tecnologia') || lowerDesc.includes('programação')) tags.push('#tecnologia');
  if (lowerDesc.includes('cultura') || lowerDesc.includes('arte') || lowerDesc.includes('música')) tags.push('#cultura');
  
  if (tags.length === 0) tags.push('#evento');
  
  return { tags: tags.slice(0, 3), confidence: 0.75 };
}

// Health check
app.get("/make-server-5a4a22cc/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== AUTH ROUTES ====================

// Sign up
app.post("/make-server-5a4a22cc/auth/signup", async (c) => {
  try {
    const { email, password, name, course, bio } = await c.req.json();
    
    console.log('Signup request received for email:', email);
    
    // Validate email is institutional (you can customize this check)
    if (!email.endsWith('.edu') && !email.includes('universidade') && !email.includes('uni')) {
      console.log('Email validation failed for:', email);
      return c.json({ 
        error: 'Por favor, use um email institucional válido' 
      }, 400);
    }

    console.log('Creating user in Supabase Auth...');
    
    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm since we don't have email server configured
      user_metadata: { name, course, bio }
    });

    if (authError) {
      console.log('Auth error during signup:', authError);
      return c.json({ error: authError.message }, 400);
    }

    console.log('User created successfully in Auth. User ID:', authData.user.id);

    // Store user profile in KV
    const userId = authData.user.id;
    const userProfile = {
      id: userId,
      name,
      email,
      course,
      bio: bio || '',
      photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      role: 'student',
      createdAt: Date.now()
    };

    console.log('Storing user profile in KV store...');
    await kv.set(`user:${userId}`, userProfile);
    console.log('User profile stored successfully');

    return c.json({ 
      user: userProfile,
      message: 'Conta criada com sucesso!' 
    });
  } catch (error) {
    console.log('Error during signup:', error);
    return c.json({ error: 'Erro ao criar conta' }, 500);
  }
});

// Get current user profile
app.get("/make-server-5a4a22cc/auth/me", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const userProfile = await kv.get(`user:${user.id}`);
  if (!userProfile) {
    return c.json({ error: 'User profile not found' }, 404);
  }

  return c.json({ user: userProfile });
});

// Update user profile
app.put("/make-server-5a4a22cc/auth/profile", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const { name, course, bio, photo } = await c.req.json();
  const userProfile = await kv.get(`user:${user.id}`);
  
  if (!userProfile) {
    return c.json({ error: 'User profile not found' }, 404);
  }

  const updatedProfile = {
    ...userProfile,
    name: name || userProfile.name,
    course: course || userProfile.course,
    bio: bio !== undefined ? bio : userProfile.bio,
    photo: photo || userProfile.photo
  };

  await kv.set(`user:${user.id}`, updatedProfile);

  return c.json({ user: updatedProfile });
});

// ==================== POST ROUTES ====================

// Create post
app.post("/make-server-5a4a22cc/posts", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const { type, content, imageUrl, eventDetails } = await c.req.json();
    
    // Moderate content
    const moderationResult = await moderateContentWithGroq(content);
    
    if (moderationResult.category === 'spam' || moderationResult.category === 'severe-toxicity') {
      return c.json({ 
        error: moderationResult.feedback || 'Conteúdo não permitido',
        category: moderationResult.category
      }, 400);
    }

    // Get user profile
    const userProfile = await kv.get(`user:${user.id}`);
    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    // Check if user can create news posts
    if (type === 'news' && userProfile.role !== 'official' && userProfile.role !== 'staff') {
      return c.json({ error: 'Apenas perfis oficiais podem criar notícias' }, 403);
    }

    const postId = `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Categorize event if needed
    let tags = [];
    let enrichedEventDetails = eventDetails;
    if (type === 'event' && eventDetails) {
      const categorization = await categorizeEventWithGroq(content);
      tags = categorization.tags;
      enrichedEventDetails = {
        ...eventDetails,
        attendees: [],
        suggestedTags: tags
      };
    }

    const post = {
      id: postId,
      authorId: user.id,
      author: userProfile,
      type,
      content,
      imageUrl,
      eventDetails: enrichedEventDetails,
      likes: [],
      comments: [],
      timestamp: Date.now(),
      tags: type === 'event' ? tags : undefined,
      moderationStatus: moderationResult.category === 'mild-toxicity' ? 'approved' : 'approved'
    };

    await kv.set(`post:${postId}`, post);
    
    // Add to user's posts list
    const userPosts = await kv.get(`user_posts:${user.id}`) || [];
    userPosts.unshift(postId);
    await kv.set(`user_posts:${user.id}`, userPosts);

    return c.json({ 
      post,
      moderation: moderationResult
    });
  } catch (error) {
    console.log('Error creating post:', error);
    return c.json({ error: 'Erro ao criar post' }, 500);
  }
});

// Get all posts (feed)
app.get("/make-server-5a4a22cc/posts", async (c) => {
  try {
    const allKeys = await kv.getByPrefix('post:');
    const posts = allKeys
      .sort((a: any, b: any) => b.timestamp - a.timestamp);
    
    return c.json({ posts });
  } catch (error) {
    console.log('Error fetching posts:', error);
    return c.json({ error: 'Erro ao carregar posts' }, 500);
  }
});

// Get post by ID
app.get("/make-server-5a4a22cc/posts/:id", async (c) => {
  const postId = c.req.param('id');
  const post = await kv.get(`post:${postId}`);
  
  if (!post) {
    return c.json({ error: 'Post not found' }, 404);
  }

  return c.json({ post });
});

// Delete post
app.delete("/make-server-5a4a22cc/posts/:id", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const postId = c.req.param('id');
  const post = await kv.get(`post:${postId}`);
  
  if (!post) {
    return c.json({ error: 'Post not found' }, 404);
  }

  if (post.authorId !== user.id) {
    return c.json({ error: 'Você só pode deletar seus próprios posts' }, 403);
  }

  await kv.del(`post:${postId}`);
  
  // Remove from user's posts list
  const userPosts = await kv.get(`user_posts:${post.authorId}`) || [];
  const updatedPosts = userPosts.filter((id: string) => id !== postId);
  await kv.set(`user_posts:${post.authorId}`, updatedPosts);

  return c.json({ message: 'Post deletado com sucesso' });
});

// Like/Unlike post
app.post("/make-server-5a4a22cc/posts/:id/like", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const postId = c.req.param('id');
  const post = await kv.get(`post:${postId}`);
  
  if (!post) {
    return c.json({ error: 'Post not found' }, 404);
  }

  const hasLiked = post.likes.includes(user.id);
  const updatedPost = {
    ...post,
    likes: hasLiked 
      ? post.likes.filter((id: string) => id !== user.id)
      : [...post.likes, user.id]
  };

  await kv.set(`post:${postId}`, updatedPost);

  return c.json({ post: updatedPost, liked: !hasLiked });
});

// ==================== COMMENT ROUTES ====================

// Add comment
app.post("/make-server-5a4a22cc/posts/:id/comments", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const postId = c.req.param('id');
    const { content } = await c.req.json();

    // Moderate comment
    const moderationResult = await moderateContentWithGroq(content);
    
    if (moderationResult.category === 'spam' || moderationResult.category === 'severe-toxicity') {
      return c.json({ 
        error: moderationResult.feedback || 'Comentário não permitido',
        category: moderationResult.category
      }, 400);
    }

    const post = await kv.get(`post:${postId}`);
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    const userProfile = await kv.get(`user:${user.id}`);
    
    const comment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      authorId: user.id,
      author: userProfile,
      content,
      timestamp: Date.now()
    };

    const updatedPost = {
      ...post,
      comments: [...post.comments, comment]
    };

    await kv.set(`post:${postId}`, updatedPost);

    return c.json({ 
      comment,
      post: updatedPost,
      moderation: moderationResult
    });
  } catch (error) {
    console.log('Error adding comment:', error);
    return c.json({ error: 'Erro ao adicionar comentário' }, 500);
  }
});

// ==================== EVENT RSVP ====================

// RSVP to event
app.post("/make-server-5a4a22cc/posts/:id/rsvp", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const postId = c.req.param('id');
  const post = await kv.get(`post:${postId}`);
  
  if (!post) {
    return c.json({ error: 'Post not found' }, 404);
  }

  if (!post.eventDetails) {
    return c.json({ error: 'This is not an event post' }, 400);
  }

  const hasRSVP = post.eventDetails.attendees.includes(user.id);
  const updatedPost = {
    ...post,
    eventDetails: {
      ...post.eventDetails,
      attendees: hasRSVP
        ? post.eventDetails.attendees.filter((id: string) => id !== user.id)
        : [...post.eventDetails.attendees, user.id]
    }
  };

  await kv.set(`post:${postId}`, updatedPost);

  return c.json({ post: updatedPost, attending: !hasRSVP });
});

// ==================== GROUP ROUTES ====================

// Create group
app.post("/make-server-5a4a22cc/groups", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const { name, description, category, image } = await c.req.json();
    
    const groupId = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const group = {
      id: groupId,
      name,
      description,
      image: image || `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(name)}`,
      category,
      members: [user.id],
      createdBy: user.id,
      createdAt: Date.now()
    };

    await kv.set(`group:${groupId}`, group);

    return c.json({ group });
  } catch (error) {
    console.log('Error creating group:', error);
    return c.json({ error: 'Erro ao criar grupo' }, 500);
  }
});

// Get all groups
app.get("/make-server-5a4a22cc/groups", async (c) => {
  try {
    const allGroups = await kv.getByPrefix('group:');
    return c.json({ groups: allGroups });
  } catch (error) {
    console.log('Error fetching groups:', error);
    return c.json({ error: 'Erro ao carregar grupos' }, 500);
  }
});

// Join/Leave group
app.post("/make-server-5a4a22cc/groups/:id/join", async (c) => {
  const user = await verifyAuth(c.req.header('Authorization'));
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const groupId = c.req.param('id');
  const group = await kv.get(`group:${groupId}`);
  
  if (!group) {
    return c.json({ error: 'Group not found' }, 404);
  }

  const isMember = group.members.includes(user.id);
  const updatedGroup = {
    ...group,
    members: isMember
      ? group.members.filter((id: string) => id !== user.id)
      : [...group.members, user.id]
  };

  await kv.set(`group:${groupId}`, updatedGroup);

  return c.json({ group: updatedGroup, joined: !isMember });
});

// ==================== USER PROFILE ROUTES ====================

// Get user profile by ID
app.get("/make-server-5a4a22cc/users/:id", async (c) => {
  const userId = c.req.param('id');
  const userProfile = await kv.get(`user:${userId}`);
  
  if (!userProfile) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json({ user: userProfile });
});

// Get user's posts
app.get("/make-server-5a4a22cc/users/:id/posts", async (c) => {
  const userId = c.req.param('id');
  const userPosts = await kv.get(`user_posts:${userId}`) || [];
  
  const posts = [];
  for (const postId of userPosts) {
    const post = await kv.get(`post:${postId}`);
    if (post) {
      posts.push(post);
    }
  }

  return c.json({ posts });
});

// ==================== MODERATION ENDPOINT ====================

// Moderate content endpoint
app.post("/make-server-5a4a22cc/moderate", async (c) => {
  try {
    const { content } = await c.req.json();
    const result = await moderateContentWithGroq(content);
    return c.json(result);
  } catch (error) {
    console.log('Error moderating content:', error);
    return c.json({ error: 'Erro ao moderar conteúdo' }, 500);
  }
});

// Categorize event endpoint
app.post("/make-server-5a4a22cc/categorize", async (c) => {
  try {
    const { description } = await c.req.json();
    const result = await categorizeEventWithGroq(description);
    return c.json(result);
  } catch (error) {
    console.log('Error categorizing event:', error);
    return c.json({ error: 'Erro ao categorizar evento' }, 500);
  }
});

Deno.serve(app.fetch);