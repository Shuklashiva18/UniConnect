import { NextResponse } from "next/server";
import { dbService } from "@/lib/db";
import { hashPassword, signToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, college, major } = body;

    // Simple validation
    if (!name || !email || !password || !college) {
      return NextResponse.json(
        { error: "Name, email, password, and college are required" },
        { status: 400 }
      );
    }

    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "Please use a valid email address" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await dbService.getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password);
    
    // Choose a random student avatar
    const randomId = Math.floor(Math.random() * 100);
    const avatarUrl = `https://images.unsplash.com/photo-${1500000000000 + randomId}?w=150&auto=format&fit=crop&q=80`;

    const user = await dbService.createUser({
      name,
      email,
      passwordHash,
      college,
      major: major || "",
      bio: "Hey there! I am using UniConnect to network and study.",
      avatarUrl,
    });

    // Create JWT Token
    const token = await signToken({ userId: user.id, email: user.email });

    // Build the response
    const response = NextResponse.json(
      {
        message: "Registration successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          college: user.college,
          major: user.major,
          avatarUrl: user.avatarUrl,
        },
      },
      { status: 201 }
    );

    // Set cookie
    response.cookies.set({
      name: "uniconnect_token",
      value: token,
      httpOnly: false, // Accessible by client-side router checking
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Registration API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during registration" },
      { status: 500 }
    );
  }
}
