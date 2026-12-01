export const subjects = [
  {
    id: "science",
    name: "Science",
    description: "Physics, school science & space exploration",
    levels: ["Junior", "Senior", "General"],
  },
  {
    id: "english",
    name: "English",
    description: "English for learning and everyday life",
    levels: ["Junior", "Senior", "General"],
  },
];

export const courses = [
  {
    id: "science-junior-sciences",
    category: "Science",
    level: "Junior",
    title: "Junior School Sciences",
    description:
      "Build a strong foundation in science through step-by-step lessons in physics, chemistry, and biology.",
    duration: "School science",
    accent: "science",
    image: "/img-vid/junior-school-sciences.svg",
  },
  {
    id: "science-senior-physics",
    category: "Science",
    level: "Senior",
    title: "Senior School Physics",
    description:
      "Learn structured problem-solving strategies, from mechanics to modern physics.",
    duration: "Physics",
    accent: "physics",
    image: "/img-vid/senior-school-physics.svg",
  },
  {
    id: "science-astrophysics",
    category: "Science",
    level: "General",
    title: "Astrophysics",
    description:
      "Explore stars, galaxies, and the universe through accessible scientific perspectives.",
    duration: "Space science",
    accent: "space",
    video: "/media/Universe-Cinematic.mp4",
  },
  {
    id: "science-astronautics",
    category: "Science",
    level: "General",
    title: "Astronautic Engineering",
    description:
      "Discover the principles behind rockets, spacecraft, and human spaceflight.",
    duration: "Space engineering",
    accent: "rocket",
    video: "/media/Starship-Cinematic.mp4",
  },
  {
    id: "english-school",
    category: "English",
    level: "Junior / Senior",
    title: "Junior / Senior School English",
    description:
      "Improve grammar, vocabulary, reading, and writing with practice designed for school.",
    duration: "School English",
    accent: "english",
    image: "/img-vid/school-english.svg",
  },
  {
    id: "english-toefl-ielts",
    category: "English",
    level: "Senior",
    title: "TOEFL / IELTS Practice",
    description:
      "Practice listening, reading, writing, and speaking strategies for English proficiency tests.",
    duration: "Test preparation",
    accent: "english",
    image: "/img-vid/toefl-ielts-practice.svg",
  },
  {
    id: "english-conversation",
    category: "English",
    level: "General",
    title: "Daily Conversation",
    description:
      "Practice everyday conversations to speak more fluently, confidently, and naturally.",
    duration: "Conversation",
    accent: "english",
    image: "/img-vid/daily-conversation.svg",
  },
  {
    id: "english-academic-business",
    category: "English",
    level: "General",
    title: "Academic & Business Conversation",
    description:
      "Communicate ideas clearly in academic and professional settings.",
    duration: "Conversation",
    accent: "english",
    image: "/img-vid/academic-business-conversation.svg",
  },
];

export const getSubject = (id) => subjects.find((subject) => subject.id === id);
