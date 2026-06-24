// src/data/roles.js
export const ROLE_CATEGORIES = {
  LEADERSHIP: 'Leadership',
  ACADEMIC: 'Academic',
  CLUBS: 'Clubs & Committees',
  OPERATIONS: 'Operations',
}

export const ROLES = [
  // ============================================
  // 1. PRINCIPAL
  // ============================================
  {
    id: 'principal',
    name: 'Principal',
    category: ROLE_CATEGORIES.LEADERSHIP,
    icon: 'crown',
    summary: 'Oversees educational activities, resource management, and community coordination.',
    responsibilities: [
      'Supervise and coordinate educational activities and school administration',
      'Prepare, implement, and monitor annual plans and budgets',
      'Strengthen relationships and cooperation with government bodies and the community',
      'Supervise and coordinate educational activities across all grade levels',
      'Organize regular training programs for teachers and provide professional support',
      'Support struggling students and ensure equal educational opportunities for all learners',
      'Manage educational resources (classrooms, equipment, and ICT facilities)',
      'Establish strategies for proper utilization of school resources',
      'Prepare income and expenditure budgets properly and submit reports',
      'Ensure transparency, quality, and accountability in administration',
      'Strengthen relationships and cooperation with parents, the community, and stakeholders',
      'Encourage community participation in school activities and development programs',
      'Facilitate effective communication between the school and the community',
    ],
    canCreateAccounts: true,
  },

  // ============================================
  // 2. VICE PRINCIPAL
  // ============================================
  {
    id: 'vice-principal',
    name: 'Vice Principal',
    category: ROLE_CATEGORIES.LEADERSHIP,
    icon: 'shield-star',
    summary: 'Supports academic management, daily supervision, resolves issues.',
    responsibilities: [
      'Support academic management and leadership',
      'Conduct day-to-day supervision and coordinate teachers',
      'Resolve issues raised by students and teachers',
      'Participate in coordination across all school committees',
    ],
  },

  // ============================================
  // 3. SCHOOL COORDINATOR
  // ============================================
  {
    id: 'school-coordinator',
    name: 'School Coordinator',
    category: ROLE_CATEGORIES.LEADERSHIP,
    icon: 'compass',
    summary: 'Coordinates programs, organizes training, strengthens communication.',
    responsibilities: [
      'Coordinate the academic calendar and committee programs',
      'Organize staff training, meetings, and preparation sessions',
      'Strengthen communication between school committees',
      'Provide technical support and operational guidance',
    ],
  },

  // ============================================
  // 4. TEACHERS' ASSOCIATION
  // ============================================
  {
    id: 'teachers-association',
    name: "Teachers' Association",
    category: ROLE_CATEGORIES.ACADEMIC,
    icon: 'users',
    summary: 'Represents teachers, organizes meetings and training.',
    responsibilities: [
      'Represent and advocate for teacher interests',
      'Organize meetings and training sessions for teachers',
      'Encourage teacher participation and unity',
      'Discuss working conditions and workplace concerns',
    ],
  },

  // ============================================
  // 5. DEPARTMENT HEADS
  // ============================================
  {
    id: 'department-heads',
    name: 'Department Heads',
    category: ROLE_CATEGORIES.ACADEMIC,
    icon: 'layers',
    summary: 'Manages curriculum, supports teachers, conducts research.',
    responsibilities: [
      'Prepare and monitor the department curriculum/program',
      'Support teachers within their department',
      'Conduct research and academic improvement initiatives',
      'Coordinate cross-department academic work',
    ],
  },

  // ============================================
  // 6. GIRLS' CLUB
  // ============================================
  {
    id: 'girls-club',
    name: "Girls' Club",
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'sparkle',
    summary: "Empowers girls, addresses girls' issues, builds confidence.",
    responsibilities: [
      'Encourage participation of girls in education',
      "Address issues girls face at school",
      'Organize training and discussions focused on girls',
      "Strengthen girls' social skills and confidence",
    ],
  },

  // ============================================
  // 7. STUDENT COUNCIL
  // ============================================
  {
    id: 'student-council',
    name: 'Student Council',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'megaphone',
    summary: 'Represents students, organizes student activities.',
    responsibilities: [
      'Represent students and present their ideas and concerns',
      'Coordinate student group activities',
      'Report student issues to school leadership',
      'Encourage student participation and leadership',
    ],
  },

  // ============================================
  // 8. MINI-MEDIA CLUB
  // ============================================
  {
    id: 'mini-media-club',
    name: 'Mini-media Club',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'radio',
    summary: 'Shares information, produces school radio programs.',
    responsibilities: [
      'Broadcast academic, social, and cultural information',
      'Prepare school radio programs',
      'Train students in writing, reading, and presentation skills',
      'Build awareness and engagement across the school community',
    ],
  },

  // ============================================
  // 9. ENVIRONMENTAL CLUB
  // ============================================
  {
    id: 'environmental-club',
    name: 'Environmental Club',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'leaf',
    summary: 'Cleans and protects the school environment.',
    responsibilities: [
      'Clean and protect the school environment',
      'Conduct research and awareness on environmental issues',
      'Organize environment day and greening activities',
      'Train students on environmental care',
    ],
  },

  // ============================================
  // 10. WEEKLY CLASS MONITOR
  // ============================================
  {
    id: 'weekly-class-monitor',
    name: 'Weekly Class Monitor',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'calendar-check',
    summary: 'Manages class activities, maintains communication.',
    responsibilities: [
      'Supervise and coordinate class activities for the week',
      'Maintain communication between students and teachers',
      'Report classroom issues through the proper channel',
      'Submit a weekly activity report',
    ],
  },

  // ============================================
  // 11. SCIENCE & TECH CLUB
  // ============================================
  {
    id: 'science-tech-club',
    name: 'Science & Tech Club',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'flask',
    summary: 'Encourages science exploration, organizes exhibitions.',
    responsibilities: [
      'Encourage student exploration in science and experimentation',
      'Organize science and technology exhibitions',
      'Train students in research and presentation skills',
      'Encourage participation in technology and innovation',
    ],
  },

  // ============================================
  // 12. ANTI-CORRUPTION CLUB
  // ============================================
  {
    id: 'anti-corruption-club',
    name: 'Anti-Corruption Club',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'scale',
    summary: 'Raises awareness about integrity and ethics.',
    responsibilities: [
      'Raise awareness about corruption and its risks',
      'Organize training and discussion on integrity and ethics',
      'Train students on rule of law and accountability',
      'Promote discipline and good conduct in the school community',
    ],
  },

  // ============================================
  // 13. KNOW YOUR COMMUNITY
  // ============================================
  {
    id: 'know-your-community',
    name: 'Know Your Community',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'map-pin',
    summary: 'Creates awareness about community and culture.',
    responsibilities: [
      'Build student awareness of their community and culture',
      "Conduct research on the community's history",
      'Strengthen ties between the school and the community',
      'Organize writing and presentation programs',
    ],
  },

  // ============================================
  // 14. READING CLUB
  // ============================================
  {
    id: 'reading-club',
    name: 'Reading Club',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'book-open',
    summary: 'Promotes reading, organizes book discussions.',
    responsibilities: [
      'Encourage student participation in the library',
      'Select, prepare, and circulate books',
      'Create opportunities for reading and analysis training',
      'Organize reading programs and book discussions',
    ],
  },

  // ============================================
  // 15. SPORTS CLUB
  // ============================================
  {
    id: 'sports-club',
    name: 'Sports Club',
    category: ROLE_CATEGORIES.CLUBS,
    icon: 'trophy',
    summary: 'Organizes sports activities, promotes health.',
    responsibilities: [
      'Encourage student participation in sports',
      'Organize training and sports competitions',
      'Focus on physical health and fitness',
      "Coordinate the school's sports teams and associations",
    ],
  },

  // ============================================
  // 16. SCHOOL SECURITY
  // ============================================
  {
    id: 'school-security',
    name: 'School Security',
    category: ROLE_CATEGORIES.OPERATIONS,
    icon: 'shield',
    summary: 'Ensures school safety, manages entry/exit.',
    responsibilities: [
      'Protect school safety and prevent unauthorized entry',
      'Control and manage entry and exit logs',
      'Manage and respond to safety or disturbance incidents',
      'Support leadership during special events and report incidents',
    ],
  },

  // ============================================
  // 17. FINANCE OFFICER
  // ============================================
  {
    id: 'finance-officer',
    name: 'Finance Officer',
    category: ROLE_CATEGORIES.OPERATIONS,
    icon: 'wallet',
    summary: 'Manages finances, prepares reports, maintains records.',
    responsibilities: [
      'Properly control recorded income and expenditure',
      'Maintain income & expenditure records',
      'Prepare monthly, annual, and special-program financial reports',
      'Maintain financial records and supporting documents securely',
    ],
  },
]

// ============================================
// HELPER FUNCTIONS
// ============================================

export const getRoleById = (id) => ROLES.find((r) => r.id === id)

export const getRolesByCategory = () => {
  const grouped = {}
  Object.values(ROLE_CATEGORIES).forEach((cat) => (grouped[cat] = []))
  ROLES.forEach((role) => grouped[role.category].push(role))
  return grouped
}

// Roles that can be assigned (all except Principal)
export const ASSIGNABLE_ROLES = ROLES.filter((r) => r.id !== 'principal')