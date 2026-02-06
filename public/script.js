const form = document.getElementById("prediction-form");
const generateBtn = document.getElementById("generate-btn");
const regenerateBtn = document.getElementById("regenerate-btn");
const status = document.getElementById("status");
const resultContainer = document.getElementById("result-container");
const initialPlaceholder = document.getElementById("initial-placeholder");
const scoreDisplay = document.getElementById("score-circle");
const toneFeedback = document.getElementById("tone-feedback");
const suggestionList = document.getElementById("suggestion-list");

let lastPayload = null;

const setLoading = (isLoading) => {
    generateBtn.disabled = isLoading;
    regenerateBtn.disabled = isLoading || !lastPayload;
    status.textContent = isLoading ? "Analyzing your post performance..." : "";
    if (isLoading) {
        resultContainer.style.opacity = "0.5";
    } else {
        resultContainer.style.opacity = "1";
    }
};

const getPayload = () => {
    const caption = document.getElementById("caption").value.trim();
    const platform = document.getElementById("platform").value;
    const audience = document.getElementById("audience").value.trim();
    const language = document.getElementById("language").value.trim();

    return {
        caption,
        platform,
        audience,
        language: language || "English"
    };
};

const validatePayload = (payload) => {
    if (!payload.caption) {
        status.textContent = "Please provide a caption to analyze.";
        status.style.color = "red";
        return false;
    }
    status.style.color = "inherit";
    return true;
};

const displayResult = (data) => {
    initialPlaceholder.style.display = "none";
    resultContainer.style.display = "block";

    // Update Score
    scoreDisplay.textContent = `${data.score}%`;

    // Update Tone
    toneFeedback.textContent = data.tone;

    // Update Suggestions
    suggestionList.innerHTML = '';
    data.suggestions.forEach(suggestion => {
        const li = document.createElement('li');
        li.className = 'suggestion-item';
        li.textContent = suggestion;
        suggestionList.appendChild(li);
    });
};

const runPrediction = async (payload) => {
    setLoading(true);
    try {
        const response = await fetch("/performance-predictor/api/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        displayResult(data);
        regenerateBtn.disabled = false;
        status.textContent = "Analysis complete!";
    } catch (error) {
        status.textContent = error.message;
        status.style.color = "red";
    } finally {
        setLoading(false);
    }
};

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = getPayload();
    if (!validatePayload(payload)) return;
    lastPayload = payload;
    runPrediction(payload);
});

regenerateBtn.addEventListener("click", () => {
    if (!lastPayload) return;
    runPrediction(lastPayload);
});
