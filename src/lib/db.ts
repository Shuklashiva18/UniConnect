/**
 * UniConnect Database Access layer
 * 
 * Production Note:
 * For a real production app, you would integrate a PostgreSQL client like Prisma or Knex.
 * To make this repository immediately functional and beginner-friendly, we provide a robust,
 * in-memory mock database that conforms to standard user and post models, alongside PostgreSQL integration guidelines.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  college?: string;
  major?: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: Date;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userCollege?: string;
  content: string;
  likes: number;
  commentsCount: number;
  createdAt: Date;
}

// In-Memory Database store for development fallback
class MockDatabase {
  users: Map<string, User> = new Map();
  posts: Post[] = [];

  constructor() {
    // Seed some initial data for visual excellence
    const seedUsers = [
      {
        id: "u-1",
        name: "Alex Rivera",
        email: "alex@university.edu",
        passwordHash: "mockpassword",
        college: "Tech University",
        major: "Computer Science",
        bio: "AI enthusiast and web developer. Looking for study partners for Algorithms next semester!",
        avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
        createdAt: new Date(),
      },
      {
        id: "u-2",
        name: "Sarah Chen",
        email: "sarah@university.edu",
        passwordHash: "mockpassword",
        college: "Tech University",
        major: "Bioengineering",
        bio: "President of the BioTech Society. Researching genomic sequence structures.",
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        createdAt: new Date(),
      },
    ];

    seedUsers.forEach(u => this.users.set(u.email, u));

    this.posts = [
      {
        id: "p-1",
        userId: "u-2",
        userName: "Sarah Chen",
        userAvatar: seedUsers[1].avatarUrl,
        userCollege: "Tech University",
        content: "Excited to announce that the BioTech Society is hosting a workshop on DNA sequence alignment this Friday at 4 PM in Lab C! Everyone is welcome, no experience needed.",
        likes: 24,
        commentsCount: 5,
        createdAt: new Date(Date.now() - 3600000 * 2), // 2 hours ago
      },
      {
        id: "p-2",
        userId: "u-1",
        userName: "Alex Rivera",
        userAvatar: seedUsers[0].avatarUrl,
        userCollege: "Tech University",
        content: "Working on a Next.js group project for the software design class. Looking for one more frontend designer to join our squad. Ping me if you're interested!",
        likes: 12,
        commentsCount: 2,
        createdAt: new Date(Date.now() - 3600000 * 5), // 5 hours ago
      },
    ];
  }

  getUserByEmail(email: string): User | undefined {
    return this.users.get(email.toLowerCase().trim());
  }

  createUser(user: Omit<User, "id" | "createdAt">): User {
    const newUser: User = {
      ...user,
      id: `u-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    };
    this.users.set(newUser.email.toLowerCase().trim(), newUser);
    return newUser;
  }

  getPosts(): Post[] {
    return [...this.posts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  createPost(userId: string, content: string): Post | null {
    // Find the user to append profile info to post
    let user: User | undefined;
    for (const u of this.users.values()) {
      if (u.id === userId) {
        user = u;
        break;
      }
    }

    if (!user) return null;

    const newPost: Post = {
      id: `p-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userName: user.name,
      userAvatar: user.avatarUrl,
      userCollege: user.college,
      content,
      likes: 0,
      commentsCount: 0,
      createdAt: new Date(),
    };

    this.posts.unshift(newPost);
    return newPost;
  }
}

// Global caching for development to avoid refreshing the store on hot reloads
const globalForDb = global as unknown as { db: MockDatabase };
export const db = globalForDb.db || new MockDatabase();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;

/**
 * --- HOW TO CONNECT POSTGRESQL (PRISMA) ---
 * 
 * 1. Install Prisma packages:
 *    npm install @prisma/client
 *    npm install -D prisma
 * 
 * 2. Setup schema file (prisma/schema.prisma) and run migrations:
 *    npx prisma db push
 * 
 * 3. Replace this file's export with PrismaClient:
 * 
 *    import { PrismaClient } from '@prisma/client';
 * 
 *    const globalForPrisma = global as unknown { prisma: PrismaClient };
 *    export const prisma = globalForPrisma.prisma || new PrismaClient();
 *    if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
 */
