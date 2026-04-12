"use client";

import { useState, useEffect } from "react";
import { NAV_LINKS } from "../../data/dashboard";
import { Navbar } from "../../components/dashboard/Navbar";
import { HeroSection } from "../../components/dashboard/HeroSection";
import { StatsGrid } from "../../components/dashboard/StatsGrid";
import { AboutSection } from "../../components/dashboard/AboutSection";
import { VisionSection } from "../../components/dashboard/VisionSection";
import { FacultyGrid } from "../../components/dashboard/FacultyGrid";
import {
  PlacementsSection,
  SeminarsSection,
  HackathonsSection,
  Footer,
} from "../../components/dashboard/sections";


export default function DashboardPage() {
  const [active, setActive] = useState("about");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { threshold: 0.2, rootMargin: "-60px 0px 0px 0px" }
    );
    NAV_LINKS.forEach(l => {
      const el = document.getElementById(l.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="page-bg">
      <Navbar
        scrolled={scrolled}
        active={active}
        onScrollTo={scrollTo}
        studentName="Anurag S."
        studentBatch="IT — 2022 Batch"
      />

      <div className="wrap">
        <HeroSection studentName="Anurag" batch="2022" />
        <StatsGrid />
        <AboutSection />
      </div>

      <VisionSection />

      <FacultyGrid />

      <PlacementsSection />

      <div className="wrap">
        <SeminarsSection />
      </div>

      <HackathonsSection />

      <Footer />
    </div>
  );
}
