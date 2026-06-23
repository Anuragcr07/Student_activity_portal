"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";


interface PersonalData {
  name: string;
  rollNo: string;
  class: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  parentName: string;
  parentPhone: string;
}

interface ProfessionalData {
  cgpa: string;
  skills: string[];
  skillInput: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

interface Achievement {
  title: string;
  description: string;
  date: string;
}

interface Certification {
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string;
}

interface TechEvent {
  eventName: string;
  role: string;
  position: string;
  date: string;
}

interface NonTechEvent {
  eventName: string;
  category: string;
  role: string;
  date: string;
}

interface OrganizedEvent {
  eventName: string;
  role: string;
  participants: string;
  date: string;
}

interface FormData {
  personal: PersonalData;
  professional: ProfessionalData;
  achievements: Achievement[];
  certifications: Certification[];
  techEvents: TechEvent[];
  nonTechEvents: NonTechEvent[];
  organizedEvents: OrganizedEvent[];
}


type Errors = Record<string, string>;

function validatePersonal(d: PersonalData): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = "Full name is required";
  if (!d.rollNo.trim()) e.rollNo = "Roll number is required";
  if (!d.class.trim()) e.class = "Class / Year is required";
  if (!d.phone.trim()) e.phone = "Phone number is required";
  else if (!/^\d{10}$/.test(d.phone.replace(/\s/g, "")))
    e.phone = "Enter a valid 10-digit number";
  if (!d.dob) e.dob = "Date of birth is required";
  if (!d.gender) e.gender = "Please select your gender";
  if (!d.address.trim()) e.address = "Address is required";
  if (!d.parentName.trim()) e.parentName = "Parent / Guardian name is required";
  if (!d.parentPhone.trim()) e.parentPhone = "Parent phone is required";
  else if (!/^\d{10}$/.test(d.parentPhone.replace(/\s/g, "")))
    e.parentPhone = "Enter a valid 10-digit number";
  return e;
}

function validateProfessional(d: ProfessionalData): Errors {
  const e: Errors = {};
  if (!d.cgpa) e.cgpa = "CGPA is required";
  else if (Number(d.cgpa) < 0 || Number(d.cgpa) > 10)
    e.cgpa = "CGPA must be between 0 and 10";
  if (d.skills.length === 0) e.skills = "Add at least one skill";
  if (d.linkedin && !/linkedin\.com/.test(d.linkedin))
    e.linkedin = "Enter a valid LinkedIn URL";
  if (d.github && !/github\.com/.test(d.github))
    e.github = "Enter a valid GitHub URL";
  return e;
}

function validateAchievements(list: Achievement[]): Errors {
  const e: Errors = {};
  if (list.length === 0) e.list = "Add at least one achievement";
  list.forEach((a, i) => {
    if (!a.title.trim()) e[`title_${i}`] = "Title is required";
    if (!a.date) e[`date_${i}`] = "Date is required";
  });
  return e;
}

function validateCertifications(list: Certification[]): Errors {
  const e: Errors = {};
  if (list.length === 0) e.list = "Add at least one certification";
  list.forEach((c, i) => {
    if (!c.name.trim()) e[`name_${i}`] = "Certification name is required";
    if (!c.issuer.trim()) e[`issuer_${i}`] = "Issuing organization is required";
    if (!c.issueDate) e[`issueDate_${i}`] = "Issue date is required";
  });
  return e;
}

function validateTechEvents(list: TechEvent[]): Errors {
  const e: Errors = {};
  if (list.length === 0) e.list = "Add at least one tech participation";
  list.forEach((ev, i) => {
    if (!ev.eventName.trim()) e[`eventName_${i}`] = "Event name is required";
    if (!ev.role) e[`role_${i}`] = "Role is required";
  });
  return e;
}

function validateNonTechEvents(list: NonTechEvent[]): Errors {
  const e: Errors = {};
  if (list.length === 0) e.list = "Add at least one non-tech participation";
  list.forEach((ev, i) => {
    if (!ev.eventName.trim()) e[`eventName_${i}`] = "Event name is required";
  });
  return e;
}

function validateOrganizedEvents(list: OrganizedEvent[]): Errors {
  const e: Errors = {};
  if (list.length === 0) e.list = "Add at least one organized event";
  list.forEach((ev, i) => {
    if (!ev.eventName.trim()) e[`eventName_${i}`] = "Event name is required";
    if (!ev.role) e[`role_${i}`] = "Your role is required";
  });
  return e;
}


const emptyAchievement = (): Achievement => ({ title: "", description: "", date: "" });
const emptyCert = (): Certification => ({ name: "", issuer: "", issueDate: "", credentialUrl: "" });
const emptyTech = (): TechEvent => ({ eventName: "", role: "", position: "", date: "" });
const emptyNonTech = (): NonTechEvent => ({ eventName: "", category: "", role: "", date: "" });
const emptyOrg = (): OrganizedEvent => ({ eventName: "", role: "", participants: "", date: "" });

const STEPS = [
  { id: 1, label: "Personal",      icon: "👤" },
  { id: 2, label: "Professional",  icon: "💼" },
  { id: 3, label: "Achievements",  icon: "🏆" },
  { id: 4, label: "Certifications",icon: "🏅" },
  { id: 5, label: "Events",        icon: "⚡" },
];


export default function OnboardingPage() {
  const router = useRouter();

  
  const [step,           setStep]           = useState(1);
  const [errors,         setErrors]         = useState<Errors>({});
  const [submitting,     setSubmitting]     = useState(false);
  const [submitError,    setSubmitError]    = useState("");
  const [uploadingIdx,   setUploadingIdx]   = useState<number | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const [personal, setPersonal] = useState<PersonalData>({
    name: "", rollNo: "", class: "", phone: "",
    dob: "", gender: "", address: "", parentName: "", parentPhone: "",
  });
  const [professional, setProfessional] = useState<ProfessionalData>({
    cgpa: "", skills: [], skillInput: "", linkedin: "", github: "", portfolio: "",
  });
  const [achievements,    setAchievements]    = useState<Achievement[]>([emptyAchievement()]);
  const [certifications,  setCertifications]  = useState<Certification[]>([emptyCert()]);
  const [techEvents,      setTechEvents]      = useState<TechEvent[]>([emptyTech()]);
  const [nonTechEvents,   setNonTechEvents]   = useState<NonTechEvent[]>([emptyNonTech()]);
  const [organizedEvents, setOrganizedEvents] = useState<OrganizedEvent[]>([emptyOrg()]);

  
  useEffect(() => {
    const saved = localStorage.getItem("onboarding_draft");
    if (saved) {
      try {
        const d: FormData = JSON.parse(saved);
        if (d.personal)                 setPersonal(d.personal);
        if (d.professional)             setProfessional({ ...d.professional, skillInput: "" });
        if (d.achievements?.length)     setAchievements(d.achievements);
        if (d.certifications?.length)   setCertifications(d.certifications);
        if (d.techEvents?.length)       setTechEvents(d.techEvents);
        if (d.nonTechEvents?.length)    setNonTechEvents(d.nonTechEvents);
        if (d.organizedEvents?.length)  setOrganizedEvents(d.organizedEvents);
      } catch {  }
    }
  }, []);

  
  useEffect(() => {
    api.students
      .getProfile()
      .then((res: any) => {
        const p = res?.profile || res;
        if (p) {
          setPersonal({
            name:        p.name        || "",
            rollNo:      p.rollNo      || "",
            class:       p.class       || "",
            phone:       p.phone       || "",
            dob:         p.dob ? p.dob.split("T")[0] : "",
            gender:      p.gender      || "",
            address:     p.address     || "",
            parentName:  p.parentName  || "",
            parentPhone: p.parentPhone || "",
          });
          setProfessional({
            cgpa:       p.cgpa?.toString() || "",
            skills:     p.skills           || [],
            skillInput: "",
            linkedin:   p.linkedin         || "",
            github:     p.github           || "",
            portfolio:  p.portfolio        || "",
          });
          setAchievements(p.achievements?.length ? p.achievements : [emptyAchievement()]);
          setCertifications(p.certifications?.length ? p.certifications : [emptyCert()]);
          setTechEvents(p.techEvents?.length ? p.techEvents : [emptyTech()]);
          setNonTechEvents(p.nonTechEvents?.length ? p.nonTechEvents : [emptyNonTech()]);
          setOrganizedEvents(p.organizedEvents?.length ? p.organizedEvents : [emptyOrg()]);
        }
      })
      .catch(() => {  })
      .finally(() => setLoadingInitial(false));
  }, []);

  
  useEffect(() => {
    localStorage.setItem(
      "onboarding_draft",
      JSON.stringify({
        personal, professional, achievements,
        certifications, techEvents, nonTechEvents, organizedEvents,
      })
    );
  }, [personal, professional, achievements, certifications, techEvents, nonTechEvents, organizedEvents]);

  
  if (loadingInitial) {
    return (
      <div style={{ padding: "100px", textAlign: "center", fontFamily: "Sora, sans-serif" }}>
        Loading your profile…
      </div>
    );
  }

  
  const handleFileUpload = async (index: number, file: File) => {
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("File size should be less than 5 MB.");
      return;
    }
    setUploadingIdx(index);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const response = await api.post("/upload/certificate", fd);
      const s3Url: string = response.data.url;
      setCertifications(prev =>
        prev.map((c, i) => (i === index ? { ...c, credentialUrl: s3Url } : c))
      );
    } catch {
      alert("Failed to upload to S3. Check your backend configuration.");
    } finally {
      setUploadingIdx(null);
    }
  };

  
  const validate = (): boolean => {
    let e: Errors = {};
    if (step === 1) e = validatePersonal(personal);
    if (step === 2) e = validateProfessional(professional);
    if (step === 3) e = validateAchievements(achievements);
    if (step === 4) e = validateCertifications(certifications);
    if (step === 5) {
      const ntErrors = validateNonTechEvents(nonTechEvents);
      const ogErrors = validateOrganizedEvents(organizedEvents);
      e = {
        ...validateTechEvents(techEvents),
        ...Object.fromEntries(Object.entries(ntErrors).map(([k, v]) => [`nt_${k}`, v])),
        ...Object.fromEntries(Object.entries(ogErrors).map(([k, v]) => [`og_${k}`, v])),
      };
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  
  const next = () => {
    if (validate()) {
      setStep(s => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const back = () => {
    setErrors({});
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  
  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const payload = {
        personal: {
          name:        personal.name,
          rollNo:      personal.rollNo,
          class:       personal.class,
          phone:       personal.phone,
          dob:         personal.dob,
          gender:      personal.gender,
          address:     personal.address,
          parentName:  personal.parentName,
          parentPhone: personal.parentPhone,
        },
        professional: {
          cgpa:      Number(professional.cgpa),
          skills:    professional.skills,
          linkedin:  professional.linkedin  || null,
          github:    professional.github    || null,
          portfolio: professional.portfolio || null,
        },
        achievements: achievements.map(a => ({
          title:       a.title,
          description: a.description || null,
          date:        a.date,
        })),
        certifications: certifications.map(c => ({
          name:          c.name,
          issuer:        c.issuer,
          issueDate:     c.issueDate,
          credentialUrl: c.credentialUrl || null,
        })),
        techEvents: techEvents.map(ev => ({
          eventName: ev.eventName,
          role:      ev.role,
          position:  ev.position || null,
          date:      ev.date     || null,
        })),
        nonTechEvents: nonTechEvents.map(ev => ({
          eventName: ev.eventName,
          category:  ev.category || null,
          role:      ev.role     || null,
          date:      ev.date     || null,
        })),
        organizedEvents: organizedEvents.map(ev => ({
          eventName:    ev.eventName,
          role:         ev.role,
          participants: ev.participants ? Number(ev.participants) : 0,
          date:         ev.date || null,
        })),
      };

      await api.students.submitOnboarding(payload);
      localStorage.removeItem("onboarding_draft");
      router.push("/dashboard");
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message || err?.message || "Failed to save profile.";
      setSubmitError(errMsg);
      console.error("Submission Error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Sora', sans-serif;
          background: #f0f4ff;
          color: #0f172a;
          -webkit-font-smoothing: antialiased;
          min-height: 100vh;
        }

        .ob-page {
          min-height: 100vh;
          background:
            radial-gradient(ellipse 70% 50% at 15% 5%,  #c7d7fe60 0%, transparent 55%),
            radial-gradient(ellipse 60% 40% at 85% 90%, #bae6fd50 0%, transparent 55%),
            linear-gradient(160deg, #eef2ff 0%, #f0f9ff 50%, #ecfdf5 100%);
          background-attachment: fixed;
          padding: 0 0 80px;
        }

        /* ── Top bar ───────────────────────────────────────────────────── */
        .ob-topbar {
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(226,232,240,0.8);
          padding: 0 32px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .ob-brand { display: flex; align-items: center; gap: 10px; }
        .ob-brand-mark {
          width: 34px; height: 34px; border-radius: 9px;
          background: linear-gradient(135deg,#1d4ed8,#0891b2);
          display: grid; place-items: center;
          font-size: 13px; font-weight: 700; color: #fff;
          font-family: 'DM Mono', monospace;
          box-shadow: 0 4px 12px rgba(37,99,235,0.3);
        }
        .ob-brand-name { font-size: 15px; font-weight: 700; color: #0f172a; }
        .ob-brand-dept { font-size: 10px; color: #94a3b8; }
        .ob-step-count { font-size: 12px; font-weight: 600; color: #64748b; font-family: 'DM Mono', monospace; }

        /* ── Step indicators ───────────────────────────────────────────── */
        .ob-progress-wrap { max-width: 720px; margin: 40px auto 0; padding: 0 24px; }
        .ob-steps { display: flex; align-items: center; margin-bottom: 32px; }
        .ob-step-item {
          display: flex; flex-direction: column; align-items: center;
          flex: 1; position: relative;
        }
        .ob-step-item:not(:last-child)::after {
          content: '';
          position: absolute; top: 20px; left: calc(50% + 20px);
          width: calc(100% - 40px); height: 2px;
          background: #e2e8f0; z-index: 0;
          transition: background .4s;
        }
        .ob-step-item.done:not(:last-child)::after { background: #2563eb; }
        .ob-step-dot {
          width: 40px; height: 40px; border-radius: 50%;
          display: grid; place-items: center;
          font-size: 16px; font-weight: 700;
          border: 2px solid #e2e8f0;
          background: #fff; position: relative; z-index: 1;
          transition: all .3s;
          font-family: 'DM Mono', monospace;
        }
        .ob-step-item.active  .ob-step-dot { border-color: #2563eb; background: #2563eb; color: #fff; box-shadow: 0 0 0 4px rgba(37,99,235,0.15); }
        .ob-step-item.done    .ob-step-dot { border-color: #2563eb; background: #2563eb; color: #fff; }
        .ob-step-item.pending .ob-step-dot { color: #94a3b8; }
        .ob-step-label { font-size: 11px; font-weight: 600; color: #94a3b8; margin-top: 6px; text-align: center; transition: color .3s; }
        .ob-step-item.active .ob-step-label { color: #2563eb; }
        .ob-step-item.done   .ob-step-label { color: #059669; }

        /* ── Card ──────────────────────────────────────────────────────── */
        .ob-card { max-width: 720px; margin: 0 auto; padding: 0 24px; }
        .ob-card-inner {
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(12px);
          border-radius: 24px; padding: 40px;
          border: 1px solid rgba(255,255,255,0.95);
          box-shadow: 0 8px 40px rgba(37,99,235,0.08);
          animation: cardIn 0.35s ease;
        }
        @keyframes cardIn { from { opacity:0; transform: translateY(16px); } to { opacity:1; transform:translateY(0); } }

        .ob-card-header { margin-bottom: 32px; }
        .ob-card-eyebrow { font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #2563eb; margin-bottom: 6px; font-family: 'DM Mono', monospace; }
        .ob-card-title   { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 4px; }
        .ob-card-sub     { font-size: 13px; color: #64748b; }

        /* ── Form fields ───────────────────────────────────────────────── */
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .form-grid.single { grid-template-columns: 1fr; }
        .form-field { display: flex; flex-direction: column; gap: 6px; }
        .form-field.full { grid-column: 1 / -1; }
        .form-label { font-size: 12px; font-weight: 700; color: #374151; letter-spacing: 0.3px; }
        .form-label span { color: #ef4444; margin-left: 2px; }
        .form-input, .form-select, .form-textarea {
          padding: 11px 14px; border-radius: 12px; border: 1.5px solid #e2e8f0;
          font-size: 14px; font-family: 'Sora', sans-serif; background: #fff;
          outline: none; transition: all .2s; color: #0f172a; width: 100%;
        }
        .form-input:focus,    .form-select:focus,    .form-textarea:focus    { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        .form-input.error,    .form-select.error,    .form-textarea.error    { border-color: #ef4444; }
        .form-textarea { resize: vertical; min-height: 88px; line-height: 1.6; }
        .form-error { font-size: 11px; color: #ef4444; font-weight: 600; margin-top: 2px; display: flex; align-items: center; gap: 4px; }
        .form-error::before { content: '✕'; }
        .form-hint  { font-size: 11px; color: #94a3b8; }

        /* ── Skills chips ──────────────────────────────────────────────── */
        .skills-wrap  { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
        .skill-chip   { display: flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 100px; background: rgba(37,99,235,0.08); border: 1px solid rgba(37,99,235,0.2); font-size: 12px; font-weight: 600; color: #1d4ed8; }
        .skill-chip button { background: none; border: none; cursor: pointer; color: #2563eb; font-size: 14px; line-height: 1; padding: 0; display: flex; }
        .skill-add-row { display: flex; gap: 8px; }
        .skill-add-row input { flex: 1; }
        .skill-add-btn { padding: 11px 18px; border-radius: 12px; background: #2563eb; color: #fff; border: none; font-size: 13px; font-weight: 700; font-family: 'Sora', sans-serif; cursor: pointer; white-space: nowrap; transition: background .15s; }
        .skill-add-btn:hover { background: #1d4ed8; }

        /* ── Repeating sections ────────────────────────────────────────── */
        .rep-section { margin-top: 32px; padding-top: 28px; border-top: 1px solid #f1f5f9; }
        .rep-section:first-child { margin-top: 0; border-top: none; padding-top: 0; }
        .rep-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .rep-title  { font-size: 14px; font-weight: 700; color: #0f172a; display: flex; align-items: center; gap: 8px; }
        .rep-num    { width: 24px; height: 24px; border-radius: 50%; background: #2563eb; color: #fff; font-size: 11px; font-weight: 700; display: grid; place-items: center; font-family: 'DM Mono', monospace; }
        .rep-remove { font-size: 11px; font-weight: 600; color: #ef4444; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 4px 10px; cursor: pointer; transition: all .15s; }
        .rep-remove:hover { background: #ef4444; color: #fff; border-color: #ef4444; }
        .add-more-btn {
          width: 100%; margin-top: 20px; padding: 12px; border-radius: 12px;
          border: 2px dashed #bfdbfe; background: rgba(239,246,255,0.5);
          color: #2563eb; font-size: 13px; font-weight: 700; font-family: 'Sora', sans-serif;
          cursor: pointer; transition: all .2s;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .add-more-btn:hover { background: rgba(37,99,235,0.08); border-color: #2563eb; }

        /* ── Step-5 section titles ─────────────────────────────────────── */
        .step5-section { margin-bottom: 40px; }
        .step5-section-title { font-size: 16px; font-weight: 800; color: #0f172a; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; }
        .step5-section-sub   { font-size: 12px; color: #64748b; margin-bottom: 20px; }

        /* ── Error banners ─────────────────────────────────────────────── */
        .global-err { background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 14px 18px; font-size: 13px; color: #dc2626; font-weight: 600; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .list-error { background: #fef9c3; border: 1px solid #fde047; border-radius: 10px; padding: 10px 14px; font-size: 12px; color: #854d0e; font-weight: 600; margin-bottom: 16px; display: flex; align-items: center; gap: 6px; }

        /* ── Footer buttons ────────────────────────────────────────────── */
        .ob-footer { max-width: 720px; margin: 28px auto 0; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .ob-btn-back {
          padding: 12px 28px; border-radius: 12px; border: 1.5px solid #e2e8f0;
          background: #fff; font-size: 14px; font-weight: 700; font-family: 'Sora', sans-serif;
          color: #475569; cursor: pointer; transition: all .2s;
        }
        .ob-btn-back:hover { border-color: #94a3b8; color: #0f172a; }
        .ob-btn-next {
          flex: 1; padding: 14px 32px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #2563eb, #0891b2);
          color: #fff; font-size: 14px; font-weight: 700; font-family: 'Sora', sans-serif;
          cursor: pointer; transition: all .2s;
          box-shadow: 0 4px 16px rgba(37,99,235,0.25);
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .ob-btn-next:hover:not(:disabled) { box-shadow: 0 8px 24px rgba(37,99,235,0.35); transform: translateY(-1px); }
        .ob-btn-next:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
        .ob-btn-submit {
          flex: 1; padding: 14px 32px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #059669, #0891b2);
          color: #fff; font-size: 14px; font-weight: 700; font-family: 'Sora', sans-serif;
          cursor: pointer; transition: all .2s;
          box-shadow: 0 4px 16px rgba(5,150,105,0.3);
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .ob-btn-submit:hover:not(:disabled) { box-shadow: 0 8px 24px rgba(5,150,105,0.4); transform: translateY(-1px); }
        .ob-btn-submit:disabled { opacity: 0.7; cursor: not-allowed; }

        @media (max-width: 640px) {
          .ob-card-inner { padding: 24px; }
          .form-grid { grid-template-columns: 1fr; }
          .form-field.full { grid-column: 1; }
          .ob-progress-wrap, .ob-card, .ob-footer { padding: 0 16px; }
          .ob-step-label { display: none; }
        }
      `}</style>

      <div className="ob-page">

        {}
        <div className="ob-topbar">
          <div className="ob-brand">
            <div className="ob-brand-mark">SH</div>
            <div>
              <div className="ob-brand-name">StudentHub</div>
              <div className="ob-brand-dept">IT Department Portal</div>
            </div>
          </div>
          <div className="ob-step-count">Step {step} of {STEPS.length}</div>
        </div>

        {}
        <div className="ob-progress-wrap">
          <div className="ob-steps">
            {STEPS.map(s => {
              const state = s.id < step ? "done" : s.id === step ? "active" : "pending";
              return (
                <div key={s.id} className={`ob-step-item ${state}`}>
                  <div className="ob-step-dot">{s.id < step ? "✓" : s.icon}</div>
                  <div className="ob-step-label">{s.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {}
        <div className="ob-card">
          <div className="ob-card-inner" key={step}>

            {}
            {step === 1 && (
              <>
                <div className="ob-card-header">
                  <div className="ob-card-eyebrow">Step 1 · Personal</div>
                  <div className="ob-card-title">Personal Details</div>
                  <div className="ob-card-sub">Basic information about you and your family</div>
                </div>
                <div className="form-grid">
                  <Field label="Full Name" required error={errors.name}>
                    <input
                      className={`form-input${errors.name ? " error" : ""}`}
                      value={personal.name}
                      onChange={e => setPersonal(p => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Anurag Sharma"
                    />
                  </Field>
                  <Field label="Roll Number" required error={errors.rollNo}>
                    <input
                      className={`form-input${errors.rollNo ? " error" : ""}`}
                      value={personal.rollNo}
                      onChange={e => setPersonal(p => ({ ...p, rollNo: e.target.value }))}
                      placeholder="e.g. 2022IT001"
                    />
                  </Field>
                  <Field label="Class / Year" required error={errors.class}>
                    <select
                      className={`form-select${errors.class ? " error" : ""}`}
                      value={personal.class}
                      onChange={e => setPersonal(p => ({ ...p, class: e.target.value }))}
                    >
                      <option value="">Select your class</option>
                      {["FY-IT", "SY-IT", "TE-IT", "BE-IT"].map(c => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Phone Number" required error={errors.phone}>
                    <input
                      className={`form-input${errors.phone ? " error" : ""}`}
                      value={personal.phone}
                      onChange={e => setPersonal(p => ({ ...p, phone: e.target.value }))}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                    />
                  </Field>
                  <Field label="Date of Birth" required error={errors.dob}>
                    <input
                      type="date"
                      className={`form-input${errors.dob ? " error" : ""}`}
                      value={personal.dob}
                      onChange={e => setPersonal(p => ({ ...p, dob: e.target.value }))}
                    />
                  </Field>
                  <Field label="Gender" required error={errors.gender}>
                    <select
                      className={`form-select${errors.gender ? " error" : ""}`}
                      value={personal.gender}
                      onChange={e => setPersonal(p => ({ ...p, gender: e.target.value }))}
                    >
                      <option value="">Select gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                      <option>Prefer not to say</option>
                    </select>
                  </Field>
                  <Field label="Full Address" required error={errors.address} full>
                    <textarea
                      className={`form-textarea${errors.address ? " error" : ""}`}
                      value={personal.address}
                      onChange={e => setPersonal(p => ({ ...p, address: e.target.value }))}
                      placeholder="Street, City, State, PIN"
                    />
                  </Field>
                  <Field label="Parent / Guardian Name" required error={errors.parentName}>
                    <input
                      className={`form-input${errors.parentName ? " error" : ""}`}
                      value={personal.parentName}
                      onChange={e => setPersonal(p => ({ ...p, parentName: e.target.value }))}
                      placeholder="Full name"
                    />
                  </Field>
                  <Field label="Parent / Guardian Phone" required error={errors.parentPhone}>
                    <input
                      className={`form-input${errors.parentPhone ? " error" : ""}`}
                      value={personal.parentPhone}
                      onChange={e => setPersonal(p => ({ ...p, parentPhone: e.target.value }))}
                      placeholder="10-digit number"
                      maxLength={10}
                    />
                  </Field>
                </div>
              </>
            )}

            {}
            {step === 2 && (
              <>
                <div className="ob-card-header">
                  <div className="ob-card-eyebrow">Step 2 · Professional</div>
                  <div className="ob-card-title">Professional Details</div>
                  <div className="ob-card-sub">Your academic performance and technical profile</div>
                </div>
                <div className="form-grid">
                  <Field label="Current CGPA" required error={errors.cgpa}>
                    <input
                      type="number" min={0} max={10} step={0.01}
                      className={`form-input${errors.cgpa ? " error" : ""}`}
                      value={professional.cgpa}
                      onChange={e => setProfessional(p => ({ ...p, cgpa: e.target.value }))}
                      placeholder="e.g. 8.5"
                    />
                  </Field>
                  <Field label="LinkedIn Profile" error={errors.linkedin} hint="Optional">
                    <input
                      className={`form-input${errors.linkedin ? " error" : ""}`}
                      value={professional.linkedin}
                      onChange={e => setProfessional(p => ({ ...p, linkedin: e.target.value }))}
                      placeholder="https://linkedin.com/in/..."
                    />
                  </Field>
                  <Field label="GitHub Profile" error={errors.github} hint="Optional">
                    <input
                      className={`form-input${errors.github ? " error" : ""}`}
                      value={professional.github}
                      onChange={e => setProfessional(p => ({ ...p, github: e.target.value }))}
                      placeholder="https://github.com/..."
                    />
                  </Field>
                  <Field label="Portfolio / Website" hint="Optional">
                    <input
                      className="form-input"
                      value={professional.portfolio}
                      onChange={e => setProfessional(p => ({ ...p, portfolio: e.target.value }))}
                      placeholder="https://..."
                    />
                  </Field>

                  {}
                  <div className="form-field full">
                    <label className="form-label">Technical Skills <span>*</span></label>
                    {professional.skills.length > 0 && (
                      <div className="skills-wrap">
                        {professional.skills.map(sk => (
                          <div key={sk} className="skill-chip">
                            {sk}
                            <button
                              onClick={() =>
                                setProfessional(p => ({
                                  ...p,
                                  skills: p.skills.filter(s => s !== sk),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="skill-add-row">
                      <input
                        className="form-input"
                        placeholder="Type a skill and press Add (e.g. React, Python)"
                        value={professional.skillInput}
                        onChange={e =>
                          setProfessional(p => ({ ...p, skillInput: e.target.value }))
                        }
                        onKeyDown={e => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const sk = professional.skillInput.trim();
                            if (sk && !professional.skills.includes(sk)) {
                              setProfessional(p => ({
                                ...p,
                                skills: [...p.skills, sk],
                                skillInput: "",
                              }));
                            }
                          }
                        }}
                      />
                      <button
                        className="skill-add-btn"
                        onClick={() => {
                          const sk = professional.skillInput.trim();
                          if (sk && !professional.skills.includes(sk)) {
                            setProfessional(p => ({
                              ...p,
                              skills: [...p.skills, sk],
                              skillInput: "",
                            }));
                          }
                        }}
                      >
                        + Add
                      </button>
                    </div>
                    {errors.skills && <div className="form-error">{errors.skills}</div>}
                  </div>
                </div>
              </>
            )}

            {}
            {step === 3 && (
              <>
                <div className="ob-card-header">
                  <div className="ob-card-eyebrow">Step 3 · Achievements</div>
                  <div className="ob-card-title">Achievements</div>
                  <div className="ob-card-sub">Awards, honors, recognitions — academic or personal</div>
                </div>
                {errors.list && <div className="list-error">⚠ {errors.list}</div>}
                {achievements.map((a, i) => (
                  <div key={i} className="rep-section">
                    <div className="rep-header">
                      <div className="rep-title">
                        <span className="rep-num">{i + 1}</span> Achievement
                      </div>
                      {achievements.length > 1 && (
                        <button
                          className="rep-remove"
                          onClick={() =>
                            setAchievements(list => list.filter((_, idx) => idx !== i))
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="form-grid">
                      <Field label="Achievement Title" required error={errors[`title_${i}`]} full>
                        <input
                          className={`form-input${errors[`title_${i}`] ? " error" : ""}`}
                          value={a.title}
                          onChange={e =>
                            setAchievements(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, title: e.target.value } : x
                              )
                            )
                          }
                          placeholder="e.g. First Prize — State Level Quiz"
                        />
                      </Field>
                      <Field label="Date" required error={errors[`date_${i}`]}>
                        <input
                          type="date"
                          className={`form-input${errors[`date_${i}`] ? " error" : ""}`}
                          value={a.date}
                          onChange={e =>
                            setAchievements(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, date: e.target.value } : x
                              )
                            )
                          }
                        />
                      </Field>
                      <Field label="Description" hint="Optional">
                        <input
                          className="form-input"
                          value={a.description}
                          onChange={e =>
                            setAchievements(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, description: e.target.value } : x
                              )
                            )
                          }
                          placeholder="Brief description (optional)"
                        />
                      </Field>
                    </div>
                  </div>
                ))}
                <button
                  className="add-more-btn"
                  onClick={() => setAchievements(list => [...list, emptyAchievement()])}
                >
                  + Add Another Achievement
                </button>
              </>
            )}

            {}
            {step === 4 && (
              <>
                <div className="ob-card-header">
                  <div className="ob-card-eyebrow">Step 4 · Certifications</div>
                  <div className="ob-card-title">Certifications</div>
                  <div className="ob-card-sub">Upload PDF certificates (stored on AWS S3)</div>
                </div>
                {errors.list && <div className="list-error">⚠ {errors.list}</div>}
                {certifications.map((c, i) => (
                  <div key={i} className="rep-section">
                    <div className="rep-header">
                      <div className="rep-title">
                        <span className="rep-num">{i + 1}</span> Certification
                      </div>
                      {certifications.length > 1 && (
                        <button
                          className="rep-remove"
                          onClick={() =>
                            setCertifications(list => list.filter((_, idx) => idx !== i))
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="form-grid">
                      <Field label="Certification Name" required error={errors[`name_${i}`]} full>
                        <input
                          className={`form-input${errors[`name_${i}`] ? " error" : ""}`}
                          value={c.name}
                          onChange={e =>
                            setCertifications(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, name: e.target.value } : x
                              )
                            )
                          }
                          placeholder="e.g. AWS Certified, Coursera ML"
                        />
                      </Field>
                      <Field label="Issuing Organization" required error={errors[`issuer_${i}`]}>
                        <input
                          className={`form-input${errors[`issuer_${i}`] ? " error" : ""}`}
                          value={c.issuer}
                          onChange={e =>
                            setCertifications(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, issuer: e.target.value } : x
                              )
                            )
                          }
                          placeholder="e.g. Amazon, Google, Coursera"
                        />
                      </Field>
                      <Field label="Issue Date" required error={errors[`issueDate_${i}`]}>
                        <input
                          type="date"
                          className={`form-input${errors[`issueDate_${i}`] ? " error" : ""}`}
                          value={c.issueDate}
                          onChange={e =>
                            setCertifications(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, issueDate: e.target.value } : x
                              )
                            )
                          }
                        />
                      </Field>

                      {}
                      <Field label="Upload PDF Certificate" full hint="Stored on S3">
                        <div
                          style={{
                            border: "2px dashed #e2e8f0", padding: "15px",
                            borderRadius: "12px", textAlign: "center", background: "#f8fafc",
                          }}
                        >
                          <input
                            type="file"
                            accept=".pdf"
                            id={`file-${i}`}
                            style={{ display: "none" }}
                            onChange={e =>
                              e.target.files?.[0] && handleFileUpload(i, e.target.files[0])
                            }
                          />
                          <label
                            htmlFor={`file-${i}`}
                            style={{ cursor: "pointer", color: "#2563eb", fontWeight: 600 }}
                          >
                            {uploadingIdx === i ? "⏳ Uploading…" : "📁 Click to upload PDF"}
                          </label>
                          {c.credentialUrl && (
                            <div style={{ marginTop: "8px", color: "#059669", fontSize: "12px" }}>
                              ✓ File attached.{" "}
                              <a href={c.credentialUrl} target="_blank" rel="noreferrer"
                                style={{ textDecoration: "underline" }}>
                                View
                              </a>
                            </div>
                          )}
                        </div>
                      </Field>

                      {}
                      <Field label="Or Paste Credential URL" full hint="Optional">
                        <input
                          className="form-input"
                          value={c.credentialUrl}
                          onChange={e =>
                            setCertifications(list =>
                              list.map((x, idx) =>
                                idx === i ? { ...x, credentialUrl: e.target.value } : x
                              )
                            )
                          }
                          placeholder="https://..."
                        />
                      </Field>
                    </div>
                  </div>
                ))}
                <button
                  className="add-more-btn"
                  onClick={() => setCertifications(list => [...list, emptyCert()])}
                >
                  + Add Another Certification
                </button>
              </>
            )}

            {}
            {step === 5 && (
              <>
                <div className="ob-card-header">
                  <div className="ob-card-eyebrow">Step 5 · Events</div>
                  <div className="ob-card-title">Event Participation</div>
                  <div className="ob-card-sub">Tech events, non-tech activities, and events you organized</div>
                </div>

                {}
                <div className="step5-section">
                  <div className="step5-section-title">⚡ Tech Participation</div>
                  <div className="step5-section-sub">Hackathons, coding contests, technical fests you participated in</div>
                  {errors.list && <div className="list-error">⚠ {errors.list}</div>}
                  {techEvents.map((ev, i) => (
                    <div key={i} className="rep-section">
                      <div className="rep-header">
                        <div className="rep-title">
                          <span className="rep-num">{i + 1}</span> Tech Event
                        </div>
                        {techEvents.length > 1 && (
                          <button
                            className="rep-remove"
                            onClick={() =>
                              setTechEvents(list => list.filter((_, idx) => idx !== i))
                            }
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="form-grid">
                        <Field label="Event Name" required error={errors[`eventName_${i}`]} full>
                          <input
                            className={`form-input${errors[`eventName_${i}`] ? " error" : ""}`}
                            value={ev.eventName}
                            onChange={e =>
                              setTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, eventName: e.target.value } : x
                                )
                              )
                            }
                            placeholder="e.g. HackIT 2025"
                          />
                        </Field>
                        <Field label="Your Role" required error={errors[`role_${i}`]}>
                          <select
                            className={`form-select${errors[`role_${i}`] ? " error" : ""}`}
                            value={ev.role ?? ""}
                            onChange={e =>
                              setTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, role: e.target.value } : x
                                )
                              )
                            }
                          >
                            <option value="">Select role</option>
                            <option value="participant">Participant</option>
                            <option value="winner">Winner</option>
                            <option value="runner-up">Runner-up</option>
                            <option value="finalist">Finalist</option>
                          </select>
                        </Field>
                        <Field label="Position / Rank" hint="Optional">
                          <input
                            className="form-input"
                            value={ev.position ?? ""}
                            onChange={e =>
                              setTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, position: e.target.value } : x
                                )
                              )
                            }
                            placeholder="e.g. 1st place, Top 10"
                          />
                        </Field>
                        <Field label="Date" hint="Optional">
                          <input
                            type="date"
                            className="form-input"
                            value={ev.date ?? ""}
                            onChange={e =>
                              setTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, date: e.target.value } : x
                                )
                              )
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                  <button
                    className="add-more-btn"
                    onClick={() => setTechEvents(list => [...list, emptyTech()])}
                  >
                    + Add Tech Event
                  </button>
                </div>

                {}
                <div className="step5-section">
                  <div className="step5-section-title">🎭 Non-Tech Participation</div>
                  <div className="step5-section-sub">Cultural events, sports, debates, social activities</div>
                  {errors.nt_list && <div className="list-error">⚠ {errors.nt_list}</div>}
                  {nonTechEvents.map((ev, i) => (
                    <div key={i} className="rep-section">
                      <div className="rep-header">
                        <div className="rep-title">
                          <span className="rep-num">{i + 1}</span> Non-Tech Event
                        </div>
                        {nonTechEvents.length > 1 && (
                          <button
                            className="rep-remove"
                            onClick={() =>
                              setNonTechEvents(list => list.filter((_, idx) => idx !== i))
                            }
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="form-grid">
                        <Field label="Event Name" required error={errors[`nt_eventName_${i}`]} full>
                          <input
                            className={`form-input${errors[`nt_eventName_${i}`] ? " error" : ""}`}
                            value={ev.eventName ?? ""}
                            onChange={e =>
                              setNonTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, eventName: e.target.value } : x
                                )
                              )
                            }
                            placeholder="e.g. Annual Cultural Fest"
                          />
                        </Field>
                        <Field label="Category" hint="Optional">
                          <select
                            className="form-select"
                            value={ev.category ?? ""}
                            onChange={e =>
                              setNonTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, category: e.target.value } : x
                                )
                              )
                            }
                          >
                            <option value="">Select category</option>
                            <option>Sports</option>
                            <option>Cultural</option>
                            <option>Drama / Theatre</option>
                            <option>Music</option>
                            <option>Dance</option>
                            <option>Debate</option>
                            <option>Social Service</option>
                            <option>Other</option>
                          </select>
                        </Field>
                        <Field label="Your Role" hint="Optional">
                          <input
                            className="form-input"
                            value={ev.role ?? ""}
                            onChange={e =>
                              setNonTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, role: e.target.value } : x
                                )
                              )
                            }
                            placeholder="e.g. Participant, Captain"
                          />
                        </Field>
                        <Field label="Date" hint="Optional">
                          <input
                            type="date"
                            className="form-input"
                            value={ev.date ?? ""}
                            onChange={e =>
                              setNonTechEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, date: e.target.value } : x
                                )
                              )
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                  <button
                    className="add-more-btn"
                    onClick={() => setNonTechEvents(list => [...list, emptyNonTech()])}
                  >
                    + Add Non-Tech Event
                  </button>
                </div>

                {}
                <div className="step5-section">
                  <div className="step5-section-title">🗂️ Events Organized</div>
                  <div className="step5-section-sub">Events you coordinated, managed, or volunteered for</div>
                  {errors.og_list && <div className="list-error">⚠ {errors.og_list}</div>}
                  {organizedEvents.map((ev, i) => (
                    <div key={i} className="rep-section">
                      <div className="rep-header">
                        <div className="rep-title">
                          <span className="rep-num">{i + 1}</span> Organized Event
                        </div>
                        {organizedEvents.length > 1 && (
                          <button
                            className="rep-remove"
                            onClick={() =>
                              setOrganizedEvents(list => list.filter((_, idx) => idx !== i))
                            }
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="form-grid">
                        <Field label="Event Name" required error={errors[`og_eventName_${i}`]} full>
                          <input
                            className={`form-input${errors[`og_eventName_${i}`] ? " error" : ""}`}
                            value={ev.eventName ?? ""}
                            onChange={e =>
                              setOrganizedEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, eventName: e.target.value } : x
                                )
                              )
                            }
                            placeholder="e.g. Tech Symposium 2025"
                          />
                        </Field>
                        <Field label="Your Role" required error={errors[`og_role_${i}`]}>
                          <select
                            className={`form-select${errors[`og_role_${i}`] ? " error" : ""}`}
                            value={ev.role ?? ""}
                            onChange={e =>
                              setOrganizedEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, role: e.target.value } : x
                                )
                              )
                            }
                          >
                            <option value="">Select role</option>
                            <option>Main Organizer</option>
                            <option>Co-organizer</option>
                            <option>Coordinator</option>
                            <option>Volunteer</option>
                            <option>Student Head</option>
                          </select>
                        </Field>
                        <Field label="No. of Participants" hint="Optional">
                          <input
                            type="number"
                            min={0}
                            className="form-input"
                            value={ev.participants ?? ""}
                            onChange={e =>
                              setOrganizedEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, participants: e.target.value } : x
                                )
                              )
                            }
                            placeholder="e.g. 120"
                          />
                        </Field>
                        <Field label="Date" hint="Optional">
                          <input
                            type="date"
                            className="form-input"
                            value={ev.date ?? ""}
                            onChange={e =>
                              setOrganizedEvents(list =>
                                list.map((x, idx) =>
                                  idx === i ? { ...x, date: e.target.value } : x
                                )
                              )
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                  <button
                    className="add-more-btn"
                    onClick={() => setOrganizedEvents(list => [...list, emptyOrg()])}
                  >
                    + Add Organized Event
                  </button>
                </div>
              </>
            )}

            {submitError && <div className="global-err">⚠ {submitError}</div>}
          </div>
        </div>

        {}
        <div className="ob-footer">
          {step > 1 ? (
            <button className="ob-btn-back" onClick={back}>← Back</button>
          ) : (
            <div />
          )}
          {step < STEPS.length ? (
            <button className="ob-btn-next" onClick={next}>
              Continue to {STEPS[step].label} →
            </button>
          ) : (
            <button className="ob-btn-submit" onClick={submit} disabled={submitting}>
              {submitting ? "Saving…" : "✓ Submit & Go to Dashboard"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}


function Field({
  label,
  required,
  error,
  hint,
  full,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`form-field${full ? " full" : ""}`}>
      <label className="form-label">
        {label}
        {required && <span>*</span>}
        {hint && !error && (
          <span style={{ color: "#94a3b8", fontWeight: 400, marginLeft: 6 }}>({hint})</span>
        )}
      </label>
      {children}
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}