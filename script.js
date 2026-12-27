/* ==========================================================
   BALAJI AI ASSISTANT
========================================================== */

/*
   Render backend API
*/
const API_URL = "https://balaji-ai-agent.onrender.com/ask";


/* ==========================================================
   GET HTML ELEMENTS
========================================================== */

const questionInput = document.getElementById("ai-question");

const askButton = document.getElementById("ask-ai-btn");

const answerBox = document.getElementById("ai-answer");

const loadingBox = document.getElementById("ai-loading");

const sourcesBox = document.getElementById("ai-sources");

const questionButtons =
    document.querySelectorAll(".question-button");


/* ==========================================================
   CLICK "TRY ASKING" QUESTION
========================================================== */

questionButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        /*
           Get the question stored in data-question
        */
        const question =
            button.getAttribute("data-question");


        /*
           Put the selected question into
           the AI text box
        */
        questionInput.value = question;


        /*
           Scroll smoothly to the question box
        */
        questionInput.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });


        /*
           Put cursor inside the text box
        */
        setTimeout(function() {

            questionInput.focus();

        }, 400);


        /*
           Select the question text
           so the user can easily replace/edit it
        */
        questionInput.select();

    });

});


/* ==========================================================
   ASK BALAJI AI
========================================================== */

async function askBalajiAI() {

    /*
       Get question
    */
    const question =
        questionInput.value.trim();


    /*
       Validate
    */
    if (!question) {

        answerBox.innerHTML = `
            <div class="answer-title">
                🤖 Balaji AI
            </div>

            <p>
                Please select a question or type a question
                in the text box.
            </p>
        `;

        questionInput.focus();

        return;
    }



    // Answer the education question from the verified profile details on this page.
    const normalizedQuestion = question.toLowerCase().replace(/[’']/g, "'");
    if (
        normalizedQuestion.includes("academic qualifications") ||
        normalizedQuestion.includes("educational qualifications")
    ) {
        answerBox.innerHTML = `
            <div class="answer-title">🎓 Balaji AI – Academic Qualifications</div>
            <p><strong>M.Tech – Software Engineering (WILP)</strong>, BITS Pilani (July 2023).</p>
            <p><strong>MBA</strong>, RAI Technology University, Bangalore (May 2008).</p>
            <p><strong>B.E. – Electrical &amp; Electronics Engineering</strong>, SCSVMV University, Kancheepuram (May 2004).</p>
        `;
        sourcesBox.innerHTML = "";
        return;
    }

    /*
       Disable button
    */
    askButton.disabled = true;


    /*
       Show loading
    */
    loadingBox.style.display = "block";


    /*
       Clear previous answer
    */
    answerBox.innerHTML = `
        <div class="answer-title">
            🤖 Balaji AI
        </div>

        <p>
            Thinking...
        </p>
    `;


    /*
       Clear sources
    */
    sourcesBox.innerHTML = "";


    try {

        /*
           Call Render API
        */
        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })

        });


        /*
           Check API response
        */
        if (!response.ok) {

            throw new Error(
                `API error: ${response.status}`
            );

        }


        /*
           Convert response to JSON
        */
        const data =
            await response.json();


        /*
           Get answer
        */
        const answer =
            data.answer ||
            "I could not find an answer.";


        /*
           Display answer
        */
        answerBox.innerHTML = `

            <div class="answer-title">
                🤖 Balaji AI
            </div>

            <p>
                ${formatAnswer(answer)}
            </p>

        `;


        /*
           Display sources if available
        */
        if (
            data.sources &&
            Array.isArray(data.sources) &&
            data.sources.length > 0
        ) {

            sourcesBox.innerHTML = `

                <div class="sources-title">
                    📚 Sources
                </div>

                <div class="sources-list">
                    ${data.sources.join(", ")}
                </div>

            `;

        }


    } catch (error) {

        /*
           Log technical error
        */
        console.error(
            "Balaji AI Error:",
            error
        );


        /*
           Display friendly message
        */
        answerBox.innerHTML = `

            <div class="answer-title">
                🤖 Balaji AI
            </div>

            <p>
                Sorry, I couldn't connect to the AI service.
            </p>

            <p>
                Please try again in a few seconds.
            </p>

        `;

    } finally {

        /*
           Enable button
        */
        askButton.disabled = false;


        /*
           Hide loading
        */
        loadingBox.style.display = "none";

    }

}


/* ==========================================================
   FORMAT AI ANSWER
========================================================== */

function formatAnswer(text) {

    /*
       Basic HTML escaping for safer rendering
    */
    const safeText = String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");


    /*
       Convert line breaks to HTML
    */
    return safeText
        .replace(/\r\n/g, "<br>")
        .replace(/\n/g, "<br>");

}


/* ==========================================================
   ASK BUTTON CLICK
========================================================== */

askButton.addEventListener(
    "click",
    askBalajiAI
);


/* ==========================================================
   ENTER KEY
========================================================== */

questionInput.addEventListener(
    "keydown",
    function(event) {

        /*
           Enter without Shift = Ask AI
        */
        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            askBalajiAI();

        }

    }
);
