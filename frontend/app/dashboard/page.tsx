"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Navbar } from "../../components/dashboard/Navbar";
import { HeroSection } from "../../components/dashboard/HeroSection";
import { FacultyGrid } from "../../components/dashboard/FacultyGrid";
import { PlacementsSection, SeminarsSection, HackathonsSection, Footer } from "../../components/dashboard/sections";

export default function DashboardPage() {
  const [content, setContent] = useState<any[]>([]);
  const [studentData, setStudentData] = useState<{ name?: string; class?: string; cgpa?: string } | null>(null);
  const [active, setActive] = useState<string>("hero");
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    api.content.getAll()
      .then((res: any) => setContent(Array.isArray(res) ? res : []))
      .finally(() => setLoading(false));

    api.students.getProfile()
      .then((res: any) => {
        const profile = res?.profile || res;
        if (profile) {
          setStudentData({
            name: profile.name || "",
            class: profile.class || "",
            cgpa: profile.cgpa?.toString?.() || "",
          });
        }
      })
      .catch((err) => {
        console.error("Unable to load student profile:", err);
      });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const faculty = content.filter(i => i.type === "FACULTY");
  const placements = content.filter(i => i.type === "PLACEMENT");
  const seminars = content.filter(i => i.type === "SEMINAR" || i.type === "WEBINAR");
  const hackathons = content.filter(i => i.type === "HACKATHON");

  return (
    <div className="dashboard-root">
      <style>{`
        .dashboard-root { background: #f8fafc; min-height: 100vh; font-family: 'Inter', sans-serif; }
        .content-container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
        .section-spacer { padding: 80px 0; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
      
      <Navbar 
  studentName={studentData?.name} 
  studentBatch={studentData?.class} 
  scrolled={scrolled} 
  active={active}
  onScrollTo={scrollToSection} 
/>

      <div className="content-container">
<HeroSection 
  studentName={studentData?.name} 
  batch={studentData?.class} 
  cgpa={studentData?.cgpa} 
/>        
        <div id="faculty" className="section-spacer">
          <FacultyGrid data={faculty} loading={loading} />
        </div>

        <div id="placements" className="section-spacer">
          <PlacementsSection data={placements} />
        </div>

        <div id="seminars" className="section-spacer">
          <SeminarsSection data={seminars} />
        </div>

        <div id="hackathons" className="section-spacer">
          <HackathonsSection data={hackathons} />
        </div>
      </div>
      
      <Footer />
    </div>
  );
}