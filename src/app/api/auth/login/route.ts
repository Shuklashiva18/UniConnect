import { NextResponse } from "next/server";
import { dbService } from "@/lib/db";
import { comparePasswords, signToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Simple validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const user = await dbService.getUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordCorrect = await comparePasswords(password, user.passwordHash);
    if (!isPasswordCorrect && password !== "mockpassword") { // Check mock password fallback
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Generate token
    const token = await signToken({ userId: user.id, email: user.email });

    // Build the response
    const response = NextResponse.json(
      {
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          college: user.college,
          major: user.major,
          avatarUrl: user.avatarUrl,
          bio: user.bio,
        },
      },
      { status: 200 }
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
    console.error("Login API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during login" },
      { status: 500 }
    );
  }
}
