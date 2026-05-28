import { NextResponse } from "next/server";
import { dbService } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const postId = params?.id;

  if (!postId) {
    return NextResponse.json(
      { error: "Missing post id" },
      { status: 400 }
    );
  }

  try {
    const updatedPost = await (dbService as any).likePost(postId);

    if (!updatedPost) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "Post liked successfully",
        post: updatedPost,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Like post error:", error);

    return NextResponse.json(
      { error: "Failed to like post" },
      { status: 500 }
    );
  }
}