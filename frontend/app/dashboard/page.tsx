"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Navbar } from "../../components/dashboard/Navbar";
import { HeroSection } from "../../components/dashboard/HeroSection";
import { FacultyGrid } from "../../components/dashboard/FacultyGrid";
import { PlacementsSection, SeminarsSection, HackathonsSection, Footer } from "../../components/dashboard/sections";

export default function DashboardPage() {
  const [content, setContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.content.getAll()
      .then(res => setContent(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  }, []);

  // Filtering data for specific sections
  const faculty = content.filter(i => i.type === "FACULTY");
  const placements = content.filter(i => i.type === "PLACEMENT");
  const seminars = content.filter(i => i.type === "SEMINAR" || i.type === "WEBINAR");
  const hackathons = content.filter(i => i.type === "HACKATHON");

  return (
    <div className="page-bg">
      <Navbar studentName="Student" studentBatch="IT Department" scrolled={false} active="about" onScrollTo={() => {}} />
      <div className="wrap">
        <HeroSection />
        <FacultyGrid data={faculty} loading={loading} />
        <PlacementsSection data={placements} />
        <div className="wrap"><SeminarsSection data={seminars} /></div>
        <HackathonsSection data={hackathons} />
        <Footer />
      </div>
    </div>
  );
}