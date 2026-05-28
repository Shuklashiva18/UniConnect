import { NextResponse } from "next/server";
import { dbService } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

/**
 * GET: Retrieve all posts
 */
export async function GET() {
  try {
    const posts = await dbService.getPosts();
    return NextResponse.json({ posts }, { status: 200 });
  } catch (error) {
    console.error("Fetch posts error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve posts" },
      { status: 500 }
    );
  }
}

/**
 * POST: Create a new post (Protected)
 */
export async function POST(request: Request) {
  try {
    // Read auth token from cookies
    const authCookie = request.headers
      .get("cookie")
      ?.split("; ")
      .find((row) => row.startsWith("uniconnect_token="));

    const token = authCookie ? authCookie.split("=")[1] : null;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized: Access token missing" },
        { status: 401 }
      );
    }

    // Verify token
    const decoded = await verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid or expired token" },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Post content cannot be empty" },
        { status: 400 }
      );
    }

    // Create the post
    const post = await dbService.createPost(decoded.userId, content);
    if (!post) {
      return NextResponse.json(
        { error: "User account not found to create post" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Post created successfully", post },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create post error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while creating post" },
      { status: 500 }
    );
  }
}
