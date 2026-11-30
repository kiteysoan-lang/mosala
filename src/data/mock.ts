import type {
  Category,
  Service,
  City,
  Neighborhood,
  ProfessionalProfile,
  ServiceRequest,
  Quote,
  Job,
  Review,
  Notification,
  Conversation,
  Message,
  Payment,
  AuditLog,
  Report,
} from '@/types';

export const categories: Category[] = [
  { id: 'c1', slug: 'batiment-construction', name: 'Bâtiment et construction', icon: 'Building2', description: 'Maçons, architectes, entrepreneurs et tous les métiers de la construction.', servicesCount: 24 },
  { id: 'c2', slug: 'electricite', name: 'Électricité', icon: 'Zap', description: 'Électriciens pour installations, réparations et maintenance.', servicesCount: 18 },
  { id: 'c3', slug: 'plomberie', name: 'Plomberie', icon: 'Droplets', description: 'Plombiers pour installation, réparation et assainissement.', servicesCount: 15 },
  { id: 'c4', slug: 'informatique-technologie', name: 'Informatique et technologie', icon: 'Laptop', description: 'Techniciens, développeurs et spécialistes IT.', servicesCount: 32 },
  { id: 'c5', slug: 'beaute-bien-etre', name: 'Beauté et bien-être', icon: 'Sparkles', description: 'Coiffeurs, esthéticiens et professionnels du bien-être.', servicesCount: 27 },
  { id: 'c6', slug: 'transport-logistique', name: 'Transport et logistique', icon: 'Truck', description: 'Transporteurs, livreres et gestionnaires logistiques.', servicesCount: 19 },
  { id: 'c7', slug: 'menage-entretien', name: 'Ménage et entretien', icon: 'Brush', description: "Agents d'entretien et spécialistes du nettoyage.", servicesCount: 12 },
  { id: 'c8', slug: 'multimedia-communication', name: 'Multimédia et communication', icon: 'Camera', description: 'Photographes, vidéastes et graphistes.', servicesCount: 21 },
  { id: 'c9', slug: 'formation-enseignement', name: 'Formation et enseignement', icon: 'GraduationCap', description: 'Formateurs, répétiteurs et enseignants.', servicesCount: 16 },
  { id: 'c10', slug: 'evenementiel', name: 'Événementiel', icon: 'PartyPopper', description: "Organisateurs d'événements, traiteurs et décorateurs.", servicesCount: 14 },
  { id: 'c11', slug: 'reparation-maintenance', name: 'Réparation et maintenance', icon: 'Wrench', description: 'Techniciens de réparation tous équipements confondus.', servicesCount: 22 },
  { id: 'c12', slug: 'services-professionnels', name: 'Services professionnels', icon: 'Briefcase', description: 'Comptables, juristes, conseillers et consultants.', servicesCount: 20 },
];

export const services: Service[] = [
  { id: 's1', categoryId: 'c1', name: 'Maçonnerie générale', slug: 'maconnerie-generale' },
  { id: 's2', categoryId: 'c1', name: 'Construction résidentielle', slug: 'construction-residentielle' },
  { id: 's3', categoryId: 'c2', name: 'Installation électrique', slug: 'installation-electrique' },
  { id: 's4', categoryId: 'c2', name: 'Dépannage électrique', slug: 'depannage-electrique' },
  { id: 's5', categoryId: 'c3', name: 'Installation sanitaire', slug: 'installation-sanitaire' },
  { id: 's6', categoryId: 'c3', name: 'Réparation fuites', slug: 'reparation-fuites' },
  { id: 's7', categoryId: 'c4', name: 'Réparation ordinateur', slug: 'reparation-ordinateur' },
  { id: 's8', categoryId: 'c4', name: 'Création de site web', slug: 'creation-site-web' },
  { id: 's9', categoryId: 'c5', name: 'Coiffure à domicile', slug: 'coiffure-domicile' },
  { id: 's10', categoryId: 'c5', name: 'Soins esthétiques', slug: 'soins-esthetiques' },
  { id: 's11', categoryId: 'c6', name: 'Transport de marchandises', slug: 'transport-marchandises' },
  { id: 's12', categoryId: 'c6', name: 'Déménagement', slug: 'demenagement' },
];

export const cities: City[] = [
  { id: 'city1', name: 'Matadi', province: 'Kongo-Central', country: 'RD Congo' },
  { id: 'city2', name: 'Boma', province: 'Kongo-Central', country: 'RD Congo' },
  { id: 'city3', name: 'Mbanza-Ngungu', province: 'Kongo-Central', country: 'RD Congo' },
  { id: 'city4', name: 'Kinshasa', province: 'Kinshasa', country: 'RD Congo' },
  { id: 'city5', name: 'Lubumbashi', province: 'Katanga', country: 'RD Congo' },
  { id: 'city6', name: 'Kolwezi', province: 'Lualaba', country: 'RD Congo' },
];

export const neighborhoods: Neighborhood[] = [
  { id: 'n1', cityId: 'city1', name: 'Centre-ville' },
  { id: 'n2', cityId: 'city1', name: 'Quartier Nzanza' },
  { id: 'n3', cityId: 'city1', name: 'Quartier Salongo' },
  { id: 'n4', cityId: 'city1', name: 'Quartier Likuala' },
  { id: 'n5', cityId: 'city1', name: 'Quartier Plateau' },
];

export const professionals: ProfessionalProfile[] = [
  {
    id: 'p1', slug: 'jean-pierre-mvula', displayName: 'Jean-Pierre Mvula', profession: 'Maçon entrepreneur',
    photo: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=600&q=85',
    bio: "Plus de 15 ans d'expérience dans la construction résidentielle et commerciale à Matadi. Spécialiste des fondations, dallages et maçonnerie générale.",
    categoryIds: ['c1'], skills: ['Maçonnerie', 'Béton armé', 'Fondations', 'Dallage', 'Carrelage'],
    yearsExperience: 15, cityId: 'city1', neighborhoodId: 'n2', serviceAreas: ['Matadi', 'Boma'],
    availability: 'AVAILABLE', verification: 'VERIFIED', providerType: 'COMPANY', plan: 'BUSINESS',
    rating: 4.8, reviewsCount: 23, startingPrice: { amount: 25000, currency: 'CDF' },
    phone: '+243890000001', whatsapp: '+243890000001',
    portfolio: [
      { id: 'po1', title: 'Villa à Quartier Plateau', imageUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=85' },
      { id: 'po2', title: 'Immeuble commercial', imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=85' },
    ],
    profileViews: 412, joinedAt: '2025-08-12',
  },
  {
    id: 'p2', slug: 'marie-kabenga', displayName: 'Marie Kabenga', profession: 'Électricienne certifiée',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=85',
    bio: 'Électricienne diplômée, intervient pour installations neuves, mises aux normes et dépannages. Intervient à Matadi et Boma.',
    categoryIds: ['c2'], skills: ['Installation électrique', 'Dépannage', 'Mise aux normes', 'Domotique'],
    yearsExperience: 8, cityId: 'city1', neighborhoodId: 'n1', serviceAreas: ['Matadi', 'Boma'],
    availability: 'AVAILABLE', verification: 'VERIFIED', providerType: 'INDIVIDUAL', plan: 'PREMIUM',
    rating: 4.9, reviewsCount: 31, startingPrice: { amount: 15000, currency: 'CDF' },
    phone: '+243890000002', whatsapp: '+243890000002',
    portfolio: [
      { id: 'po3', title: 'Tableau électrique résidentiel', imageUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=85' },
    ],
    profileViews: 287, joinedAt: '2025-09-03',
  },
  {
    id: 'p3', slug: 'antoine-lukusa', displayName: 'Antoine Lukusa', profession: 'Plombier sanitaire',
    photo: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=600&q=85',
    bio: 'Plombier expérimenté pour installations sanitaires, recherche de fuites et assainissement. Disponible rapidement sur Matadi.',
    categoryIds: ['c3'], skills: ['Plomberie', 'Sanitaire', 'Recherche de fuites', 'Assainissement'],
    yearsExperience: 10, cityId: 'city1', neighborhoodId: 'n3', serviceAreas: ['Matadi'],
    availability: 'BUSY', verification: 'PENDING', providerType: 'INDIVIDUAL', plan: 'GRATUIT',
    rating: 4.5, reviewsCount: 12, startingPrice: { amount: 15000, currency: 'CDF' },
    phone: '+243890000003', whatsapp: '+243890000003',
    portfolio: [
      { id: 'po4', title: 'Rénovation salle de bain', imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=85' },
    ],
    profileViews: 156, joinedAt: '2025-10-01',
  },
  {
    id: 'p4', slug: 'grace-mwamba', displayName: 'Grâce Mwamba', profession: 'Coiffeuse-styliste à domicile',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=85',
    bio: 'Coiffeuse professionnelle, je me déplace à domicile pour tresses, colorations et soins capillaires.',
    categoryIds: ['c5'], skills: ['Tresses', 'Coloration', 'Soins capillaires', 'Mèches'],
    yearsExperience: 6, cityId: 'city1', neighborhoodId: 'n4', serviceAreas: ['Matadi'],
    availability: 'AVAILABLE', verification: 'VERIFIED', providerType: 'INDIVIDUAL', plan: 'PREMIUM',
    rating: 5.0, reviewsCount: 47, startingPrice: { amount: 8000, currency: 'CDF' },
    phone: '+243890000004', whatsapp: '+243890000004',
    portfolio: [
      { id: 'po5', title: 'Tresses courtes', imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=85' },
      { id: 'po6', title: 'Coiffure mariage', imageUrl: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=800&q=85' },
    ],
    profileViews: 521, joinedAt: '2025-07-20',
  },
  {
    id: 'p5', slug: 'patrick-ndombe', displayName: 'Patrick Ndombe', profession: 'Technicien informatique',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85',
    bio: "Réparation d'ordinateurs, installation de logiciels, maintenance de réseaux et création de sites web pour PME.",
    categoryIds: ['c4'], skills: ['Réparation PC', 'Réseaux', 'Windows', 'Linux', 'Sites web'],
    yearsExperience: 7, cityId: 'city1', neighborhoodId: 'n1', serviceAreas: ['Matadi', 'Boma'],
    availability: 'AVAILABLE', verification: 'NOT_SUBMITTED', providerType: 'INDIVIDUAL', plan: 'GRATUIT',
    rating: 4.3, reviewsCount: 8, startingPrice: { amount: 30000, currency: 'CDF' },
    phone: '+243890000005', whatsapp: '+243890000005',
    portfolio: [],
    profileViews: 93, joinedAt: '2025-11-02',
  },
  {
    id: 'p6', slug: 'express-transport', displayName: 'Express Transport SARL', profession: 'Transport et logistique',
    bio: 'Entreprise de transport de marchandises et déménagement. Flotte de camionnettes disponible sur le Kongo-Central.',
    categoryIds: ['c6'], skills: ['Transport', 'Déménagement', 'Logistique'],
    yearsExperience: 12, cityId: 'city1', neighborhoodId: 'n5', serviceAreas: ['Matadi', 'Boma', 'Mbanza-Ngungu'],
    availability: 'AVAILABLE', verification: 'VERIFIED', providerType: 'COMPANY', plan: 'SPONSORISÉ',
    rating: 4.6, reviewsCount: 19, startingPrice: { amount: 60000, currency: 'CDF' },
    phone: '+243890000006', whatsapp: '+243890000006',
    portfolio: [
      { id: 'po7', title: 'Déménagement bureau', imageUrl: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=800&q=85' },
    ],
    profileViews: 198, joinedAt: '2025-06-15',
  },
];

export const clientRequests: ServiceRequest[] = [
  { id: 'r1', reference: 'DEM-2025-0142', title: "Construction d'un mur de clôture", description: 'Mur de clôture en parpaings pour une parcelle à Quartier Plateau. Hauteur 2m, longueur environ 25m.', categoryName: 'Bâtiment et construction', serviceName: 'Maçonnerie générale', cityName: 'Matadi', neighborhoodName: 'Quartier Plateau', budget: { min: 300, max: 500, currency: 'USD' }, status: 'IN_PROGRESS', clientName: 'Vous', createdAt: '2025-11-10', recipientsCount: 5, responsesCount: 3, desiredDate: '2025-12-05' },
  { id: 'r2', reference: 'DEM-2025-0138', title: "Réparation d'une fuite d'eau", description: "Fuite sous l'évier de la cuisine, eau qui coule en continu.", categoryName: 'Plomberie', serviceName: 'Réparation fuites', cityName: 'Matadi', neighborhoodName: 'Quartier Nzanza', budget: { currency: 'CDF', max: 20000 }, status: 'COMPLETED', clientName: 'Vous', createdAt: '2025-10-28', recipientsCount: 4, responsesCount: 2 },
  { id: 'r3', reference: 'DEM-2025-0150', title: 'Installation électrique complète', description: 'Installation électrique pour une maison neuve de 4 pièces.', categoryName: 'Électricité', serviceName: 'Installation électrique', cityName: 'Matadi', neighborhoodName: 'Quartier Salongo', budget: { currency: 'USD', min: 200, max: 400 }, status: 'SENT', clientName: 'Vous', createdAt: '2025-11-18', recipientsCount: 5, responsesCount: 1 },
];

export const providerRequests: ServiceRequest[] = [
  { id: 'pr1', reference: 'DEM-2025-0151', title: 'Rénovation facade bâtiment', description: "Rénovation de la facade d'un bâtiment commercial au centre-ville.", categoryName: 'Bâtiment et construction', serviceName: 'Maçonnerie générale', cityName: 'Matadi', neighborhoodName: 'Centre-ville', budget: { currency: 'USD', min: 400, max: 800 }, status: 'SENT', clientName: 'Samuel K.', createdAt: '2025-11-17', recipientsCount: 5, responsesCount: 0, desiredDate: '2025-12-10' },
  { id: 'pr2', reference: 'DEM-2025-0149', title: 'Dalle béton pour garage', description: 'Dalle de béton armé pour un garage de 20m².', categoryName: 'Bâtiment et construction', serviceName: 'Maçonnerie générale', cityName: 'Matadi', neighborhoodName: 'Quartier Likuala', budget: { currency: 'USD', min: 150, max: 300 }, status: 'VIEWED', clientName: 'Esther M.', createdAt: '2025-11-16', recipientsCount: 5, responsesCount: 2 },
  { id: 'pr3', reference: 'DEM-2025-0145', title: 'Réparation mur fissuré', description: 'Mur porteur présentant une fissure à évaluer et réparer.', categoryName: 'Bâtiment et construction', serviceName: 'Maçonnerie générale', cityName: 'Matadi', neighborhoodName: 'Quartier Plateau', status: 'ACCEPTED', clientName: 'Joseph L.', createdAt: '2025-11-12', recipientsCount: 5, responsesCount: 3 },
];

export const clientQuotes: Quote[] = [
  { id: 'q1', reference: 'DEV-2025-0089', requestId: 'r1', requestTitle: "Construction d'un mur de clôture", providerName: 'Jean-Pierre Mvula', clientName: 'Vous', labor: 150, materials: 280, extraFees: 20, total: 450, currency: 'USD', status: 'SENT', expiresAt: '2025-12-01', createdAt: '2025-11-12' },
  { id: 'q2', reference: 'DEV-2025-0087', requestId: 'r1', requestTitle: "Construction d'un mur de clôture", providerName: 'BTP Kongo', clientName: 'Vous', labor: 120, materials: 300, total: 420, currency: 'USD', status: 'ACCEPTED', expiresAt: '2025-11-30', createdAt: '2025-11-11' },
  { id: 'q3', reference: 'DEV-2025-0080', requestId: 'r2', requestTitle: "Réparation d'une fuite d'eau", providerName: 'Antoine Lukusa', clientName: 'Vous', labor: 8000, materials: 7000, total: 15000, currency: 'CDF', status: 'ACCEPTED', expiresAt: '2025-11-05', createdAt: '2025-10-29' },
];

export const providerQuotes: Quote[] = [
  { id: 'pq1', reference: 'DEV-2025-0089', requestId: 'pr2', requestTitle: 'Dalle béton pour garage', providerName: 'Vous', clientName: 'Esther M.', labor: 80, materials: 120, total: 200, currency: 'USD', status: 'SENT', expiresAt: '2025-11-30', createdAt: '2025-11-17' },
  { id: 'pq2', reference: 'DEV-2025-0085', requestId: 'pr3', requestTitle: 'Réparation mur fissuré', providerName: 'Vous', clientName: 'Joseph L.', labor: 60, materials: 40, total: 100, currency: 'USD', status: 'ACCEPTED', expiresAt: '2025-11-25', createdAt: '2025-11-13' },
  { id: 'pq3', reference: 'DEV-2025-0082', requestId: 'pr3', requestTitle: 'Réparation mur fissuré', providerName: 'Vous', clientName: 'Joseph L.', labor: 60, materials: 50, total: 110, currency: 'USD', status: 'REVISION_REQUESTED', expiresAt: '2025-11-24', createdAt: '2025-11-13' },
];

export const jobs: Job[] = [
  { id: 'j1', reference: 'PRE-2025-0041', title: "Construction d'un mur de clôture", providerName: 'Jean-Pierre Mvula', clientName: 'Vous', status: 'IN_PROGRESS', clientConfirmed: false, providerConfirmed: false, startedAt: '2025-11-15', amount: 450, currency: 'USD' },
  { id: 'j2', reference: 'PRE-2025-0038', title: "Réparation d'une fuite d'eau", providerName: 'Antoine Lukusa', clientName: 'Vous', status: 'COMPLETED', clientConfirmed: true, providerConfirmed: true, startedAt: '2025-10-30', completedAt: '2025-11-02', amount: 15000, currency: 'CDF' },
  { id: 'j3', reference: 'PRE-2025-0042', title: 'Réparation mur fissuré', providerName: 'Vous', clientName: 'Joseph L.', status: 'COMPLETION_PENDING', clientConfirmed: true, providerConfirmed: false, startedAt: '2025-11-14', amount: 100, currency: 'USD' },
];

export const reviews: Review[] = [
  { id: 'rv1', authorName: 'Samuel K.', rating: 5, comment: 'Travail soigné et respect des délais. Je recommande vivement.', date: '2025-11-05', jobTitle: "Construction d'un mur de clôture", reply: 'Merci pour votre confiance.' },
  { id: 'rv2', authorName: 'Esther M.', rating: 4, comment: 'Bon travail, quelques jours de retard mais résultat correct.', date: '2025-10-20', jobTitle: 'Dalle béton pour garage' },
  { id: 'rv3', authorName: 'Joseph L.', rating: 5, comment: "Professionnel et à l'écoute.", date: '2025-10-12', jobTitle: 'Réparation mur fissuré' },
];

export const notifications: Notification[] = [
  { id: 'n1', type: 'new_request', title: 'Nouvelle demande reçue', content: 'Rénovation facade bâtiment — Matadi Centre-ville', read: false, createdAt: 'Il y a 2 h', link: '/provider/requests/pr1' },
  { id: 'n2', type: 'quote_accepted', title: 'Devis accepté', content: 'Le client a accepté votre devis DEV-2025-0085', read: false, createdAt: 'Il y a 5 h', link: '/provider/quotes/pq2' },
  { id: 'n3', type: 'new_message', title: 'Nouveau message', content: 'Joseph L. vous a envoyé un message', read: true, createdAt: 'Hier', link: '/provider/messages' },
  { id: 'n4', type: 'completion_pending', title: 'Confirmation de fin de prestation', content: 'Le client a confirmé la fin de PRE-2025-0042. À vous de confirmer.', read: true, createdAt: 'Hier', link: '/provider/jobs/j3' },
  { id: 'n5', type: 'new_review', title: 'Nouvel avis publié', content: 'Samuel K. a laissé un avis 5 étoiles.', read: true, createdAt: 'Il y a 3 j', link: '/provider/reviews' },
];

export const conversations: Conversation[] = [
  { id: 'conv1', participantName: 'Jean-Pierre Mvula', participantRole: 'provider', lastMessage: 'Je peux commencer lundi prochain.', lastMessageAt: '10:32', unread: 2, relatedRequest: 'DEM-2025-0142' },
  { id: 'conv2', participantName: 'Joseph L.', participantRole: 'client', lastMessage: "Merci pour le travail, c'est parfait.", lastMessageAt: 'Hier', unread: 0, relatedRequest: 'DEM-2025-0145' },
  { id: 'conv3', participantName: 'Marie Kabenga', participantRole: 'provider', lastMessage: "Pouvez-vous préciser le type d'installation ?", lastMessageAt: 'Lun', unread: 1, relatedRequest: 'DEM-2025-0150' },
];

export const messages: Message[] = [
  { id: 'm1', conversationId: 'conv1', sender: 'them', text: "Bonjour, j'ai bien reçu votre demande pour le mur de clôture.", sentAt: '09:15' },
  { id: 'm2', conversationId: 'conv1', sender: 'me', text: 'Bonjour, parfait. Êtes-vous disponible prochainement ?', sentAt: '09:20' },
  { id: 'm3', conversationId: 'conv1', sender: 'them', text: 'Oui, je peux passer voir le site demain.', sentAt: '10:30' },
  { id: 'm4', conversationId: 'conv1', sender: 'them', text: 'Je peux commencer lundi prochain.', sentAt: '10:32' },
];

export const payments: Payment[] = [
  { id: 'pay1', reference: 'PAY-2025-0034', user: 'Jean-Pierre Mvula', plan: 'BUSINESS', amount: 30, currency: 'USD', method: 'Mobile Money', status: 'VALIDATED', date: '2025-11-01' },
  { id: 'pay2', reference: 'PAY-2025-0035', user: 'Marie Kabenga', plan: 'PREMIUM', amount: 15, currency: 'USD', method: 'Mobile Money', status: 'PENDING', date: '2025-11-15' },
  { id: 'pay3', reference: 'PAY-2025-0036', user: 'Grâce Mwamba', plan: 'PREMIUM', amount: 15, currency: 'USD', method: 'Espèces', status: 'PENDING', date: '2025-11-17' },
];

export const auditLogs: AuditLog[] = [
  { id: 'a1', actor: 'admin@kongonect.cd', action: 'Validation vérification', target: 'Marie Kabenga', timestamp: '2025-11-18 14:22', ip: '41.243.x.x' },
  { id: 'a2', actor: 'admin@kongonect.cd', action: 'Suspension compte', target: 'user_8f2a...', timestamp: '2025-11-17 09:10', ip: '41.243.x.x' },
  { id: 'a3', actor: 'support@kongonect.cd', action: 'Résolution signalement', target: 'Report #128', timestamp: '2025-11-16 16:45', ip: '41.243.x.x' },
];

export const reports: Report[] = [
  { id: 'rep1', reporter: 'Esther M.', subject: 'Avis inapproprié sur profil', reason: 'Langage injurieux', status: 'OPEN', date: '2025-11-17' },
  { id: 'rep2', reporter: 'Patrick N.', subject: 'Comportement client', reason: 'Harcèlement par messagerie', status: 'IN_REVIEW', date: '2025-11-15' },
  { id: 'rep3', reporter: 'Samuel K.', subject: 'Prestataire injoignable', reason: 'Ne répond plus après acceptation', status: 'RESOLVED', date: '2025-11-10' },
];

export const adminUsers = [
  { id: 'u1', name: 'Admin principal', email: 'admin@kongonect.cd', role: 'SUPER_ADMIN', status: 'active', joinedAt: '2025-06-01' },
  { id: 'u2', name: 'Modérateur 1', email: 'mod@kongonect.cd', role: 'MODERATOR', status: 'active', joinedAt: '2025-08-01' },
  { id: 'u3', name: 'Support 1', email: 'support@kongonect.cd', role: 'SUPPORT', status: 'active', joinedAt: '2025-09-01' },
  { id: 'u4', name: 'Jean-Pierre Mvula', email: 'jpmvula@gmail.com', role: 'USER', status: 'active', joinedAt: '2025-08-12' },
  { id: 'u5', name: 'Marie Kabenga', email: 'marie.k@gmail.com', role: 'USER', status: 'active', joinedAt: '2025-09-03' },
  { id: 'u6', name: 'Patrick Ndombe', email: 'patrick.n@gmail.com', role: 'USER', status: 'suspended', joinedAt: '2025-11-02' },
];

export const verificationRequests = [
  { id: 'v1', provider: 'Antoine Lukusa', profession: 'Plombier sanitaire', submittedAt: '2025-11-10', status: 'PENDING', documents: 2 },
  { id: 'v2', provider: 'Patrick Ndombe', profession: 'Technicien informatique', submittedAt: '2025-11-12', status: 'PENDING', documents: 1 },
  { id: 'v3', provider: 'Marie Kabenga', profession: 'Électricienne', submittedAt: '2025-09-04', status: 'VERIFIED', documents: 3 },
];

export const subscriptionPlans = [
  { id: 'pl1', tier: 'GRATUIT', price: 0, currency: 'USD', period: 'mois', features: ['Profil public', 'Réception de demandes (limité)', 'Messagerie', '1 catégorie'], popular: false, color: 'neutral' },
  { id: 'pl2', tier: 'PREMIUM', price: 15, currency: 'USD', period: 'mois', features: ['Tout du Gratuit', 'Demandes illimitées', 'Portfolio étendu', 'Statistiques avancées', 'Badge prioritaire'], popular: true, color: 'accent' },
  { id: 'pl3', tier: 'BUSINESS', price: 30, currency: 'USD', period: 'mois', features: ['Tout du Premium', 'Profil entreprise', 'Multi-utilisateurs (3)', 'Export de données', 'Support dédié'], popular: false, color: 'primary' },
  { id: 'pl4', tier: 'SPONSORISÉ', price: 50, currency: 'USD', period: 'mois', features: ['Tout du Business', 'Mise en avant recherche', 'Badge Sponsorisé', 'Bannière accueil'], popular: false, color: 'warning' },
];

export const formatPrice = (amount: number, currency: 'CDF' | 'USD') =>
  `${Math.round(currency === 'USD' ? amount * 2800 : amount).toLocaleString('fr-FR')} FC`;
