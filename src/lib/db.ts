import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

// Initialize PrismaClient with global caching to prevent multiple connections in hot-reloading dev environments
const globalForPrisma = global as unknown as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

const FALLBACK_FILE_PATH = path.join(process.cwd(), "db-fallback.json");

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

/**
 * Robust JSON-file based fallback storage engine to ensure persistence
 * across local developer environments where PostgreSQL is not yet configured.
 */
class FallbackDbStore {
  private data: { users: User[]; posts: Post[] } = { users: [], posts: [] };

  constructor() {
    this.load();
    if (this.data.users.length === 0) {
      this.seed();
    }
  }

  private load() {
    try {
      if (fs.existsSync(FALLBACK_FILE_PATH)) {
        const fileContent = fs.readFileSync(FALLBACK_FILE_PATH, "utf8");
        const parsed = JSON.parse(fileContent);
        this.data = {
          users: (parsed.users || []).map((u: any) => ({
            ...u,
            createdAt: new Date(u.createdAt)
          })),
          posts: (parsed.posts || []).map((p: any) => ({
            ...p,
            createdAt: new Date(p.createdAt)
          })),
        };
      }
    } catch (e) {
      console.error("[UniConnect Local DB]: Failed to load database file, using empty memory store.", e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(FALLBACK_FILE_PATH, JSON.stringify(this.data, null, 2), "utf8");
    } catch (e) {
      console.error("[UniConnect Local DB]: Failed to write database file to storage.", e);
    }
  }

  private seed() {
    console.log("[UniConnect Local DB]: Seeding initial student data for fallback store...");
    const seedUsers: User[] = [
      {
        id: "u-1",
        name: "Alex Rivera",
        email: "alex@university.edu",
        passwordHash: "mockpassword", // Backwards compatibility enabled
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

    const seedPosts: Post[] = [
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

    this.data = { users: seedUsers, posts: seedPosts };
    this.save();
  }

  getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
  }

  createUser(user: Omit<User, "id" | "createdAt">): User {
    const newUser: User = {
      ...user,
      id: `u-${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  getPosts(): Post[] {
    return [...this.data.posts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  createPost(userId: string, content: string): Post | null {
    const user = this.data.users.find((u) => u.id === userId);
    if (!user) return null;

    const newPost: Post = {
      id: `p-${Math.random().toString(36).substring(2, 11)}`,
      userId,
      userName: user.name,
      userAvatar: user.avatarUrl,
      userCollege: user.college,
      content,
      likes: 0,
      commentsCount: 0,
      createdAt: new Date(),
    };

    this.data.posts.unshift(newPost);
    this.save();
    return newPost;
  }

  likePost(postId: string): Post | null {
    const post = this.data.posts.find((p) => p.id === postId);

    if (!post) return null;

    post.likes += 1;

    this.save();

    return post;
  }
}

const fallbackDb = new FallbackDbStore();

/**
 * dbService acts as the abstraction layer for database activities.
 * It will try querying the PostgreSQL server using Prisma Client.
 * If the connection fails, it catches the error, outputs a warn message, and falls back to fallbackDb.
 */
export const dbService = {
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
        include: { profile: true },
      });

      if (!user) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash: user.passwordHash,
        avatarUrl: user.avatarUrl || undefined,
        college: user.profile?.college || undefined,
        major: user.profile?.major || undefined,
        bio: user.profile?.bio || undefined,
        createdAt: user.createdAt,
      };
    } catch (error) {
      console.warn(
        "[UniConnect DB Warning]: PostgreSQL connection query failed in getUserByEmail. Checking local persistent fallback store."
      );
      return fallbackDb.getUserByEmail(email) || null;
    }
  },

  async createUser(userData: Omit<User, "id" | "createdAt">): Promise<User> {
    try {
      const createdUser = await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email.toLowerCase().trim(),
          passwordHash: userData.passwordHash,
          avatarUrl: userData.avatarUrl,
          profile: {
            create: {
              college: userData.college || "Unknown College",
              major: userData.major,
              bio: userData.bio,
            },
          },
        },
        include: { profile: true },
      });

      return {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        passwordHash: createdUser.passwordHash,
        avatarUrl: createdUser.avatarUrl || undefined,
        college: createdUser.profile?.college || undefined,
        major: createdUser.profile?.major || undefined,
        bio: createdUser.profile?.bio || undefined,
        createdAt: createdUser.createdAt,
      };
    } catch (error) {
      console.warn(
        "[UniConnect DB Warning]: PostgreSQL connection write failed in createUser. Writing to local persistent fallback store."
      );
      return fallbackDb.createUser(userData);
    }
  },

  async getPosts(): Promise<Post[]> {
    try {
      const posts = await prisma.post.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            include: { profile: true },
          },
        },
      });

      return posts.map((post) => ({
        id: post.id,
        userId: post.userId,
        userName: post.user.name,
        userAvatar: post.user.avatarUrl || undefined,
        userCollege: post.user.profile?.college || undefined,
        content: post.content,
        likes: post.likes,
        commentsCount: 0,
        createdAt: post.createdAt,
      }));
    } catch (error) {
      console.warn(
        "[UniConnect DB Warning]: PostgreSQL connection query failed in getPosts. Returning from local persistent fallback store."
      );
      return fallbackDb.getPosts();
    }
  },

  async createPost(userId: string, content: string): Promise<Post | null> {
    try {
      const post = await prisma.post.create({
        data: {
          userId,
          content,
        },
        include: {
          user: {
            include: { profile: true },
          },
        },
      });

      return {
        id: post.id,
        userId: post.userId,
        userName: post.user.name,
        userAvatar: post.user.avatarUrl || undefined,
        userCollege: post.user.profile?.college || undefined,
        content: post.content,
        likes: post.likes,
        commentsCount: 0,
        createdAt: post.createdAt,
      };
    } catch (error) {
      console.warn(
        "[UniConnect DB Warning]: PostgreSQL connection write failed in createPost. Saving to local persistent fallback store."
      );
      return fallbackDb.createPost(userId, content);
    }
  },

  async likePost(postId: string): Promise<Post | null> {
    try {
      const updatedPost = await prisma.post.update({
        where: { id: postId },
        data: {
          likes: {
            increment: 1,
          },
        },
        include: {
          user: {
            include: { profile: true },
          },
        },
      });

      return {
        id: updatedPost.id,
        userId: updatedPost.userId,
        userName: updatedPost.user.name,
        userAvatar: updatedPost.user.avatarUrl || undefined,
        userCollege: updatedPost.user.profile?.college || undefined,
        content: updatedPost.content,
        likes: updatedPost.likes,
        commentsCount: 0,
        createdAt: updatedPost.createdAt,
      };
    } catch (error) {
      console.warn(
        "[UniConnect DB Warning]: PostgreSQL connection write failed in likePost. Falling back to local persistent store."
      );
      return fallbackDb.likePost(postId);
    }
  },
};

// Deprecated mock export for backwards compatibility matching old files
export const db = fallbackDb;
