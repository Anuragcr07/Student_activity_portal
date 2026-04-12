export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "vision", label: "Vision & Mission" },
  { id: "faculty", label: "Faculty" },
  { id: "placements", label: "Placements" },
  { id: "seminars", label: "Seminars" },
  { id: "hackathons", label: "Hackathons" },
];

export const STATS = [
  { label: "Students", value: 450, suffix: "+", icon: "◈", color: "#2563eb" },
  { label: "Events", value: 128, suffix: "+", icon: "◉", color: "#0891b2" },
  { label: "Certifications", value: 64, suffix: "+", icon: "◆", color: "#d97706" },
  { label: "Achievements", value: 32, suffix: "+", icon: "◎", color: "#059669" },
];

export const FACULTY = [
  { name: "Dr. Meera Shah", role: "Head of Department", area: "AI & Machine Learning", exp: "18 yrs", init: "MS", hue: "#2563eb" },
  { name: "Prof. Rajesh Kumar", role: "Professor", area: "Cloud Computing", exp: "14 yrs", init: "RK", hue: "#0891b2" },
  { name: "Prof. Anita Desai", role: "Asst. Professor", area: "Data Science", exp: "9 yrs", init: "AD", hue: "#d97706" },
  { name: "Dr. Vikram Nair", role: "Professor", area: "Cybersecurity", exp: "16 yrs", init: "VN", hue: "#059669" },
];

export const PLACEMENTS = [
  { batch: "2024", placed: 95, avg: "6.5 LPA", top: "18 LPA", cos: ["Google", "Microsoft", "Amazon"] },
  { batch: "2023", placed: 92, avg: "5.8 LPA", top: "16 LPA", cos: ["TCS", "Wipro", "Infosys"] },
  { batch: "2022", placed: 89, avg: "5.2 LPA", top: "14 LPA", cos: ["Accenture", "HCL", "Cognizant"] },
];

export const SEMINARS = [
  { title: "Cloud Computing with AWS", date: "Mar 15, 2025", speaker: "Arjun Mehta", tag: "Cloud", tc: "#0891b2" },
  { title: "Intro to Machine Learning", date: "Feb 20, 2025", speaker: "Dr. Priya Singh", tag: "AI/ML", tc: "#2563eb" },
  { title: "Cybersecurity Essentials", date: "Jan 10, 2025", speaker: "Ravi Sharma", tag: "Security", tc: "#dc2626" },
  { title: "Full Stack Development", date: "Dec 5, 2024", speaker: "Neha Gupta", tag: "Dev", tc: "#059669" },
];

export const HACKATHONS = [
  { title: "HackIT 2025", date: "Apr 1-2, 2025", prize: "₹50,000", n: 120, status: "Upcoming", sc: "#059669", winners: ["Anurag S.", "Priya M.", "Rohit K."] },
  { title: "Code Sprint '24", date: "Nov 15, 2024", prize: "₹30,000", n: 98, status: "Completed", sc: "#2563eb", winners: ["Aryan P.", "Sneha L.", "Dev R."] },
  { title: "AI Innovation Challenge", date: "Sep 20, 2024", prize: "₹25,000", n: 85, status: "Completed", sc: "#2563eb", winners: ["Kavya T.", "Rohan S.", "Aisha M."] },
];
