// Seed data for initial posts and groups
export async function seedInitialData(kv: any) {
  // Check if data already exists
  const existingPosts = await kv.getByPrefix('post:');
  if (existingPosts.length > 0) {
    return; // Data already seeded
  }

  console.log('Seeding initial data...');

  // Sample groups
  const groups = [
    {
      id: 'group_robotica',
      name: 'Clube de Robótica',
      description: 'Grupo para entusiastas de robótica e automação. Realizamos projetos, competições e workshops!',
      category: 'Tecnologia',
      image: 'https://api.dicebear.com/7.x/shapes/svg?seed=robotica',
      members: [],
      createdBy: 'seed',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30
    },
    {
      id: 'group_ia',
      name: 'Grupo de Estudos de IA',
      description: 'Estudamos Inteligência Artificial, Machine Learning e Deep Learning juntos!',
      category: 'Tecnologia',
      image: 'https://api.dicebear.com/7.x/shapes/svg?seed=ia',
      members: [],
      createdBy: 'seed',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 25
    },
    {
      id: 'group_atletica',
      name: 'Atlética',
      description: 'A atlética da universidade! Participe dos nossos treinos e eventos esportivos.',
      category: 'Esporte',
      image: 'https://api.dicebear.com/7.x/shapes/svg?seed=atletica',
      members: [],
      createdBy: 'seed',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20
    },
    {
      id: 'group_musica',
      name: 'Coral Universitário',
      description: 'Amantes da música! Ensaiamos toda segunda e quarta-feira.',
      category: 'Arte e Cultura',
      image: 'https://api.dicebear.com/7.x/shapes/svg?seed=musica',
      members: [],
      createdBy: 'seed',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 15
    }
  ];

  for (const group of groups) {
    await kv.set(`group:${group.id}`, group);
  }

  console.log('Seeded initial groups');
}
