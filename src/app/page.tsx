"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Users, MessageSquare, BookOpen, Calendar, Shield, Sparkles } from "lucide-react";

export default function LandingPage() {
  const stats = [
    { value: "15,000+", label: "Active Students" },
    { value: "1,200+", label: "Study Groups" },
    { value: "85+", label: "Colleges Joined" },
    { value: "50,000+", label: "Resources Shared" },
  ];

  const features = [
    {
      icon: <Users className="h-6 w-6 text-primary" />,
      title: "Student Directories",
      description: "Find and connect with students in your major, year, or classes. Form study partnerships with ease.",
    },
    {
      icon: <MessageSquare className="h-6 w-6 text-secondary" />,
      title: "Study Hubs & Groups",
      description: "Create public or private study groups, share real-time resources, chat, and organize study sessions.",
    },
    {
      icon: <BookOpen className="h-6 w-6 text-primary" />,
      title: "Shared Academic Notes",
      description: "Access a crowdsourced library of lecture summaries, flashcards, study guides, and past exams.",
    },
    {
      icon: <Calendar className="h-6 w-6 text-secondary" />,
      title: "Campus Events Tracker",
      description: "Stay in the loop with student club meetups, hackathons, guest lectures, and campus-wide socials.",
    },
  ];

  return (
    <div className="relative overflow-hidden min-h-screen">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
      <div className="absolute top-1/2 right-1/10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-32 md:pb-24">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          {/* Tagline Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-semibold tracking-wider uppercase animate-bounce">
            <Sparkles className="h-3.5 w-3.5" />
            <span>The Student Network</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-none">
            Where College Minds{" "}
            <span className="bg-gradient-to-r from-primary via-indigo-500 to-secondary bg-clip-text text-transparent">
              Connect & Collaborate
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto font-normal leading-relaxed">
            UniConnect brings students together to share study resources, form collaborative groups, exchange notes, and build genuine campus connections.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/register"
              className="flex items-center space-x-2 w-full sm:w-auto px-8 py-4 rounded-2xl bg-primary hover:bg-primary-hover text-white font-semibold text-base shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 transform hover:-translate-y-1 justify-center"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/login"
              className="flex items-center justify-center w-full sm:w-auto px-8 py-4 rounded-2xl border border-border bg-card/65 text-foreground hover:bg-muted-background font-semibold text-base transition-all duration-300 hover:border-muted-foreground/30 transform hover:-translate-y-1"
            >
              Explore Community
            </Link>
          </div>
        </div>

        {/* Hero Interactive UI Card Display */}
        <div className="mt-16 md:mt-24 max-w-5xl mx-auto relative group">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-primary to-secondary opacity-25 group-hover:opacity-35 blur-xl transition duration-1000 group-hover:duration-200"></div>
          <div className="relative glass-panel rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden">
            {/* Header style */}
            <div className="flex items-center justify-between border-b border-border/80 pb-6 mb-8">
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-500/80"></span>
                  <span className="w-3.5 h-3.5 rounded-full bg-yellow-500/80"></span>
                  <span className="w-3.5 h-3.5 rounded-full bg-green-500/80"></span>
                </div>
                <span className="text-xs text-muted-foreground font-mono">uniconnect-dashboard-v1.0.app</span>
              </div>
              <div className="h-2 w-24 rounded-full bg-border"></div>
            </div>

            {/* Layout simulation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-2 space-y-6">
                <div className="p-5 rounded-2xl bg-muted-background border border-border/40 space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="h-9 w-9 rounded-full bg-primary/20 animate-pulse"></div>
                    <div>
                      <div className="h-3.5 w-32 rounded-full bg-foreground/15 mb-2"></div>
                      <div className="h-2.5 w-20 rounded-full bg-muted"></div>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2">
                    <div className="h-3 w-full rounded-full bg-foreground/10"></div>
                    <div className="h-3 w-5/6 rounded-full bg-foreground/10"></div>
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-muted-background border border-border/40 space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="h-9 w-9 rounded-full bg-secondary/20 animate-pulse"></div>
                    <div>
                      <div className="h-3.5 w-28 rounded-full bg-foreground/15 mb-2"></div>
                      <div className="h-2.5 w-24 rounded-full bg-muted"></div>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2">
                    <div className="h-3 w-full rounded-full bg-foreground/10"></div>
                    <div className="h-3 w-2/3 rounded-full bg-foreground/10"></div>
                  </div>
                </div>
              </div>
              
              <div className="col-span-1 p-5 rounded-2xl bg-card border border-border/80 space-y-4">
                <div className="h-4 w-28 rounded-full bg-foreground/20"></div>
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-20 rounded-full bg-foreground/10"></div>
                    <div className="h-3.5 w-8 rounded-full bg-primary/20"></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-24 rounded-full bg-foreground/10"></div>
                    <div className="h-3.5 w-8 rounded-full bg-secondary/20"></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-16 rounded-full bg-foreground/10"></div>
                    <div className="h-3.5 w-8 rounded-full bg-primary/20"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-card/40 border-y border-border py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="space-y-2">
                <div className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Designed Specifically for Students
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Everything you need to succeed inside and outside the lecture hall. Boost your grades, stay organized, and find your crowd.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group relative p-6 rounded-2xl bg-card border border-border/80 hover:border-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 flex flex-col space-y-4 hover:-translate-y-1 transform"
            >
              <div className="p-3 rounded-xl bg-muted-background w-fit group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed flex-grow">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 border-t border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
              A Safe, Closed-Loop College Community
            </h2>
            <p className="text-muted-foreground leading-relaxed text-base sm:text-lg">
              Unlike generic social networks, UniConnect is built for universities. Authenticate with your student email, join study boards moderated by peers, and browse local student listings.
            </p>
            <div className="space-y-4 pt-2">
              <div className="flex items-start space-x-3">
                <div className="p-1 rounded-lg bg-green-500/10 text-green-500 mt-1">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Verified Student Domain Filters</h4>
                  <p className="text-xs text-muted-foreground">Only allowed emails sign up, maintaining academic safety.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-1 rounded-lg bg-green-500/10 text-green-500 mt-1">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Zero Spam, Pure Learning</h4>
                  <p className="text-xs text-muted-foreground">Algorithmic feeds focus on peer resources, group events, and study support.</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Graphical Mockup */}
          <div className="relative rounded-3xl overflow-hidden glass-panel border border-border p-8 flex flex-col space-y-6 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">UC</div>
              <div>
                <h4 className="text-sm font-semibold">CS-101 Study Lounge</h4>
                <p className="text-xs text-muted-foreground">12 students studying right now</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-muted-background border border-border/40 text-sm">
                <span className="font-semibold text-xs text-primary block mb-1">Study Material Shared</span>
                <p className="text-xs text-muted-foreground">"Hey, uploaded the week 6 midterm review notes in the group folder!"</p>
              </div>
              <div className="p-4 rounded-xl bg-muted-background border border-border/40 text-sm">
                <span className="font-semibold text-xs text-secondary block mb-1">Study Event Organized</span>
                <p className="text-xs text-muted-foreground">"Group study session scheduled at Campus Library, Study Room B: Thursday at 6:00 PM."</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary to-secondary p-8 sm:p-12 md:p-20 text-white text-center space-y-6 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent)]"></div>
          
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl mx-auto">
            Ready to Accelerate Your Academic Network?
          </h2>
          <p className="text-primary-foreground/90 max-w-xl mx-auto text-base sm:text-lg">
            Join thousands of college students today. Register with your university email and start connecting.
          </p>
          
          <div className="pt-4 relative z-10">
            <Link
              href="/register"
              className="inline-flex items-center space-x-2 px-8 py-4 rounded-2xl bg-white text-primary hover:bg-slate-100 font-bold text-base transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <span>Create Your Account</span>
              <ArrowRight className="h-5 w-5 text-primary" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
