// SkillBridge – Student Skill Gap Analyzer (Dashboard UI + Logic)
const API_BASE = "/api";
const CAREER_ROLES = [
  {
    id: "frontend",
    title: "Frontend Web Developer",
    shortTitle: "Frontend Dev",
    description: "Build clean, responsive websites and interactive user interfaces.",
    skills: [
      { name: "HTML5 & Semantic Markup", short: "HTML", target: 3 },
      { name: "CSS3 & Responsive Layouts", short: "CSS", target: 3 },
      { name: "JavaScript (DOM & ES6)", short: "JS", target: 3 },
      { name: "Git & GitHub Basics", short: "Git", target: 2 },
      { name: "UI Accessibility & Usability", short: "A11y", target: 2 },
      { name: "REST API Integration", short: "APIs", target: 2 }
    ],
    tips: [
      "Rebuild a multi-page college club website using responsive Flexbox and Grid.",
      "Practice fetching public JSON data with JavaScript fetch() and displaying it cleanly.",
      "Push every project to GitHub with a clear README explaining what you built."
    ]
  },
  {
    id: "backend",
    title: "Backend Developer",
    shortTitle: "Backend Dev",
    description: "Design server logic, APIs, and databases that power web apps.",
    skills: [
      { name: "Programming Fundamentals (Python / Node / Java)", short: "Code", target: 3 },
      { name: "SQL & Relational Databases", short: "SQL", target: 3 },
      { name: "REST API Design", short: "REST", target: 3 },
      { name: "Authentication & Security Basics", short: "Auth", target: 2 },
      { name: "Git & Version Control", short: "Git", target: 2 },
      { name: "Debugging & Testing", short: "Tests", target: 2 }
    ],
    tips: [
      "Create a student task-tracker API with Create, Read, Update, and Delete routes.",
      "Practice writing SQL queries using SELECT, JOIN, and GROUP BY on sample datasets.",
      "Learn how environment variables and basic input validation keep apps safe."
    ]
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    shortTitle: "Data Analyst",
    description: "Turn raw spreadsheets and datasets into clear insights and charts.",
    skills: [
      { name: "Excel / Google Sheets Formulas", short: "Sheets", target: 3 },
      { name: "SQL Data Querying", short: "SQL", target: 3 },
      { name: "Python (Pandas & Data Cleaning)", short: "Python", target: 2 },
      { name: "Data Visualization & Charts", short: "Charts", target: 3 },
      { name: "Basic Statistics & Probability", short: "Stats", target: 2 },
      { name: "Presenting Insights Clearly", short: "Story", target: 2 }
    ],
    tips: [
      "Download a free public dataset (e.g., college placement or weather data) and clean it.",
      "Build 3 easy-to-read charts that answer a real question at a glance.",
      "Write a short 5-bullet summary explaining what your numbers mean."
    ]
  },
  {
    id: "ui-ux",
    title: "UI/UX Designer",
    shortTitle: "UI/UX Design",
    description: "Design student-friendly, accessible, and easy-to-use digital products.",
    skills: [
      { name: "Wireframing & User Flows", short: "Flows", target: 3 },
      { name: "Visual Hierarchy & Typography", short: "Type", target: 3 },
      { name: "Figma / Prototyping Tools", short: "Figma", target: 3 },
      { name: "Color Contrast & Accessibility", short: "A11y", target: 2 },
      { name: "User Interviews & Feedback", short: "UX", target: 2 },
      { name: "Basic HTML & CSS Awareness", short: "HTML/CSS", target: 2 }
    ],
    tips: [
      "Pick a campus app or form that feels confusing and sketch a simpler 3-screen redesign.",
      "Ask 3 classmates to click through your prototype and note where they hesitate.",
      "Check font sizes and color contrast so every screen is comfortable to read on mobile."
    ]
  }
];

const RATING_LEVELS = [
  { value: 0, label: "Not Started", short: "Not Started" },
  { value: 1, label: "Beginner", short: "Beginner" },
  { value: 2, label: "Intermediate", short: "Interm." },
  { value: 3, label: "Confident", short: "Confident" }
];

const SECTION_META = {
  dashboard: {
    title: "SkillBridge Overview",
    subtitle: "Student insights to accelerate your career readiness"
  },
  profile: {
    title: "Student Profile",
    subtitle: "Manage your college details and semester learning focus"
  },
  career: {
    title: "Career Goal Selection",
    subtitle: "Choose the target career path for your skill gap analysis"
  },
  assessment: {
    title: "Skill Assessment",
    subtitle: "Rate your comfort level honestly across each core role skill"
  },
  analysis: {
    title: "Skill Gap Analysis",
    subtitle: "Compare your current skills against entry-level career targets"
  },
  roadmap: {
    title: "Learning Path",
    subtitle: "Follow your personalized weekly roadmap and track progress"
  },
  "ai-assistant": {
    title: "AI Career Assistant",
    subtitle: "Get personalized learning and career guidance powered by Gemini"
  }
};

const SKILL_ICON_PALETTES = [
  { bg: "#ede9fe", color: "#5b4cf5" },
  { bg: "#dbeafe", color: "#2563eb" },
  { bg: "#dcfce7", color: "#16a34a" },
  { bg: "#fef3c7", color: "#d97706" },
  { bg: "#e0f2fe", color: "#0284c7" },
  { bg: "#f3e8ff", color: "#7c3aed" }
];

const STORAGE_KEY = "skillbridge_state_v1";

const state = {
  profileId: null,
  currentSection: "dashboard",
  hasCompletedAssessment: false,
  selectedChartIndex: 2,
  profile: {
    name: "",
    college: "",
    major: "",
    year: "",
    note: ""
  },
  selectedRoleId: "frontend",
  ratings: {},
  roadmapChecked: {}
};

// DOM References
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const sidebarClose = document.getElementById("sidebarClose");
const menuToggle = document.getElementById("menuToggle");
const topbarTitle = document.getElementById("topbarTitle");
const topbarSubtitle = document.getElementById("topbarSubtitle");
const topbarStudentChip = document.getElementById("topbarStudentChip");
const notifyDot = document.getElementById("notifyDot");
const sidebarFooterDesc = document.getElementById("sidebarFooterDesc");

const navButtons = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".page-section");

// Dashboard KPIs & Widgets
const kpiReadinessNum = document.getElementById("kpiReadinessNum");
const kpiReadinessStatus = document.getElementById("kpiReadinessStatus");
const kpiDonutArc = document.getElementById("kpiDonutArc");
const kpiSkillsCount = document.getElementById("kpiSkillsCount");
const kpiSkillsSub = document.getElementById("kpiSkillsSub");
const kpiOnTrackValue = document.getElementById("kpiOnTrackValue");
const kpiOnTrackSub = document.getElementById("kpiOnTrackSub");
const kpiRoadmapValue = document.getElementById("kpiRoadmapValue");
const kpiRoadmapSub = document.getElementById("kpiRoadmapSub");

const dashSkillsTable = document.getElementById("dashSkillsTable");
const dashChartRoleLabel = document.getElementById("dashChartRoleLabel");
const readinessChartWrap = document.getElementById("readinessChartWrap");
const dashGapDonutArc = document.getElementById("dashGapDonutArc");
const dashGapMatchPct = document.getElementById("dashGapMatchPct");
const dashGapProfileName = document.getElementById("dashGapProfileName");
const dashGapTargetRole = document.getElementById("dashGapTargetRole");
const dashGapAlertTitle = document.getElementById("dashGapAlertTitle");
const dashGapAlertSub = document.getElementById("dashGapAlertSub");
const dashRecommendedList = document.getElementById("dashRecommendedList");
const dashCoverageYear = document.getElementById("dashCoverageYear");
const dashRadarWrap = document.getElementById("dashRadarWrap");
const dashCoverageCallout = document.getElementById("dashCoverageCallout");
const dashBannerText = document.getElementById("dashBannerText");
const dashBannerBtn = document.getElementById("dashBannerBtn");

// Forms & Subpages
const profileForm = document.getElementById("profileForm");
const profileError = document.getElementById("profileError");

const careerGrid = document.getElementById("careerGrid");
const careerError = document.getElementById("careerError");
const toAssessmentBtn = document.getElementById("toAssessmentBtn");

const assessmentForm = document.getElementById("assessmentForm");
const selectedRoleBanner = document.getElementById("selectedRoleBanner");
const skillsList = document.getElementById("skillsList");

const analysisEmptyState = document.getElementById("analysisEmptyState");
const analysisContent = document.getElementById("analysisContent");
const summaryStudentTag = document.getElementById("summaryStudentTag");
const summaryRoleTitle = document.getElementById("summaryRoleTitle");
const summaryMessage = document.getElementById("summaryMessage");
const readinessPercent = document.getElementById("readinessPercent");
const readinessBarTrack = document.getElementById("readinessBarTrack");
const readinessBarFill = document.getElementById("readinessBarFill");
const skillComparisonList = document.getElementById("skillComparisonList");
const strengthsList = document.getElementById("strengthsList");
const gapsList = document.getElementById("gapsList");

const roadmapEmptyState = document.getElementById("roadmapEmptyState");
const roadmapContent = document.getElementById("roadmapContent");
const roadmapRoleTag = document.getElementById("roadmapRoleTag");
const roadmapHeading = document.getElementById("roadmapHeading");
const roadmapProgressCount = document.getElementById("roadmapProgressCount");
const roadmapProgressFill = document.getElementById("roadmapProgressFill");
const roadmapPhases = document.getElementById("roadmapPhases");
const resetAllBtn = document.getElementById("resetAllBtn");

function init() {
  loadState();
  populateProfileForm();
  renderCareerCards();
  renderSkillAssessment();
  renderDashboard();
  renderAnalysis();
  renderRoadmap();
  attachEventListeners();
  showSection("dashboard");
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const parsed = JSON.parse(saved);
    state.profileId = parsed.profileId || null;
    if (parsed.profile) state.profile = { ...state.profile, ...parsed.profile };
    if (parsed.selectedRoleId) state.selectedRoleId = parsed.selectedRoleId;
    if (parsed.ratings) state.ratings = parsed.ratings;
    if (parsed.roadmapChecked) state.roadmapChecked = parsed.roadmapChecked;
    if (typeof parsed.hasCompletedAssessment === "boolean") {
      state.hasCompletedAssessment = parsed.hasCompletedAssessment;
    }
  } catch (err) {
    // Ignore storage errors
  }
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        profileId: state.profileId,
        hasCompletedAssessment: state.hasCompletedAssessment,
        profile: state.profile,
        selectedRoleId: state.selectedRoleId,
        ratings: state.ratings,
        roadmapChecked: state.roadmapChecked
      })
    );
  } catch (err) {
    // Ignore storage errors
  }
}

function getSelectedRole() {
  return CAREER_ROLES.find((role) => role.id === state.selectedRoleId) || CAREER_ROLES[0];
}

function isProfileComplete() {
  const { name, college, major, year } = state.profile;
  return Boolean(name && college && major && year);
}

function hasCompletedCurrentRole() {
  const role = getSelectedRole();
  const roleRatings = state.ratings[role.id];
  return (
    state.hasCompletedAssessment &&
    Boolean(roleRatings) &&
    role.skills.every((skill) => typeof roleRatings[skill.name] === "number")
  );
}

function computeAnalysisData() {
  const role = getSelectedRole();
  const roleRatings = state.ratings[role.id] || {};
  let totalTarget = 0;
  let totalEarned = 0;
  const comparisons = [];
  const strengths = [];
  const gaps = [];

  role.skills.forEach((skill) => {
    const hasRating = typeof roleRatings[skill.name] === "number";
    const current = hasRating ? roleRatings[skill.name] : 0;
    const target = skill.target;
    totalTarget += target;
    totalEarned += Math.min(current, target);

    const currentLabel = RATING_LEVELS.find((lvl) => lvl.value === current)?.label || "Not Started";
    const targetLabel = RATING_LEVELS.find((lvl) => lvl.value === target)?.label || "Intermediate";
    const targetShort = RATING_LEVELS.find((lvl) => lvl.value === target)?.short || "Interm.";
    const gapSize = Math.max(0, target - current);

    comparisons.push({
      name: skill.name,
      short: skill.short,
      current,
      target,
      currentLabel,
      targetLabel,
      targetShort,
      gapSize
    });

    if (current >= target) {
      strengths.push({
        name: skill.name,
        detail: `Your level: ${currentLabel} (Meets ${targetLabel} goal)`
      });
    } else {
      gaps.push({
        name: skill.name,
        gapSize,
        currentLabel,
        targetLabel,
        detail: `Your level: ${currentLabel} → Goal: ${targetLabel}`
      });
    }
  });

  gaps.sort((a, b) => b.gapSize - a.gapSize);
  const percent = totalTarget > 0 ? Math.round((totalEarned / totalTarget) * 100) : 0;

  return { role, comparisons, strengths, gaps, percent };
}

function getRoadmapPhases(role, gaps) {
  const phases = [];

  if (gaps.length > 0) {
    phases.push({
      tag: "Phase 1 • Weeks 1–2",
      title: "Close Your Priority Skill Gaps",
      items: gaps.slice(0, 3).map((gap, i) => ({
        id: `gap-${i}-${gap.name}`,
        text: `Build confidence in ${gap.name} (move from ${gap.currentLabel} to ${gap.targetLabel}).`
      }))
    });
  } else {
    phases.push({
      tag: "Phase 1 • Week 1",
      title: "Sharpen Your Core Fundamentals",
      items: [
        {
          id: "gap-none-review",
          text: `Review key ${role.title} concepts and pick one advanced topic to explore.`
        }
      ]
    });
  }

  phases.push({
    tag: "Phase 2 • Weeks 3–4",
    title: "Practice With Real Student Projects",
    items: role.tips.map((tip, i) => ({
      id: `tip-${i}`,
      text: tip
    }))
  });

  const phase3Items = [
    {
      id: "portfolio-share",
      text: "Share your completed project with classmates or a college club mentor for feedback."
    }
  ];
  if (state.profile.note) {
    phase3Items.unshift({
      id: "semester-note",
      text: `Work toward your semester goal: "${state.profile.note}"`
    });
  }

  phases.push({
    tag: "Phase 3 • Week 5+",
    title: "Review & Portfolio Readiness",
    items: phase3Items
  });

  return phases;
}

function getRoadmapProgressStats(role, gaps) {
  const phases = getRoadmapPhases(role, gaps);
  const checkedMap = state.roadmapChecked[role.id] || {};
  const allIds = phases.flatMap((p) => p.items.map((item) => item.id));
  const completedCount = allIds.filter((id) => Boolean(checkedMap[id])).length;
  const totalCount = allIds.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  return { phases, completedCount, totalCount, pct };
}

// Navigation & Mobile Drawer
function openMobileSidebar() {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.add("open");
  menuToggle.setAttribute("aria-expanded", "true");
}

function closeMobileSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

function showSection(sectionId) {
  if (!SECTION_META[sectionId]) sectionId = "dashboard";
  state.currentSection = sectionId;

  sections.forEach((section) => {
    section.classList.toggle("active", section.id === `section-${sectionId}`);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionId);
  });

  topbarTitle.textContent = SECTION_META[sectionId].title;
  topbarSubtitle.textContent = SECTION_META[sectionId].subtitle;

  if (sectionId === "dashboard") {
    renderDashboard();
  } else if (sectionId === "assessment") {
    renderSkillAssessment();
  } else if (sectionId === "analysis") {
    renderAnalysis();
  } else if (sectionId === "roadmap") {
    renderRoadmap();
  }

  closeMobileSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function attachEventListeners() {
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => showSection(btn.dataset.section));
  });

  document.getElementById("brandLink").addEventListener("click", (event) => {
    event.preventDefault();
    showSection("dashboard");
  });

  const mobileBrandLink = document.getElementById("mobileBrandLink");
  if (mobileBrandLink) {
    mobileBrandLink.addEventListener("click", (event) => {
      event.preventDefault();
      showSection("dashboard");
    });
  }

  document.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => showSection(btn.dataset.go));
  });

  menuToggle.addEventListener("click", openMobileSidebar);
  sidebarClose.addEventListener("click", closeMobileSidebar);
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  profileForm.addEventListener("submit", handleProfileSubmit);

  toAssessmentBtn.addEventListener("click", () => {
    if (!state.selectedRoleId) {
      careerError.textContent = "Please select a career goal before moving to the skill assessment.";
      return;
    }
    careerError.textContent = "";
    saveState();
    showSection("assessment");
  });


  assessmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!state.profileId) {
      alert("Please save your student profile first.");
      showSection("profile");
      return;
    }

    const role = getSelectedRole();

    if (!state.ratings[role.id]) {
      state.ratings[role.id] = {};
    }

    role.skills.forEach((skill, index) => {
      const checked = assessmentForm.querySelector(
        `input[name="skill-${index}"]:checked`
      );

      state.ratings[role.id][skill.name] =
        checked ? Number(checked.value) : 1;
    });

    try {
      const response = await fetch(`${API_BASE}/assessment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          profile_id: state.profileId,
          role_id: role.id,
          ratings: state.ratings[role.id],
          roadmap_checked: state.roadmapChecked[role.id] || {}
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save assessment.");
      }

      state.hasCompletedAssessment = true;

      saveState();
      renderDashboard();
      showSection("analysis");

    } catch (error) {
      console.error("Assessment saving error:", error);
      alert(error.message);
    }
  });

  resetAllBtn.addEventListener("click", handleResetAll);
  // Gemini AI Career Assistant
  // Gemini AI Career Assistant
  const aiChatForm = document.getElementById("aiChatForm");
  const aiChatInput = document.getElementById("aiChatInput");
  const aiChatMessages = document.getElementById("aiChatMessages");
  const aiSendBtn = document.getElementById("aiSendBtn");

  if (aiChatForm && aiChatInput && aiChatMessages && aiSendBtn) {
    aiChatForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const message = aiChatInput.value.trim();
      if (!message) return;

      const userMessage = document.createElement("div");
      userMessage.className = "ai-message ai-message-user";
      userMessage.textContent = message;
      aiChatMessages.appendChild(userMessage);

      aiChatInput.value = "";
      aiSendBtn.disabled = true;
      aiSendBtn.textContent = "Thinking...";

      const loadingMessage = document.createElement("div");
      loadingMessage.className = "ai-message ai-message-bot";
      loadingMessage.textContent = "SkillBridge AI is thinking...";
      aiChatMessages.appendChild(loadingMessage);

      aiChatMessages.scrollTop = aiChatMessages.scrollHeight;

      try {
        const response = await fetch(`${API_BASE}/ai/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to get AI response.");
        }

        loadingMessage.textContent =
          result.reply || "No response was returned.";

      } catch (error) {
        loadingMessage.textContent =
          error.message || "Unable to contact SkillBridge AI.";
      } finally {
        aiSendBtn.disabled = false;
        aiSendBtn.textContent = "Send";
        aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
        aiChatInput.focus();
      }
    });
  }
}
// =========================================================
// Dashboard Rendering (Reference Visual Match)
// =========================================================
function renderDashboard() {
  const role = getSelectedRole();
  const assessed = hasCompletedCurrentRole();
  const { comparisons, strengths, gaps, percent } = computeAnalysisData();
  const roadmapStats = assessed ? getRoadmapProgressStats(role, gaps) : { pct: 0, completedCount: 0, totalCount: 0 };

  // Topbar & Sidebar sync
  if (state.profile.name) {
    const yearSuffix = state.profile.year ? ` • ${state.profile.year}` : "";
    topbarStudentChip.textContent = `${state.profile.name}${yearSuffix}`;
    dashGapProfileName.textContent = state.profile.name;
  } else {
    topbarStudentChip.textContent = "Guest Student";
    dashGapProfileName.textContent = "Guest Student";
  }

  dashCoverageYear.textContent = state.profile.year || "College";
  dashGapTargetRole.textContent = role.title;
  dashChartRoleLabel.textContent = role.shortTitle;
  notifyDot.style.display = assessed && gaps.length > 0 ? "block" : "none";
  sidebarFooterDesc.textContent = assessed
    ? `${role.shortTitle}: ${percent}% ready`
    : "100% free skill gap insights & study roadmap.";

  // KPI 1: Readiness Score + Mini Donut
  const displayScore = assessed ? percent : 0;
  kpiReadinessNum.textContent = String(displayScore);
  const miniCircumference = 138.23;
  kpiDonutArc.style.strokeDashoffset = String(miniCircumference * (1 - displayScore / 100));

  if (!assessed) {
    kpiReadinessStatus.textContent = "Pending Check";
    kpiReadinessStatus.className = "kpi-status status-indigo";
  } else if (percent >= 75) {
    kpiReadinessStatus.textContent = "High Readiness";
    kpiReadinessStatus.className = "kpi-status status-green";
  } else if (percent >= 45) {
    kpiReadinessStatus.textContent = "Growing Steady";
    kpiReadinessStatus.className = "kpi-status status-indigo";
  } else {
    kpiReadinessStatus.textContent = "Getting Started";
    kpiReadinessStatus.className = "kpi-status status-indigo";
  }

  // KPI 2: Skills Tracked
  kpiSkillsCount.textContent = String(role.skills.length);
  kpiSkillsSub.textContent = assessed
    ? `${strengths.length} meeting target`
    : `${role.shortTitle} track`;

  // KPI 3: Skills On Track
  kpiOnTrackValue.textContent = assessed ? `${strengths.length}/${role.skills.length}` : `0/${role.skills.length}`;
  kpiOnTrackSub.textContent = assessed ? "Met target goal" : "Complete check first";

  // KPI 4: Roadmap Score
  kpiRoadmapValue.textContent = assessed ? `${roadmapStats.pct}%` : "0%";
  kpiRoadmapSub.textContent = assessed
    ? `${roadmapStats.completedCount}/${roadmapStats.totalCount} steps done`
    : "On Track";

  // Row 2 Left: Role Skills by Level
  dashSkillsTable.innerHTML = "";
  comparisons.slice(0, 5).forEach((item, index) => {
    const palette = SKILL_ICON_PALETTES[index % SKILL_ICON_PALETTES.length];
    const barPct = assessed
      ? Math.max(12, Math.min(100, Math.round((item.current / 3) * 100)))
      : 14;

    let fillClass = "fill-slate";
    let statusColor = "#64748b";
    let levelLabel = assessed ? item.currentLabel : "Pending";

    if (assessed) {
      if (item.current >= 3) {
        fillClass = "fill-violet";
        statusColor = "#16a34a";
      } else if (item.current === 2) {
        fillClass = "fill-violet";
        statusColor = "#5b4cf5";
      } else if (item.current === 1) {
        fillClass = "fill-teal";
        statusColor = "#16a34a";
      } else {
        fillClass = "fill-amber";
        statusColor = "#d97706";
      }
    }

    const row = document.createElement("div");
    row.className = "dash-skill-row";
    row.innerHTML = `
      <div class="skill-name-cell">
        <span class="skill-icon-dot" style="background:${palette.bg}; color:${palette.color};">
          ${item.short.slice(0, 2).toUpperCase()}
        </span>
        <span title="${item.name}">${item.name}</span>
      </div>
      <div class="skill-bar-cell">
        <div class="skill-pill-track">
          <div class="skill-pill-fill ${fillClass}" style="width:${barPct}%"></div>
        </div>
        <span class="skill-level-text" style="color:${statusColor};">${levelLabel}</span>
      </div>
      <div class="skill-target-cell">${item.targetShort}</div>
    `;
    dashSkillsTable.appendChild(row);
  });

  // Row 2 Right: Inline SVG Area Chart
  renderReadinessAreaChart(comparisons, assessed);

  // Row 3 Card 1: Skill Gap Donut Card
  const largeCircumference = 263.89;
  dashGapMatchPct.textContent = `${displayScore}%`;
  dashGapDonutArc.style.strokeDashoffset = String(largeCircumference * (1 - displayScore / 100));

  if (!assessed) {
    dashGapAlertTitle.textContent = "Complete your skill assessment";
    dashGapAlertSub.textContent = "Rate your skills to see missing priority areas.";
  } else if (gaps.length > 0) {
    dashGapAlertTitle.textContent = `You are missing ${gaps.length} target skill${gaps.length === 1 ? "" : "s"}`;
    dashGapAlertSub.textContent = "Practice them to increase your match score.";
  } else {
    dashGapAlertTitle.textContent = "You meet every target skill!";
    dashGapAlertSub.textContent = "Explore your roadmap for portfolio projects.";
  }

  // Row 3 Card 2: Recommended Skills (Priority Gaps)
  dashRecommendedList.innerHTML = "";
  const sortedForRecs = [...comparisons].sort((a, b) => b.gapSize - a.gapSize).slice(0, 5);
  sortedForRecs.forEach((item, index) => {
    const palette = SKILL_ICON_PALETTES[(index + 1) % SKILL_ICON_PALETTES.length];
    let pillClass = "impact-ready";
    let pillLabel = "On Track";

    if (!assessed) {
      pillClass = item.target >= 3 ? "impact-high" : "impact-medium";
      pillLabel = item.target >= 3 ? "Core Skill" : "Key Skill";
    } else if (item.gapSize >= 2) {
      pillClass = "impact-high";
      pillLabel = "High Impact";
    } else if (item.gapSize === 1) {
      pillClass = "impact-medium";
      pillLabel = "Medium Impact";
    }

    const li = document.createElement("li");
    li.className = "recommended-item";
    li.innerHTML = `
      <div class="recommended-left">
        <span class="skill-icon-dot" style="background:${palette.bg}; color:${palette.color};">
          ${item.short.slice(0, 2).toUpperCase()}
        </span>
        <span title="${item.name}">${item.name}</span>
      </div>
      <span class="impact-pill ${pillClass}">${pillLabel}</span>
    `;
    dashRecommendedList.appendChild(li);
  });

  // Row 3 Card 3: Radar Coverage Map + Callout
  renderSkillRadarChart(comparisons, assessed);
  if (!assessed) {
    dashCoverageCallout.textContent = `${role.skills[0].short} & ${role.skills[2].short} are top core skills for ${role.shortTitle}.`;
  } else if (gaps.length > 0) {
    dashCoverageCallout.textContent = `${gaps[0].name} is your #1 gap to raise readiness.`;
  } else {
    dashCoverageCallout.textContent = `Balanced coverage across all ${role.skills.length} ${role.shortTitle} skills.`;
  }

  // Row 4: Bottom CTA Banner
  if (!isProfileComplete()) {
    dashBannerText.textContent = "Add your student profile and complete a 2-minute skill check.";
    dashBannerBtn.textContent = "Start With Profile →";
    dashBannerBtn.dataset.go = "profile";
  } else if (!assessed) {
    dashBannerText.textContent = `Ready, ${state.profile.name}? Rate your ${role.shortTitle} skills to unlock your roadmap.`;
    dashBannerBtn.textContent = "Start Skill Check →";
    dashBannerBtn.dataset.go = "assessment";
  } else {
    dashBannerText.textContent = "Track emerging skills and complete your personalized weekly learning steps.";
    dashBannerBtn.textContent = "Explore Learning Path →";
    dashBannerBtn.dataset.go = "roadmap";
  }
}
function renderReadinessAreaChart(comparisons, assessed) {
  const width = 440;
  const height = 220;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const points = comparisons.map((item, idx) => {
    // Before assessment, plot target curve softly so the chart still looks informative
    const pct = assessed ? Math.round((item.current / 3) * 100) : Math.round((item.target / 3) * 65);
    const x = comparisons.length > 1
      ? padLeft + (idx / (comparisons.length - 1)) * chartW
      : padLeft + chartW / 2;
    const y = padTop + chartH - (pct / 100) * chartH;
    return { x, y, pct, label: item.short, levelText: assessed ? item.currentLabel : "Target Preview" };
  });

  const activeIdx = Math.min(state.selectedChartIndex, points.length - 1);
  const activePt = points[activeIdx];

  const yTicks = [
    { val: 100, text: "100%" },
    { val: 75, text: "75%" },
    { val: 50, text: "50%" },
    { val: 25, text: "25%" },
    { val: 0, text: "0%" }
  ];

  const gridMarkup = yTicks
    .map((tick) => {
      const y = padTop + chartH - (tick.val / 100) * chartH;
      return `
        <line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" />
        <text class="chart-axis-text" x="${padLeft - 8}" y="${y + 3}" text-anchor="end">${tick.text}</text>
      `;
    })
    .join("");

  const xLabelsMarkup = points
    .map(
      (pt) => `<text class="chart-axis-text" x="${pt.x}" y="${height - 10}" text-anchor="middle">${pt.label}</text>`
    )
    .join("");

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  const circlesMarkup = points
    .map(
      (pt, idx) => `
      <circle
        class="chart-point"
        data-chart-idx="${idx}"
        cx="${pt.x.toFixed(1)}"
        cy="${pt.y.toFixed(1)}"
        r="${idx === activeIdx ? 5.5 : 4}"
        fill="#ffffff"
        stroke="#5b4cf5"
        stroke-width="2.5"
      />
    `
    )
    .join("");

  // Clamp tooltip inside SVG bounds
  const tipW = 104;
  const tipH = 38;
  const tipX = Math.max(padLeft, Math.min(width - padRight - tipW, activePt.x - tipW / 2));
  const tipY = Math.max(4, activePt.y - tipH - 12);

  readinessChartWrap.innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Skill readiness chart across role skills">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5b4cf5" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#5b4cf5" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${gridMarkup}
      ${xLabelsMarkup}
      <path d="${areaPath}" fill="url(#areaGrad)" />
      <path d="${linePath}" fill="none" stroke="#5b4cf5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="${activePt.x.toFixed(1)}" y1="${padTop}" x2="${activePt.x.toFixed(1)}" y2="${padTop + chartH}" stroke="#c7d2fe" stroke-dasharray="3 3" />
      ${circlesMarkup}
      <g>
        <rect x="${tipX.toFixed(1)}" y="${tipY.toFixed(1)}" width="${tipW}" height="${tipH}" rx="8" fill="#5b4cf5" />
        <text x="${(tipX + tipW / 2).toFixed(1)}" y="${(tipY + 16).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${activePt.label}: ${activePt.pct}%</text>
        <text x="${(tipX + tipW / 2).toFixed(1)}" y="${(tipY + 29).toFixed(1)}" text-anchor="middle" fill="#e0e7ff" font-size="9.5">${activePt.levelText}</text>
      </g>
    </svg>
  `;

  readinessChartWrap.querySelectorAll(".chart-point").forEach((dot) => {
    dot.addEventListener("click", () => {
      state.selectedChartIndex = Number(dot.dataset.chartIdx);
      renderReadinessAreaChart(comparisons, assessed);
    });
  });
}

function renderSkillRadarChart(comparisons, assessed) {
  const size = 152;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 54;
  const count = comparisons.length;

  const getPoint = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio
    };
  };

  const rings = [0.33, 0.66, 1]
    .map((r) => {
      const pts = comparisons
        .map((_, idx) => {
          const p = getPoint(idx, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(" ");
      return `<polygon points="${pts}" fill="none" stroke="#e2e8f0" stroke-width="1" />`;
    })
    .join("");

  const axes = comparisons
    .map((_, idx) => {
      const p = getPoint(idx, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" />`;
    })
    .join("");

  const targetPoly = comparisons
    .map((item, idx) => {
      const p = getPoint(idx, item.target / 3);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const currentPoly = comparisons
    .map((item, idx) => {
      const ratio = assessed ? Math.max(0.18, item.current / 3) : 0.25;
      const p = getPoint(idx, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const vertexDots = comparisons
    .map((item, idx) => {
      const ratio = assessed ? Math.max(0.18, item.current / 3) : 0.25;
      const p = getPoint(idx, ratio);
      const color = !assessed
        ? "#94a3b8"
        : item.current >= 3
          ? "#5b4cf5"
          : item.current === 2
            ? "#3b82f6"
            : item.current === 1
              ? "#2dd4bf"
              : "#cbd5e1";
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="${color}" stroke="#ffffff" stroke-width="1.2" />`;
    })
    .join("");

  dashRadarWrap.innerHTML = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Skill coverage radar">
      ${rings}
      ${axes}
      <polygon points="${targetPoly}" fill="rgba(59, 130, 246, 0.1)" stroke="#93c5fd" stroke-width="1.4" stroke-dasharray="3 2" />
      <polygon points="${currentPoly}" fill="rgba(91, 76, 245, 0.24)" stroke="#5b4cf5" stroke-width="2" />
      ${vertexDots}
    </svg>
  `;
}

// =========================================================
// Profile, Career, Assessment, Analysis & Roadmap Sections
// =========================================================
function populateProfileForm() {
  document.getElementById("studentName").value = state.profile.name || "";
  document.getElementById("collegeName").value = state.profile.college || "";
  document.getElementById("degreeMajor").value = state.profile.major || "";
  document.getElementById("studyYear").value = state.profile.year || "";
  document.getElementById("learningGoalNote").value = state.profile.note || "";
}


async function handleProfileSubmit(event) {
  event.preventDefault();

  const name = document.getElementById("studentName").value.trim();
  const college = document.getElementById("collegeName").value.trim();
  const major = document.getElementById("degreeMajor").value.trim();
  const year = document.getElementById("studyYear").value;
  const note = document.getElementById("learningGoalNote").value.trim();

  if (!name || !college || !major || !year) {
    profileError.textContent =
      "Please fill in your name, college, degree, and year of study.";
    return;
  }

  profileError.textContent = "";

  try {
    const response = await fetch(`${API_BASE}/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: state.profileId,
        name,
        college,
        major,
        year,
        note,
        selected_role_id: state.selectedRoleId
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to save profile.");
    }

    state.profileId = result.id;
    state.profile = { name, college, major, year, note };

    saveState();
    renderDashboard();
    showSection("career");

  } catch (error) {
    console.error("Profile saving error:", error);
    profileError.textContent = error.message;
  }
}


function renderCareerCards() {
  careerGrid.innerHTML = "";

  CAREER_ROLES.forEach((role) => {
    const isSelected = role.id === state.selectedRoleId;
    const card = document.createElement("button");
    card.type = "button";
    card.className = `career-card${isSelected ? " selected" : ""}`;
    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", String(isSelected));

    const tagsMarkup = role.skills
      .slice(0, 4)
      .map((skill) => `<span class="skill-tag">${skill.name}</span>`)
      .join("");

    card.innerHTML = `
      <div class="career-card-top">
        <h3>${role.title}</h3>
        <span class="career-check">${isSelected ? "Selected" : "Choose"}</span>
      </div>
      <p>${role.description}</p>
      <div class="skill-tags">${tagsMarkup}</div>
    `;

    card.addEventListener("click", () => {
      state.selectedRoleId = role.id;
      careerError.textContent = "";
      saveState();
      renderCareerCards();
      renderDashboard();
    });

    careerGrid.appendChild(card);
  });
}

function renderSkillAssessment() {
  const role = getSelectedRole();
  if (!state.ratings[role.id]) {
    state.ratings[role.id] = {};
  }

  selectedRoleBanner.innerHTML = `
    <div>
      <span>Target Career: </span>
      <strong>${role.title}</strong>
    </div>
    <small>${role.skills.length} core skills to rate</small>
  `;

  skillsList.innerHTML = "";

  role.skills.forEach((skill, index) => {
    const savedRating =
      typeof state.ratings[role.id][skill.name] === "number"
        ? state.ratings[role.id][skill.name]
        : 1;

    const targetLabel = RATING_LEVELS.find((lvl) => lvl.value === skill.target)?.label || "Intermediate";
    const row = document.createElement("div");
    row.className = "skill-row";

    const optionsMarkup = RATING_LEVELS.map((level) => {
      const inputId = `skill-${role.id}-${index}-${level.value}`;
      const checked = savedRating === level.value ? "checked" : "";
      return `
        <div class="rating-option">
          <input
            type="radio"
            id="${inputId}"
            name="skill-${index}"
            value="${level.value}"
            ${checked}
          />
          <label for="${inputId}">${level.label}</label>
        </div>
      `;
    }).join("");

    row.innerHTML = `
      <div class="skill-row-header">
        <h3>${skill.name}</h3>
        <span class="skill-target">Target level: ${targetLabel}</span>
      </div>
      <div class="rating-options">${optionsMarkup}</div>
    `;

    row.querySelectorAll('input[type="radio"]').forEach((radio) => {
      radio.addEventListener("change", (event) => {
        state.ratings[role.id][skill.name] = Number(event.target.value);
        saveState();
      });
    });

    skillsList.appendChild(row);
  });
}

async function fetchBackendAnalysis() {
  if (!state.profileId) {
    console.error("Student profile ID is missing.");
    return null;
  }

  const role = getSelectedRole();

  try {
    const response = await fetch(
      `${API_BASE}/analysis/${state.profileId}/${role.id}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to fetch analysis.");
    }
    console.log("Backend Analysis Data:", result);
    return result;

  } catch (error) {
    console.error("Backend analysis error:", error);
    return null;
  }
}

async function saveRoadmapToBackend(roleId) {
  if (!state.profileId) {
    console.error("Student profile ID is missing.");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/roadmap`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        profile_id: state.profileId,
        role_id: roleId,
        roadmap_checked: state.roadmapChecked[roleId]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to save roadmap progress.");
    }

    console.log("Roadmap progress saved:", result.message);

  } catch (error) {
    console.error("Roadmap save error:", error);
  }
}
async function renderAnalysis() {
  if (!hasCompletedCurrentRole()) {
    analysisEmptyState.hidden = false;
    analysisContent.hidden = true;
    return;
  }

  analysisEmptyState.hidden = true;
  analysisContent.hidden = false;

  // Get existing display information as a fallback
  const localData = computeAnalysisData();

  // Fetch the latest analysis from Flask backend
  const backendData = await fetchBackendAnalysis();

  const role = localData.role;
  const comparisons = localData.comparisons;

  // Use backend values when available
  const percent = backendData
    ? backendData.readiness_percent
    : localData.percent;

  const strengths = backendData
    ? backendData.strengths.map((item) => {
      const localItem = localData.strengths.find(
        (skill) => skill.name === item.name
      );

      return {
        name: item.name,
        detail: localItem
          ? localItem.detail
          : "You have reached the target level for this skill."
      };
    })
    : localData.strengths;

  const gaps = backendData
    ? backendData.gaps.map((item) => {
      const localItem = localData.gaps.find(
        (skill) => skill.name === item.name
      );

      return {
        name: item.name,
        gapSize: item.gap,
        detail: localItem
          ? localItem.detail
          : `Current level: ${item.current}. Target level: ${item.target}.`
      };
    })
    : localData.gaps;

  const studentDisplay = state.profile.name
    ? `${state.profile.name} • ${state.profile.major || "College Student"} (${state.profile.year || "In College"})`
    : "College Student";

  summaryStudentTag.textContent = studentDisplay;
  summaryRoleTitle.textContent = backendData
    ? backendData.role_title
    : role.title;

  readinessPercent.textContent = `${percent}%`;
  readinessBarTrack.setAttribute("aria-valuenow", String(percent));
  readinessBarFill.style.width = `${percent}%`;

  if (percent >= 80) {
    summaryMessage.textContent =
      "Great work! You already cover most core skills for this role. Focus on building real projects to stand out.";
  } else if (percent >= 50) {
    summaryMessage.textContent =
      "You have a solid foundation! Closing your top 2 or 3 gaps below will make you much stronger for internships.";
  } else {
    summaryMessage.textContent =
      "You are just getting started, and that is completely normal. Pick one priority skill below and practice a little every week.";
  }

  skillComparisonList.innerHTML = "";

  comparisons.forEach((item) => {
    const ratio = item.target > 0
      ? Math.min(100, Math.round((item.current / item.target) * 100))
      : 100;

    const isMet = item.gapSize === 0;

    const statusPillClass = isMet
      ? "pill-good"
      : item.gapSize >= 2
        ? "pill-priority"
        : "pill-practice";

    const statusText = isMet
      ? "On Track"
      : item.gapSize >= 2
        ? "High Priority"
        : "Practice Next";

    const row = document.createElement("div");
    row.className = "comparison-row";

    row.innerHTML = `
      <div class="comparison-top">
        <strong>${item.name}</strong>
        <div class="comparison-meta">
          <span>${item.currentLabel} / Goal: ${item.targetLabel}</span>
          <span class="level-pill ${statusPillClass}">${statusText}</span>
        </div>
      </div>
      <div class="mini-bar-track">
        <div class="mini-bar-fill ${isMet ? "bar-good" : ""}" style="width: ${ratio}%"></div>
      </div>
    `;

    skillComparisonList.appendChild(row);
  });

  strengthsList.innerHTML = "";

  if (strengths.length === 0) {
    strengthsList.innerHTML = `
      <li class="result-item">
        <div>
          <strong>Ready to build from scratch</strong>
          <small>Every skill you practice from the gap list will quickly raise your readiness score.</small>
        </div>
      </li>
    `;
  } else {
    strengths.forEach((item) => {
      const li = document.createElement("li");
      li.className = "result-item";

      li.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          <small>${item.detail}</small>
        </div>
        <span class="level-pill pill-good">On Track</span>
      `;

      strengthsList.appendChild(li);
    });
  }

  gapsList.innerHTML = "";

  if (gaps.length === 0) {
    gapsList.innerHTML = `
      <li class="result-item">
        <div>
          <strong>No major skill gaps found!</strong>
          <small>You meet all target levels for this track. Open Learning Path for project ideas.</small>
        </div>
        <span class="level-pill pill-good">Ready</span>
      </li>
    `;
  } else {
    gaps.forEach((item) => {
      const isHighPriority = item.gapSize >= 2;

      const li = document.createElement("li");
      li.className = "result-item";

      li.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          <small>${item.detail}</small>
        </div>
        <span class="level-pill ${isHighPriority ? "pill-priority" : "pill-practice"}">
          ${isHighPriority ? "High Priority" : "Practice Next"}
        </span>
      `;

      gapsList.appendChild(li);
    });
  }
}

function renderRoadmap() {
  if (!hasCompletedCurrentRole()) {
    roadmapEmptyState.hidden = false;
    roadmapContent.hidden = true;
    return;
  }

  roadmapEmptyState.hidden = true;
  roadmapContent.hidden = false;

  const { role, gaps } = computeAnalysisData();

  roadmapRoleTag.textContent = `${role.title} Track`;
  roadmapHeading.textContent = state.profile.name
    ? `${state.profile.name}'s Learning Roadmap`
    : "Step-by-Step Study Plan";

  if (!state.roadmapChecked[role.id]) {
    state.roadmapChecked[role.id] = {};
  }

  const phases = getRoadmapPhases(role, gaps);
  roadmapPhases.innerHTML = "";

  const updateProgressBar = () => {
    const stats = getRoadmapProgressStats(role, gaps);

    roadmapProgressCount.textContent =
      `${stats.completedCount} of ${stats.totalCount} completed`;

    roadmapProgressFill.style.width = `${stats.pct}%`;
  };

  phases.forEach((phase) => {
    const card = document.createElement("article");
    card.className = "phase-card";

    card.innerHTML = `
      <div class="phase-header">
        <span class="phase-tag">${phase.tag}</span>
        <h3>${phase.title}</h3>
      </div>
    `;

    const list = document.createElement("ul");
    list.className = "roadmap-checklist";

    phase.items.forEach((item) => {
      const isDone = Boolean(
        state.roadmapChecked[role.id][item.id]
      );

      const li = document.createElement("li");
      li.className = `roadmap-item${isDone ? " done" : ""}`;

      const checkboxId =
        `roadmap-${role.id}-${item.id}`.replace(
          /[^a-zA-Z0-9_-]/g,
          "_"
        );

      const label = document.createElement("label");
      label.setAttribute("for", checkboxId);

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = checkboxId;
      checkbox.checked = isDone;

      const textSpan = document.createElement("span");
      textSpan.className = "roadmap-item-text";
      textSpan.textContent = item.text;

      checkbox.addEventListener("change", async () => {
        state.roadmapChecked[role.id][item.id] =
          checkbox.checked;

        li.classList.toggle("done", checkbox.checked);

        saveState();
        updateProgressBar();
        renderDashboard();

        await saveRoadmapToBackend(role.id);
      });

      label.appendChild(checkbox);
      label.appendChild(textSpan);

      li.appendChild(label);
      list.appendChild(li);
    });

    card.appendChild(list);
    roadmapPhases.appendChild(card);
  });

  updateProgressBar();
}

function handleResetAll() {
  // Reset assessment status
  state.hasCompletedAssessment = false;

  // Reset selected chart
  state.selectedChartIndex = 2;

  // Reset student profile
  state.profile = {
    name: "",
    college: "",
    major: "",
    year: "",
    note: ""
  };

  // Reset selected career role
  state.selectedRoleId = "frontend";

  // Clear skill ratings
  state.ratings = {};

  // Clear roadmap progress
  state.roadmapChecked = {};

  // Reset profile ID
  state.profileId = null;

  // Remove saved data from local storage
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Unable to clear local storage:", error);
  }

  // Refresh all UI sections
  populateProfileForm();
  renderCareerCards();
  renderSkillAssessment();
  renderDashboard();
  renderAnalysis();
  renderRoadmap();

  // Navigate back to dashboard
  showSection("dashboard");
}

init();