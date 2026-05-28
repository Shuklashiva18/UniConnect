"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  GraduationCap, BookOpen, School, Calendar, Users, 
  Send, ThumbsUp, MessageSquare, Loader2, Sparkles, LogOut, Plus
} from "lucide-react";
import { Post } from "@/lib/db";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  college: string;
  major?: string;
  avatarUrl?: string;
  bio?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [activeTab, setActiveTab] = useState("feed");

  useEffect(() => {
    // 1. Verify Authentication Cookie
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("uniconnect_token="));

    if (!token) {
      router.push("/login");
      return;
    }

    // 2. Load user details
    const storedUser = localStorage.getItem("uniconnect_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // Fallback details
      setUser({
        id: "u-1",
        name: "Alex Rivera",
        email: "alex@university.edu",
        college: "Tech University",
        major: "Computer Science",
        bio: "AI enthusiast and web developer.",
        avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
      });
    }

    // 3. Fetch Posts
    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/posts");
        if (res.ok) {
          const data = await res.ok ? await res.json() : { posts: [] };
          setPosts(data.posts || []);
        }
      } catch (err) {
        console.error("Failed to load posts", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [router]);

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setPosting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newPostContent }),
      });

      const data = await res.json();
      if (res.ok && data.post) {
        // Prepend new post
        setPosts((prev) => [data.post, ...prev]);
        setNewPostContent("");
      } else {
        alert(data.error || "Failed to publish post.");
      }
    } catch (err) {
      console.error("Publish error", err);
      alert("Error submitting post. Please try again.");
    } finally {
      setPosting(false);
    }
  };

   const handleLike = async (postId: string) => {
  try {
    // UI instantly update
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId
          ? { ...post, likes: post.likes + 1 }
          : post
      )
    );

    // Save in database
    await fetch(`/api/posts/${postId}/like`, {
      method: "POST",
    });

  } catch (error) {
    console.error("Like error:", error);
  }
};

  const handleLogout = () => {
    document.cookie = "uniconnect_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    window.dispatchEvent(new Event("auth-change"));
    router.push("/");
  };

  if (loading || !user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground font-medium">Loading your student network...</p>
      </div>
    );
  }

  // Sidebar Links config
  const sidebarLinks = [
    { id: "feed", name: "Student Feed", icon: <Sparkles className="h-4.5 w-4.5" /> },
    { id: "groups", name: "Study Groups", icon: <Users className="h-4.5 w-4.5" /> },
    { id: "events", name: "Campus Events", icon: <Calendar className="h-4.5 w-4.5" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Profile Card & Sidebar Navigation */}
        <div className="space-y-6 lg:col-span-1">
          {/* User Profile Card */}
          <div className="glass-panel rounded-3xl p-6 shadow-md border border-border/80 flex flex-col items-center text-center">
            <div className="relative group">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary to-secondary blur-sm opacity-50 scale-105"></div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={user.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"}
                alt={user.name}
                className="relative h-20 w-20 rounded-full object-cover border-2 border-background"
              />
            </div>
            <h3 className="mt-4 font-bold text-lg text-foreground">{user.name}</h3>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <School className="h-3 w-3 mr-1" />
              {user.college}
            </p>
            {user.major && (
              <p className="text-xs text-primary bg-primary/10 px-2.5 py-0.5 rounded-full mt-2 font-medium">
                {user.major}
              </p>
            )}
            {user.bio && (
              <p className="text-xs text-muted-foreground mt-4 leading-relaxed italic border-t border-border/40 pt-4 w-full">
                "{user.bio}"
              </p>
            )}
          </div>

          {/* Sidebar Nav */}
          <div className="glass-panel rounded-3xl p-4 shadow-md border border-border/80 hidden md:block">
            <nav className="space-y-1">
              {sidebarLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    activeTab === link.id
                      ? "bg-primary text-white shadow-md shadow-primary/20"
                      : "text-muted-foreground hover:bg-muted-background hover:text-foreground"
                  }`}
                >
                  {link.icon}
                  <span>{link.name}</span>
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-semibold text-red-500 hover:bg-red-500/10 transition-all duration-200 mt-2 cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Log Out</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Center Column: Interactive Student Feed */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === "feed" && (
            <>
              {/* Quick Post Box */}
              <div className="glass-panel rounded-3xl p-5 shadow-sm border border-border/80">
                <form onSubmit={handlePostSubmit} className="space-y-4">
                  <div className="flex items-start space-x-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-10 w-10 rounded-full object-cover mt-1"
                    />
                    <textarea
                      placeholder={`What's happening at ${user.college.split(" ")[0]}? Share an update or ask a question...`}
                      rows={3}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      className="w-full resize-none border-0 bg-transparent text-sm focus:outline-none placeholder-muted-foreground/70 py-2"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-border/40 pt-3">
                    <span className="text-xs text-muted-foreground">
                      {newPostContent.length} / 280
                    </span>
                    <button
                      type="submit"
                      disabled={posting || !newPostContent.trim()}
                      className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-primary/10 transition-colors cursor-pointer"
                    >
                      {posting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      <span>Post</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Feed Posts */}
              <div className="space-y-4">
                {posts.length === 0 ? (
                  <div className="glass-panel rounded-3xl p-10 text-center border border-border/60">
                    <p className="text-muted-foreground text-sm">No updates shared yet. Be the first to post!</p>
                  </div>
                ) : (
                  posts.map((post) => (
                    <div 
                      key={post.id}
                      className="glass-panel rounded-3xl p-5 shadow-sm border border-border/60 space-y-4 hover:shadow-md transition-shadow"
                    >
                      {/* Post Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.userAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"}
                            alt={post.userName}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-foreground">{post.userName}</h4>
                            <p className="text-xxs text-muted-foreground flex items-center mt-0.5">
                              <span>{post.userCollege}</span>
                              <span className="mx-1.5">•</span>
                              <span>
                                {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Post Content */}
                      <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                        {post.content}
                      </p>

                      {/* Post Actions */}
                      <div className="flex items-center space-x-6 pt-2 border-t border-border/40">
                        <button
                          onClick={() => handleLike(post.id)}
                          className="flex items-center space-x-1.5 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer group"
                        >
                          <ThumbsUp className="h-4 w-4 group-hover:scale-110 transition-transform" />
                          <span>{post.likes}</span>
                        </button>
                        <button
                          onClick={() => alert("Comments feature is coming soon!")}
                          className="flex items-center space-x-1.5 text-xs text-muted-foreground hover:text-secondary transition-colors cursor-pointer group"
                        >
                          <MessageSquare className="h-4 w-4 group-hover:scale-110 transition-transform" />
                          <span>{post.commentsCount}</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === "groups" && (
            <div className="glass-panel rounded-3xl p-6 border border-border/60 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Study Groups</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Collaborate on assignments and share notes.</p>
                </div>
                <button 
                  onClick={() => alert("Creating a group is coming soon!")}
                  className="p-2 rounded-xl bg-primary text-white hover:bg-primary-hover shadow-sm transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted-background border border-border/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xxs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Computer Science</span>
                    <span className="text-xxs text-muted-foreground">8 members</span>
                  </div>
                  <h4 className="text-sm font-bold">Algorithms Study Room</h4>
                  <p className="text-xs text-muted-foreground">Prepping for CS-301 midterms and discussing week 6 assignments.</p>
                  <button className="w-full mt-2 py-2 rounded-xl bg-card border border-border hover:bg-primary/5 hover:text-primary text-xs font-semibold transition-colors">
                    Join Group
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-muted-background border border-border/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xxs font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full">Engineering</span>
                    <span className="text-xxs text-muted-foreground">14 members</span>
                  </div>
                  <h4 className="text-sm font-bold">Calculus II Problem Solvers</h4>
                  <p className="text-xs text-muted-foreground">Going through advanced integral calculations and homework problems.</p>
                  <button className="w-full mt-2 py-2 rounded-xl bg-card border border-border hover:bg-primary/5 hover:text-primary text-xs font-semibold transition-colors">
                    Join Group
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "events" && (
            <div className="glass-panel rounded-3xl p-6 border border-border/60 space-y-6">
              <h3 className="text-lg font-bold text-foreground">Campus Events</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-muted-background border border-border/40 flex items-start space-x-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-xl text-center min-w-12">
                    <span className="block text-sm font-extrabold">29</span>
                    <span className="block text-xxs font-semibold uppercase">May</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">DNA Sequence Workshop</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">BioTech Society Lab C • 4:00 PM</p>
                    <p className="text-xs text-muted-foreground mt-2">Learn how sequence alignment works with hands-on practice.</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-muted-background border border-border/40 flex items-start space-x-4">
                  <div className="p-3 bg-secondary/10 text-secondary rounded-xl text-center min-w-12">
                    <span className="block text-sm font-extrabold">05</span>
                    <span className="block text-xxs font-semibold uppercase">Jun</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Summer Hackathon Mixer</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Student Union Ballroom • 6:30 PM</p>
                    <p className="text-xs text-muted-foreground mt-2">Find a squad, pitch startup ideas, and enjoy free pizza.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Widgets / Suggestions */}
        <div className="space-y-6 lg:col-span-1 hidden lg:block">
          {/* Study Group Widget */}
          <div className="glass-panel rounded-3xl p-5 border border-border/85 space-y-4 shadow-sm">
            <h4 className="font-bold text-sm text-foreground flex items-center">
              <Users className="h-4 w-4 mr-2 text-primary" />
              Suggested Study Groups
            </h4>
            <div className="space-y-3">
              <div className="pb-3 border-b border-border/30 last:border-none last:pb-0">
                <h5 className="font-bold text-xs">Algorithms CS-301</h5>
                <p className="text-xxs text-muted-foreground">8 active members</p>
              </div>
              <div className="pb-3 border-b border-border/30 last:border-none last:pb-0">
                <h5 className="font-bold text-xs">Organic Chemistry II</h5>
                <p className="text-xxs text-muted-foreground">15 active members</p>
              </div>
              <div className="pb-3 border-b border-border/30 last:border-none last:pb-0">
                <h5 className="font-bold text-xs">Macroeconomics intro</h5>
                <p className="text-xxs text-muted-foreground">6 active members</p>
              </div>
            </div>
          </div>

          {/* Events Widget */}
          <div className="glass-panel rounded-3xl p-5 border border-border/85 space-y-4 shadow-sm">
            <h4 className="font-bold text-sm text-foreground flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-secondary" />
              Upcoming Events
            </h4>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="text-xxs bg-primary/10 text-primary px-2 py-1 rounded-lg text-center font-bold">
                  MAY 29
                </div>
                <div>
                  <h5 className="font-bold text-xs leading-none">DNA Workshop</h5>
                  <p className="text-xxs text-muted-foreground mt-1">4:00 PM • BioTech Lab C</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="text-xxs bg-secondary/10 text-secondary px-2 py-1 rounded-lg text-center font-bold">
                  JUN 05
                </div>
                <div>
                  <h5 className="font-bold text-xs leading-none">Hackathon Mixer</h5>
                  <p className="text-xxs text-muted-foreground mt-1">6:30 PM • Student Union</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
