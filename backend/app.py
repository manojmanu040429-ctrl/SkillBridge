# SkillBridge – Backend API Server
# Flask application for the Student Skill Gap Analyzer
# Run with: python app.py

import os
from flask import Flask, jsonify, request, send_from_directory
from database import Database
from google import genai

FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ALLOWED_FRONTEND_FILES = {"index.html", "style.css", "script.js"}

ROLE_TARGETS = {
    "frontend": {
        "title": "Frontend Web Developer",
        "skills": {
            "HTML5 & Semantic Markup": 3,
            "CSS3 & Responsive Layouts": 3,
            "JavaScript (DOM & ES6)": 3,
            "Git & GitHub Basics": 2,
            "UI Accessibility & Usability": 2,
            "REST API Integration": 2,
        },
    },
    "backend": {
        "title": "Backend Developer",
        "skills": {
            "Programming Fundamentals (Python / Node / Java)": 3,
            "SQL & Relational Databases": 3,
            "REST API Design": 3,
            "Authentication & Security Basics": 2,
            "Git & Version Control": 2,
            "Debugging & Testing": 2,
        },
    },
    "data-analyst": {
        "title": "Data Analyst",
        "skills": {
            "Excel / Google Sheets Formulas": 3,
            "SQL Data Querying": 3,
            "Python (Pandas & Data Cleaning)": 2,
            "Data Visualization & Charts": 3,
            "Basic Statistics & Probability": 2,
            "Presenting Insights Clearly": 2,
        },
    },
    "ui-ux": {
        "title": "UI/UX Designer",
        "skills": {
            "Wireframing & User Flows": 3,
            "Visual Hierarchy & Typography": 3,
            "Figma / Prototyping Tools": 3,
            "Color Contrast & Accessibility": 2,
            "User Interviews & Feedback": 2,
            "Basic HTML & CSS Awareness": 2,
        },
    },
}

app = Flask(__name__)
db = Database()
db.init_db()


@app.after_request
def add_cors_headers(response):
    """Allow the SkillBridge frontend (file:// or localhost) to call the API."""
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS"
    return response


# ─── Frontend Static Routes ────────────────────────────────────

@app.route("/", methods=["GET"])
def serve_index():
    """Serve the SkillBridge frontend entry page."""
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:filename>", methods=["GET"])
def serve_frontend_asset(filename):
    """Serve allowed frontend assets (style.css, script.js)."""
    if filename in ALLOWED_FRONTEND_FILES:
        return send_from_directory(FRONTEND_DIR, filename)
    return jsonify({"error": "Not found"}), 404


# ─── Health Check ──────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health_check():
    """Verify that the Flask API and SQLite database are running."""
    return jsonify({"status": "ok", "project": "SkillBridge", "database": "sqlite"}), 200


# ─── Student Profile Routes ────────────────────────────────────

@app.route("/api/profile", methods=["POST"])
def save_profile():
    """Create or update a student profile."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    required = ["name", "college", "major", "year"]
    missing = [field for field in required if not str(data.get(field, "")).strip()]
    if missing:
        return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

    profile_id = db.save_profile(data)
    profile = db.get_profile(profile_id)
    return jsonify({"message": "Profile saved", "id": profile_id, "profile": profile}), 201


@app.route("/api/profile/<int:profile_id>", methods=["GET"])
def get_profile(profile_id):
    """Retrieve a student profile by ID."""
    profile = db.get_profile(profile_id)
    if not profile:
        return jsonify({"error": "Profile not found"}), 404
    return jsonify(profile), 200


# ─── Skill Assessment & Roadmap Routes ─────────────────────────

@app.route("/api/assessment", methods=["POST"])
def save_assessment():
    """Save or update a skill assessment for a student profile."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    if not data.get("profile_id") or not data.get("role_id") or data.get("ratings") is None:
        return jsonify({"error": "profile_id, role_id, and ratings are required"}), 400

    if not db.get_profile(data["profile_id"]):
        return jsonify({"error": "Student profile not found"}), 404

    assessment_id = db.save_assessment(data)
    return jsonify({"message": "Assessment saved", "id": assessment_id}), 201


@app.route("/api/assessment/<int:profile_id>", methods=["GET"])
def get_assessments(profile_id):
    """Retrieve all saved assessments for a student profile."""
    assessments = db.get_assessments(profile_id)
    return jsonify(assessments), 200


@app.route("/api/roadmap", methods=["POST"])
def save_roadmap():
    """Save checklist progress for a student's learning roadmap."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    profile_id = data.get("profile_id")
    role_id = data.get("role_id")
    roadmap_checked = data.get("roadmap_checked", {})

    if not profile_id or not role_id:
        return jsonify({"error": "profile_id and role_id are required"}), 400

    updated = db.save_roadmap_progress(profile_id, role_id, roadmap_checked)
    if not updated:
        return jsonify({"error": "No matching assessment found to update roadmap"}), 404

    return jsonify({"message": "Roadmap progress saved"}), 200


# ─── Skill Gap Analysis Route ──────────────────────────────────

@app.route("/api/analysis/<int:profile_id>/<string:role_id>", methods=["GET"])
def get_analysis(profile_id, role_id):
    """Compute and return the skill gap analysis for a student and career role."""
    assessment = db.get_assessment_for_role(profile_id, role_id)
    if not assessment:
        return jsonify({"error": "No assessment found for this profile and role"}), 404

    role_info = ROLE_TARGETS.get(role_id)
    if not role_info:
        return jsonify({"error": "Unknown career role"}), 404

    ratings = assessment["ratings"]
    total_target = 0
    total_earned = 0
    strengths = []
    gaps = []

    for skill_name, target in role_info["skills"].items():
        current = int(ratings.get(skill_name, 0))
        total_target += target
        total_earned += min(current, target)
        if current >= target:
            strengths.append({"name": skill_name, "current": current, "target": target})
        else:
            gaps.append(
                {
                    "name": skill_name,
                    "current": current,
                    "target": target,
                    "gap": target - current,
                }
            )

    gaps.sort(key=lambda item: item["gap"], reverse=True)
    readiness = round((total_earned / total_target) * 100) if total_target > 0 else 0

    return (
        jsonify(
            {
                "profile_id": profile_id,
                "role_id": role_id,
                "role_title": role_info["title"],
                "readiness_percent": readiness,
                "strengths": strengths,
                "gaps": gaps,
                "ratings": ratings,
                "roadmap_checked": assessment["roadmap_checked"],
            }
        ),
        200,
    )


# ─── Gemini AI Career Assistant ────────────────────────────────

@app.route("/api/ai/chat", methods=["POST"])
def ai_chat():
    """Send a student's career question to Gemini and return its response."""

    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Request body is required"}), 400

    message = str(data.get("message", "")).strip()

    if not message:
        return jsonify({"error": "Please enter a message"}), 400

    if len(message) > 2000:
        return jsonify({"error": "Message is too long. Maximum 2000 characters."}), 400

    api_key = os.environ.get("GEMINI_API_KEY")

    if not api_key:
        return jsonify({"error": "Gemini API key is not configured"}), 503

    try:
        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=message,
            config={
                "system_instruction": (
                    "You are SkillBridge AI, a helpful career and learning "
                    "assistant for college students. Help students understand "
                    "programming, technology, career paths, skill gaps and "
                    "learning plans. Give beginner-friendly, practical and "
                    "structured explanations. Do not claim that a student "
                    "has skills or qualifications that they have not provided. "
                    "Do not ask students to share passwords, API keys or "
                    "sensitive personal information."
                ),
                "temperature": 0.7,
                "max_output_tokens": 800
            }
        )

        answer = response.text

        if not answer:
            return jsonify({"error": "Gemini returned an empty response"}), 502

        return jsonify({
            "reply": answer,
            "model": "gemini-3.5-flash-lite"
        }), 200

    except Exception:
        app.logger.exception("Gemini API request failed")
        return jsonify({
            "error": "Unable to get an AI response. Please try again."
        }), 502

if __name__ == "__main__":
    print("SkillBridge backend running at http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
