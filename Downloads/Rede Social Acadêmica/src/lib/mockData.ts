import { User, Post, Group } from '../types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Maria Silva',
    email: 'maria.silva@universidade.edu',
    course: 'Ciência da Computação',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
    bio: 'Apaixonada por IA e Machine Learning 🤖',
    role: 'student'
  },
  {
    id: '2',
    name: 'João Santos',
    email: 'joao.santos@universidade.edu',
    course: 'Engenharia',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    bio: 'Membro da Atlética | Futebol ⚽',
    role: 'student'
  },
  {
    id: '3',
    name: 'Ana Costa',
    email: 'ana.costa@universidade.edu',
    course: 'Administração',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
    bio: 'Presidente do Centro Acadêmico',
    role: 'official'
  },
  {
    id: '4',
    name: 'Prof. Carlos Mendes',
    email: 'carlos.mendes@universidade.edu',
    course: 'Coordenador de TI',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    bio: 'Coordenador do curso de Ciência da Computação',
    role: 'staff'
  }
];

export const mockGroups: Group[] = [
  {
    id: '1',
    name: 'Clube de Robótica',
    description: 'Desenvolvimento de robôs e automação',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400',
    members: ['1', '2'],
    createdBy: '1',
    category: 'Tecnologia'
  },
  {
    id: '2',
    name: 'Grupo de Estudos de IA',
    description: 'Estudando Machine Learning e Deep Learning',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
    members: ['1', '4'],
    createdBy: '1',
    category: 'Acadêmico'
  },
  {
    id: '3',
    name: 'Atlética',
    description: 'Organização de eventos esportivos do campus',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400',
    members: ['2', '1', '3'],
    createdBy: '2',
    category: 'Esporte'
  },
  {
    id: '4',
    name: 'Teatro Universitário',
    description: 'Grupo de teatro e artes cênicas',
    image: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=400',
    members: ['3'],
    createdBy: '3',
    category: 'Cultura'
  }
];

export const mockPosts: Post[] = [
  {
    id: '1',
    authorId: '3',
    author: mockUsers[2],
    type: 'news',
    content: '📢 Comunicado Oficial: As inscrições para o novo semestre estão abertas! Não percam o prazo até 20/11.',
    likes: ['1', '2', '4'],
    comments: [],
    timestamp: Date.now() - 3600000,
    moderationStatus: 'approved'
  },
  {
    id: '2',
    authorId: '2',
    author: mockUsers[1],
    type: 'event',
    content: 'Grande campeonato de futebol do campus! Inscreva seu time agora.',
    eventDetails: {
      title: 'Campeonato de Futebol Inter-Cursos',
      date: '2025-11-25',
      time: '14:00',
      location: 'Quadra Esportiva Principal',
      attendees: ['1', '3'],
      suggestedTags: ['#esporte', '#futebol']
    },
    likes: ['1', '3'],
    comments: [
      {
        id: 'c1',
        authorId: '1',
        author: mockUsers[0],
        content: 'Vou estar lá! 🔥',
        timestamp: Date.now() - 1800000
      }
    ],
    timestamp: Date.now() - 7200000,
    tags: ['#esporte', '#futebol'],
    moderationStatus: 'approved'
  },
  {
    id: '3',
    authorId: '1',
    author: mockUsers[0],
    type: 'image',
    content: 'Nosso projeto de robótica ficou incrível! 🤖✨',
    imageUrl: 'https://images.unsplash.com/photo-1518314916381-77a37c2a49ae?w=800',
    likes: ['2', '3', '4'],
    comments: [
      {
        id: 'c2',
        authorId: '4',
        author: mockUsers[3],
        content: 'Excelente trabalho, equipe!',
        timestamp: Date.now() - 3600000
      }
    ],
    timestamp: Date.now() - 10800000,
    moderationStatus: 'approved'
  },
  {
    id: '4',
    authorId: '4',
    author: mockUsers[3],
    type: 'event',
    content: 'Palestra sobre Inteligência Artificial aplicada à Saúde. Vagas limitadas!',
    eventDetails: {
      title: 'Palestra: IA na Saúde',
      date: '2025-11-18',
      time: '19:00',
      location: 'Auditório Central - Bloco A',
      attendees: ['1'],
      suggestedTags: ['#palestra', '#tecnologia', '#academico']
    },
    likes: ['1'],
    comments: [],
    timestamp: Date.now() - 14400000,
    tags: ['#palestra', '#tecnologia', '#academico'],
    moderationStatus: 'approved'
  },
  {
    id: '5',
    authorId: '1',
    author: mockUsers[0],
    type: 'text',
    content: 'Alguém mais está estudando para a prova de Algoritmos? Podemos montar um grupo de estudos! 📚',
    likes: ['2'],
    comments: [],
    timestamp: Date.now() - 18000000,
    moderationStatus: 'approved'
  }
];
