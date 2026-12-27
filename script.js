/* Global handler used directly by each suggested-question button. */
window.selectAIQuestion = function(button) {
    const input = document.getElementById("ai-question");
    if (!input) {
        console.error("Balaji AI: question input #ai-question was not found.");
        return;
    }
    const question = button.getAttribute("data-question") || button.textContent.trim();
    input.value = question;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();

    if (typeof window.askBalajiAI === "function") {
        window.askBalajiAI();
    } else {
        const askButton = document.getElementById("ask-ai-btn");
        if (askButton) askButton.click();
    }
};

/* ==========================================================
   BALAJI AI ASSISTANT
   Local profile answers + Render AI fallback
========================================================== */

const API_URL = "https://balaji-ai-agent.onrender.com/ask";

const questionInput = document.getElementById("ai-question");
const askButton = document.getElementById("ask-ai-btn");
const answerBox = document.getElementById("ai-answer");
const loadingBox = document.getElementById("ai-loading");
const sourcesBox = document.getElementById("ai-sources");
const questionButtons = document.querySelectorAll(".question-button");

/* ==========================================================
   PROFILE KNOWLEDGE BASE
   Keep these answers aligned with the published profile.
========================================================== */

const PROFILE_ANSWERS = [
    {
        matches: ["academic qualifications", "educational qualifications", "education background", "what did balaji study"],
        title: "🎓 Balaji AI – Academic Qualifications",
        html: `
            <p><strong>M.Tech – Software Engineering (WILP)</strong>, BITS Pilani (July 2023).</p>
            <p><strong>MBA</strong>, RAI Technology University, Bangalore (May 2008).</p>
            <p><strong>B.E. – Electrical &amp; Electronics Engineering</strong>, SCSVMV University, Kancheepuram (May 2004).</p>
        `
    },
    {
        matches: ["markel", "techops", "onshore coordinator"],
        title: "🏢 Balaji AI – Markel Inc. TechOps Project",
        html: `
            <p>Balaji is currently working as the <strong>Onshore Coordinator for the Markel Inc. TechOps project</strong>.</p>
            <p>His role includes coordinating project delivery activities, facilitating stakeholder communication, following up on operational activities, and ensuring alignment between onshore and delivery teams.</p>
        `
    },
    {
        matches: ["anthropic", "claude", "gemini", "google cloud", "google's ai"],
        title: "🤖 Balaji AI – Anthropic Claude & Google Cloud Gemini",
        html: `
            <p>Balaji's AI learning and development credentials cover both <strong>Anthropic Claude</strong> and <strong>Google Cloud Gemini</strong>, with a focus on enterprise AI, agent development, application integration and responsible AI.</p>
            <p><strong>Anthropic Claude credentials and learning:</strong></p>
            <ul>
                <li>Claude Certified Developer – Foundations</li>
                <li>Claude Certified Architect – Foundations</li>
                <li>Claude Certified Associate – Foundations</li>
                <li>Claude Code in Action</li>
                <li>Building with the Claude API</li>
                <li>Introduction to Model Context Protocol (MCP)</li>
                <li>Claude on Google Cloud</li>
                <li>Claude in Amazon Bedrock</li>
                <li>Claude 101</li>
                <li>AI Fluency Framework &amp; Foundations</li>
            </ul>
            <p><strong>Google Cloud Gemini and agentic AI:</strong></p>
            <ul>
                <li>Certified Partner Specialist – Gemini Enterprise Agent Development</li>
                <li>Gemini model updates and Antigravity development learning</li>
                <li>Agent Development Kit (ADK): building, deploying and evaluating agents</li>
                <li>Persistent memory and enterprise agent development</li>
                <li>Agent evaluation, optimization and cost estimation</li>
                <li>Vertex AI Gemini API, Gemini and Streamlit application development</li>
                <li>Multimodal RAG, Vertex AI Search and conversational applications</li>
                <li>Generative AI foundations, prompt engineering and Responsible AI</li>
            </ul>
            <p>These credentials complement Balaji's practical work with Python, FastAPI, OpenAI, RAG applications and AI-agent concepts. Individual courses and badges are distinct from formal professional certifications.</p>
        `
    },
    {
        matches: ["machine learning", "mlops", "ml ops", "machine-learning"],
        title: "🧠 Balaji AI – Machine Learning & MLOps Credentials",
        html: `
            <p><strong>Databricks professional certifications listed as completed (Oct 2026):</strong></p>
            <ul>
                <li>Databricks Certified Machine Learning Professional</li>
                <li>Databricks Certified Machine Learning Associate</li>
                <li>Databricks Certified Machine Learning Engineer Associate</li>
            </ul>
            <p><strong>Knowledge badges:</strong></p>
            <ul>
                <li>Machine Learning Model Development</li>
                <li>Machine Learning Model Deployment</li>
                <li>Machine Learning Operations</li>
                <li>Advanced Machine Learning Operations</li>
                <li>Machine Learning at Scale</li>
                <li>Data Preparation for Machine Learning</li>
            </ul>
            <p><strong>Additional learning:</strong></p>
            <ul>
                <li>Machine Learning with Databricks</li>
                <li>Feature Engineering and Feature Stores for AI and ML – Edureka</li>
            </ul>
            <p>This learning portfolio spans model development, data preparation, feature engineering, deployment, operationalization and scaling of machine learning workloads.</p>
        `
    },
    {
        matches: ["retail customer", "orders lakehouse", "lakehouse implementation", "retail lakehouse", "customer and orders"],
        title: "🏗️ Balaji AI – Retail Customer & Orders Lakehouse",
        html: `
            <p>Balaji designed and developed an <strong>end-to-end Databricks Retail Customer &amp; Orders Lakehouse implementation</strong>.</p>
            <p>The implementation includes:</p>
            <ul>
                <li>End-to-end solution architecture and project structure</li>
                <li>PySpark notebooks for data processing</li>
                <li>Customer and orders data transformation workflows</li>
                <li>Data quality framework and validation approach</li>
                <li>Lakeflow orchestration for pipeline execution</li>
                <li>Project documentation</li>
            </ul>
            <p>The project demonstrates practical implementation across Lakehouse architecture, data engineering, transformation, quality controls and orchestration.</p>
            <p><a href="https://github.com/balajil1982/retail-customer-orders-lakehouse" target="_blank" rel="noopener noreferrer">View the Retail Customer &amp; Orders Lakehouse project on GitHub</a>.</p>
        `
    },
    {
        matches: ["databricks certification", "databricks certifications", "certifications completed", "completed databricks", "databricks certified", "databricks credentials"],
        title: "🏅 Balaji AI – Completed Databricks Certifications",
        html: `
            <p>Based on the credential details provided for the profile, Balaji lists the following Databricks certifications as completed:</p>
            <ul>
                <li><strong>Databricks Certified Data Engineer Professional</strong> – Oct 2026</li>
                <li><strong>Databricks Certified Data Engineer Associate</strong> – Oct 2026</li>
                <li><strong>Databricks Certified Associate Developer for Apache Spark 3.0</strong> – Feb 2021</li>
                <li><strong>Databricks Certified Machine Learning Professional</strong> – Oct 2026</li>
                <li><strong>Databricks Certified Machine Learning Associate</strong> – Oct 2026</li>
                <li><strong>Databricks Certified Machine Learning Engineer Associate</strong> – Oct 2026</li>
                <li><strong>Databricks Certified Generative AI Engineer Associate</strong> – Oct 2026</li>
                <li><strong>Databricks Certified Context Engineer Associate</strong> – Oct 2026</li>
            </ul>
            <p>His wider Databricks learning portfolio also includes Lakehouse, Spark Declarative Pipelines, Lakeflow Jobs, Lakeflow Connect, performance optimization, SQL Analytics, AI Agents, Genie, RAG, Lakebase, governance and security badges or accreditations.</p>
            <p>Professional certifications are distinguished from knowledge badges, academy accreditations and partner training. Please ensure the listed credential titles and completion dates match the issuer's credential records.</p>
        `
    },
    {
        matches: ["7-eleven", "seven eleven"],
        title: "🏪 Balaji AI – 7-Eleven Customer 360",
        html: `
            <p>Balaji completed his 7-Eleven US project engagement in <strong>October 2026</strong>. His work was in enterprise data engineering, involving Azure Databricks, PySpark and Power BI.</p>
        `
    },
    {
        matches: ["professional background", "current leadership role", "about balaji", "who is balaji"],
        title: "👨‍💼 Balaji AI – Professional Profile",
        html: `
            <p>Balaji Lakshminarayanan is a technology leader with <strong>20+ years of experience</strong> delivering enterprise solutions across Retail, Banking, Financial Services, Healthcare, Airlines and Media.</p>
            <p>He is a Director – Data &amp; AI, Enterprise Data Engineering, with expertise in Azure Databricks, PySpark, Spark SQL, Delta Lake, Lakehouse architecture, Unity Catalog, Power BI, cloud data platforms and Generative AI.</p>
            <p>His experience includes enterprise data engineering leadership, project delivery, stakeholder coordination, architecture and engineering team leadership.</p>
        `
    }
];

/* ==========================================================
   NORMALIZATION & LOCAL ANSWER MATCHING
========================================================== */

function normalizeQuestion(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[’']/g, "")
        .replace(/[^a-z0-9\s&-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function findLocalAnswer(question) {
    const normalized = normalizeQuestion(question);

    // Prefer the most specific match by checking longer phrases first.
    const ordered = PROFILE_ANSWERS.slice().sort((a, b) => {
        const aLength = Math.max(...a.matches.map(x => x.length));
        const bLength = Math.max(...b.matches.map(x => x.length));
        return bLength - aLength;
    });

    return ordered.find(item =>
        item.matches.some(term => normalized.includes(normalizeQuestion(term)))
    ) || null;
}

/* ==========================================================
   DISPLAY HELPERS
========================================================== */

function showAnswer(title, html) {
    answerBox.innerHTML = `
        <div class="answer-title">${title}</div>
        <div class="answer-content">${html}</div>
    `;
}

function showMessage(message) {
    showAnswer("🤖 Balaji AI", `<p>${escapeHtml(message)}</p>`);
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* ==========================================================
   SUGGESTED QUESTION BUTTONS
   Selecting a question fills the box. User clicks Ask Balaji AI.
========================================================== */

// Delegated click handling: works even if the AI section is refreshed later.
document.addEventListener("click", function(event) {
    const button = event.target.closest(".question-button");
    if (!button) return;

    event.preventDefault();

    const question = button.getAttribute("data-question") || button.textContent.trim();
    if (!questionInput) {
        console.error("Balaji AI: #ai-question textarea was not found.");
        return;
    }

    questionInput.value = question;
    questionInput.dispatchEvent(new Event("input", { bubbles: true }));
    questionInput.focus();

    // Selecting a suggested question now submits it automatically.
    askBalajiAI();
});

/* ==========================================================
   ASK BALAJI AI
========================================================== */

async function askBalajiAI() {
    if (!questionInput || !answerBox || !askButton) return;

    const question = questionInput.value.trim();

    if (!question) {
        showMessage("Please select a suggested question or type a question in the text box.");
        questionInput.focus();
        return;
    }

    if (loadingBox) loadingBox.style.display = "block";
    if (sourcesBox) sourcesBox.innerHTML = "";
    askButton.disabled = true;

    // First use the website's local profile knowledge. This makes the
    // supported profile questions work even if the Render service is asleep.
    const localAnswer = findLocalAnswer(question);

    if (localAnswer) {
        showAnswer(localAnswer.title, localAnswer.html);
        if (loadingBox) loadingBox.style.display = "none";
        askButton.disabled = false;
        return;
    }

    // For questions not covered locally, use the existing Render AI backend.
    showMessage("Thinking...");

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000);

        let response;
        try {
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question: question }),
                signal: controller.signal
            });
        } finally {
            clearTimeout(timeoutId);
        }

        if (!response.ok) {
            throw new Error(`AI service returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const answer = data.answer || data.response || data.result;

        if (!answer) {
            throw new Error("The AI service returned an empty answer.");
        }

        showAnswer("🤖 Balaji AI", `<p>${escapeHtml(answer).replace(/\r\n|\n/g, "<br>")}</p>`);

        if (sourcesBox && Array.isArray(data.sources) && data.sources.length) {
            sourcesBox.textContent = "📚 Sources: " + data.sources.join(", ");
        }

    } catch (error) {
        console.error("Balaji AI Error:", error);

        const message = error.name === "AbortError"
            ? "The AI service took too long to respond. Please try again."
            : "I couldn't connect to the AI service for this question. The profile questions covered by the website's built-in answers should still work. Please try again in a moment.";

        showMessage(message);
    } finally {
        if (askButton) askButton.disabled = false;
        if (loadingBox) loadingBox.style.display = "none";
    }
}

/* ==========================================================
   ASK BUTTON & ENTER KEY
========================================================== */

if (askButton) {
    askButton.addEventListener("click", askBalajiAI);
}

if (questionInput) {
    questionInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            askBalajiAI();
        }
    });
}

window.askBalajiAI = askBalajiAI;
