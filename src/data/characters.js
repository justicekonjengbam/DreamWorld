export const XP_PER_DREAM_LEVEL = 108

export const getDreamProgress = (points = 0) => {
  const totalXp = Math.max(0, parseInt(points, 10) || 0)
  const dreamLevel = Math.floor(totalXp / XP_PER_DREAM_LEVEL)
  const currentXp = totalXp % XP_PER_DREAM_LEVEL
  const progressPercent = (currentXp / XP_PER_DREAM_LEVEL) * 100
  const xpToNextLevel = XP_PER_DREAM_LEVEL - currentXp
  return { totalXp, dreamLevel, currentXp, progressPercent, xpToNextLevel }
}

// Legacy role ID aliases for smooth migration to the 9 one-word core roles
export const ROLE_ALIASES = {
  florist: 'cultivator',
  ranger: 'guardian'
}

export const resolveRoleId = (roleId) => {
  if (!roleId) return ''
  return ROLE_ALIASES[roleId] || roleId
}

// Character Roles/Categories (9 mutually exclusive, one-word identities)
export const roles = [
  {
    id: 'builder',
    name: 'Builders',
    singular: 'Builder',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232729/roles/u9l6ohqrqlljnz4fivzk.png',
    description: 'Shapes the physical and digital world—from architecture and living spaces to tools, engineering, and software.',
    color: 'linear-gradient(135deg, #667eea, #764ba2)',
    includes: ['Architect', 'Structural Designer', 'Carpenter', 'Engineer', 'Software Developer', 'Tech Maker', 'Inventor'],
    traits: [
      'Architectural & Spatial Design',
      'Practical Construction',
      'Tech & Coding Craft',
      'Systems Engineering',
      'Learn-by-Building'
    ],
    philosophy: 'Builders turn imagination into lasting form. Whether drafting living architecture or writing open tools, they build the foundations DreamWorld stands on.'
  },
  {
    id: 'cultivator',
    name: 'Cultivators',
    singular: 'Cultivator',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232739/roles/umttasep3o0z2ft7mgo1.png',
    description: 'Tends the living earth—growing food, nurturing gardens and flowers, and protecting natural ecosystems.',
    color: 'linear-gradient(135deg, #2E7D32, #66BB6A)',
    includes: ['Farmer', 'Gardener', 'Florist', 'Botanist', 'Herbalist', 'Permaculture Grower', 'Eco-Steward'],
    traits: [
      'Farming & Food Growing',
      'Gardening & Floristry',
      'Soil & Plant Wisdom',
      'Sustainable Living',
      'Nature Stewardship'
    ],
    philosophy: 'Cultivators know that every thriving world begins in the soil. Through patience, care, and respect for nature, they keep life blooming.'
  },
  {
    id: 'culinarian',
    name: 'Culinarians',
    singular: 'Culinarian',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232746/roles/uroyvqj280qrksxqs4ig.png',
    description: 'Nourishes the community through culinary craft—cooking, baking, pastry arts, and mindful nourishment.',
    color: 'linear-gradient(135deg, #F7971E, #FFD200)',
    includes: ['Baker', 'Cook', 'Chef', 'Cake & Pastry Artist', 'Barista', 'Nutrition Crafter'],
    traits: [
      'Baking & Pastry Arts',
      'Everyday & Festive Cooking',
      'Flavor Craftsmanship',
      'Warm Hospitality',
      'Mindful Nourishment'
    ],
    philosophy: 'Culinarians bring people together around the table. From warm bread to celebratory cakes and wholesome meals, they turn simple ingredients into shared joy.'
  },
  {
    id: 'artist',
    name: 'Artists',
    singular: 'Artist',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232759/roles/jcn6pfjw8smzqje4vdbi.png',
    description: 'Expresses the soul of DreamWorld through visual art, fashion, tailoring, music, photography, and storytelling.',
    color: 'linear-gradient(135deg, #FA8BFF, #2BD2FF)',
    includes: ['Visual Artist', 'Illustrator', 'Painter', 'Fashion Designer', 'Tailor', 'Musician', 'Photographer', 'Writer'],
    traits: [
      'Visual & Fine Art',
      'Fashion & Tailoring',
      'Music & Soundcraft',
      'Photography & Design',
      'Creative Storytelling'
    ],
    philosophy: 'Artists weave beauty and meaning into everything people see, wear, and hear. From canvas and melody to fabric and thread, they make the world feel alive.'
  },
  {
    id: 'scholar',
    name: 'Scholars',
    singular: 'Scholar',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232773/roles/usrjvbtq78clqyarmjmz.png',
    description: 'Explores, simplifies, and shares knowledge—turning complex ideas into clear lessons for everyone.',
    color: 'linear-gradient(135deg, #f093fb, #f5576c)',
    includes: ['Teacher', 'Mentor', 'Researcher', 'Librarian', 'Study Guide', 'Philosopher'],
    traits: [
      'Knowledge Simplification',
      'Teaching & Mentorship',
      'Deep Research',
      'Resource Curation',
      'Collaborative Learning'
    ],
    philosophy: 'Scholars believe wisdom grows when shared openly. They illuminate tough ideas and help every dreamer keep learning.'
  },
  {
    id: 'healer',
    name: 'Healers',
    singular: 'Healer',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232777/roles/ukvukzbrevmy8wx6nr2g.png',
    description: 'Supports wellbeing, rest, emotional balance, and steady mindset habits so dreamers can grow sustainably.',
    color: 'linear-gradient(135deg, #A8E6CF, #56CCF2)',
    includes: ['Wellness Guide', 'Mindset Coach', 'Habit Mentor', 'Counselor', 'Caregiver', 'Recovery Guide'],
    traits: [
      'Mental & Emotional Care',
      'Healthy Routines',
      'Rest & Recovery',
      'Confidence Building',
      'Compassionate Support'
    ],
    philosophy: 'Healers remind us that sustainable growth requires care and balance. They help people restore their energy and move forward with calm strength.'
  },
  {
    id: 'athlete',
    name: 'Athletes',
    singular: 'Athlete',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232781/roles/fgho0qmxuqenw51mad6t.png',
    description: 'Cultivates physical strength, discipline, agility, and teamwork through sports and mindful movement.',
    color: 'linear-gradient(135deg, #FF6F61, #C33764)',
    includes: ['Athlete', 'Sports Coach', 'Fitness Trainer', 'Runner', 'Martial Artist', 'Dancer'],
    traits: [
      'Physical Excellence',
      'Daily Discipline',
      'Team Synergy',
      'Movement Mastery',
      'Resilient Mindset'
    ],
    philosophy: 'Athletes show that body and mind sharpen each other. Through practice, teamwork, and grit, they turn effort into momentum.'
  },
  {
    id: 'guardian',
    name: 'Guardians',
    singular: 'Guardian',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232784/roles/a45yqdpt4ph8xtgpyhzi.png',
    description: 'Guides community harmony, organizes gatherings, coordinates quests, and stewards shared systems.',
    color: 'linear-gradient(135deg, #FFD700, #4CA1AF)',
    includes: ['Community Leader', 'Event Host', 'Mediator', 'Quest Coordinator', 'Field Ranger', 'Systems Steward'],
    traits: [
      'Community Stewardship',
      'Event & Quest Coordination',
      'Conflict Mediation',
      'Civic Leadership',
      'Field Action'
    ],
    philosophy: 'Guardians hold the space where everyone else can thrive. They connect people, organize action, and protect the spirit of cooperation.'
  },
  {
    id: 'antagonist',
    name: 'Antagonists',
    singular: 'Antagonist',
    image: 'https://res.cloudinary.com/dkaqsjodz/image/upload/v1796232786/roles/ev14fdfljpjbydzdrrsr.png',
    description: 'Crafts playful challenges, puzzles, and fair-play rivalries during events to test strategy, creativity, and teamwork.',
    color: 'linear-gradient(135deg, #FF4D6D, #7B2CBF)',
    includes: ['Challenge Designer', 'Game Master', 'Event Rival', 'Strategist', 'Puzzle Maker'],
    traits: [
      'Challenge Design',
      'Fair-Play Rivalry',
      'Strategy & Puzzles',
      'Improv & Storytelling',
      'Event Energy'
    ],
    philosophy: 'Antagonists are the spark that turns routine events into memorable stories—pushing everyone to grow through respectful, exciting challenges.'
  }
]

export const ROLE_SPECIALTIES = roles.reduce((acc, role) => {
  acc[role.id] = role.includes
  return acc
}, {
  florist: ['Farmer', 'Gardener', 'Florist', 'Botanist', 'Herbalist', 'Permaculture Grower', 'Eco-Steward'],
  ranger: ['Community Leader', 'Event Host', 'Mediator', 'Quest Coordinator', 'Field Ranger', 'Systems Steward']
})


// Creator/Founder (Special - Not part of regular roles)
export const creator = {
  id: 'creator-justice',
  name: 'Justice Konjengbam',
  title: 'Creator & Founder of DreamWorld',
  role: 'creator',
  avatar: '/Creator.png',
  coverImage: 'linear-gradient(135deg, #FFD700, #4CA1AF, #1D2671)',
  bio: 'The visionary behind A Beautiful Dream and DreamWorld. Working as Project Assistant at IIT Dharwad in CSC, Justice created this universe to blend education, community, and wonder.',
  fullBio: 'Justice Konjengbam is the mind and heart behind DreamWorld. From the halls of IIT Dharwad to building digital universes, Justice believes in the power of learning together, creating together, and making the world better one quest at a time. This platform is a manifestation of that dream—a space where nature, technology, and community converge.',
  achievements: [
    'Founded A Beautiful Dream project',
    'Created DreamWorld universe and community',
    'Project Assistant at IIT Dharwad CSC',
    'Building bridges between education and technology'
  ],
  vision: 'To create a world where everyone has the opportunity to learn, grow, and contribute to something beautiful. Where technology serves humanity, and community thrives through shared purpose.',
  location: 'Puducherry, India',
  themes: ['Vision', 'Community', 'Technology', 'Education', 'Innovation'],
  socials: {
    youtube: 'https://youtube.com/@dreamworld',
    facebook: 'https://facebook.com/dreamworld',
    twitter: 'https://twitter.com/dreamworld',
    linkedin: 'https://linkedin.com/in/justicekonjengbam'
  },
  joinedDate: '2025-01-01',
  isCreator: true
}


// Individual Characters/Members
export const characters = [
  {
    id: 'Florist-001',
    name: 'Priyaluxmi Konjengbam',
    role: 'cultivator',
    title: 'Lead Florist',
    avatar: '/Priyaluxmi.png',
    coverImage: '/Priyaluxmi1.png',
    bio: 'Early members of DreamWorld. Helps in bringing flowers and colours into the Dream World',
    themes: ['Education', 'Peace', 'Flowers'],
    socials: {
      twitter: 'https://twitter.com/alexrivers',
      github: 'https://github.com/alexrivers'
    },
    joinedDate: '2025-01-01'
  },
  {
    id: 'athlete-001',
    name: 'Shankerson',
    role: 'athlete',
    title: 'Player',
    avatar: '/Shankerson.png',
    coverImage: '/Shankerson1.png',
    bio: 'I turn drills into quests and sweat into progress.Fitness • Basketball • Teamwork • Growth',
    themes: ['Basketball', 'Coaching', 'Discipline'],
    socials: {
      instagram: 'https://instagram.com/mayagarden',
      website: 'https://mayagarden.com'
    },
    joinedDate: '2025-02-15'
  },
  {
    id: 'antagonist-001',
    name: 'Vincent Law',
    role: 'antagonist',
    title: 'Event Rival & Challenge Master',
    avatar: '/Bicky.png',
    coverImage: '/Bicky1.png',
    bio: 'The playful opposition of DreamWorld—designs twists, rival quests, and mind-games that make events thrilling while staying fair and safe.',
    themes: ['Challenge Design', 'Strategy', 'Mischief (Fair Play)', 'Roleplay', 'Event Hype'],
    socials: {
      instagram: 'https://instagram.com/jordanbloom',
      youtube: 'https://youtube.com/jordanbloom'
    },
    joinedDate: '2025-03-20'
  },
  {
    id: 'artist-002',
    name: 'Bidyashwori',
    role: 'culinarian',
    title: 'Cake Artist & Baker',
    avatar: '/Bidya1.png',
    coverImage: '/BidyaBackground.png',
    bio: 'I bake stories you can taste, DreamWorld Cake Artist, turning simple ingredients into little moments of magic',
    themes: ['Cakes', 'Cookies', 'sweets'],
    socials: {
      youtube: 'https://youtube.com/chrissummit',
      twitter: 'https://twitter.com/chrissummit'
    },
    joinedDate: '2025-02-01'
  },
  {
    id: 'healer-001',
    name: 'Dhanaluxmi Konjengbam',
    role: 'healer',
    title: 'DreamWorld Healer',
    avatar: '/Mache.png',
    coverImage: '/MacheBackground.png',
    bio: 'I help DreamWorld members reset, recover, and keep going—softly and steadily. Sleep, mindset, and healthy habits made simple. Small steps, real change.',
    themes: ['Fitness', 'Wellness', 'Habit Building'],
    socials: {
      instagram: 'https://instagram.com/samvictory',
      website: 'https://samvictory.fit'
    },
    joinedDate: '2025-04-10'
  }
]


// Helper function to get characters by role
export const getCharactersByRole = (roleId) => {
  const targetId = resolveRoleId(roleId)
  return characters.filter(char => resolveRoleId(char.role) === targetId)
}


// Helper function to get role by id
export const getRoleById = (roleId) => {
  const targetId = resolveRoleId(roleId)
  return roles.find(role => role.id === targetId) || roles.find(role => role.id === roleId)
}


// Helper function to add new character with photo AND cover
export const addNewCharacter = (characterData) => {
  const newCharacter = {
    id: `${characterData.role}-${Date.now()}`,
    name: characterData.name,
    role: characterData.role,
    title: characterData.title || 'Member',
    avatar: characterData.avatar || '/photo1.png',
    coverImage: characterData.coverImage || '/default-cover.png', // ADD THIS
    bio: characterData.bio || '',
    themes: characterData.themes || [],
    socials: characterData.socials || {},
    joinedDate: new Date().toISOString().split('T')[0]
  }
  
  characters.push(newCharacter)
  return newCharacter
}

// Helper function to update character cover image
export const updateCharacterCover = (characterId, coverUrl) => {
  const character = characters.find(char => char.id === characterId)
  if (character) {
    character.coverImage = coverUrl
    return true
  }
  return false
}
