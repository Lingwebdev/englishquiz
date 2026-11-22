
let questions = [];
let currentIndex = 0;
let selectedAnswer = null;
let answerChecked = false;

const questionText = document.getElementById("question-text");
const choicesContainer = document.getElementById("choices-container");
const questionNumber = document.getElementById("question-number");
const progress = document.getElementById("progress");
const resultContainer = document.getElementById("result-container");
const selectionMessage = document.getElementById("selection-message");

const checkBtn = document.getElementById("check-btn");
const nextBtn = document.getElementById("next-btn");
const showAllBtn = document.getElementById("show-all-btn");

const allQuestionsContainer =
    document.getElementById("all-questions-container");

const questionList = document.getElementById("question-list");


// Load JSON questions
async function loadQuestions() {
    try {
        const response = await fetch("questions.json");

        if (!response.ok) {
            throw new Error("Unable to load questions.json");
        }

        const data = await response.json();
        questions = data.questions;

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("No questions found in the JSON file.");
        }

        displayQuestion();
        displayAllQuestions();

    } catch (error) {
        questionText.textContent = "Failed to load questions.";
        resultContainer.textContent = error.message;
        console.error(error);
    }
}


// Display current question
function displayQuestion() {
    const question = questions[currentIndex];

    selectedAnswer = null;
    answerChecked = false;

    questionNumber.textContent =
        `Question ${currentIndex + 1} / ${questions.length}`;

    progress.textContent =
        `${currentIndex + 1} of ${questions.length}`;

    questionText.textContent = question.question;

    choicesContainer.innerHTML = "";

    question.choices.forEach(choice => {

        const label = document.createElement("label");
        label.className = "choice";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = choice.id;

        const text = document.createElement("span");
        text.textContent = `${choice.id}. ${choice.text}`;

        radio.addEventListener("change", () => {
            if (answerChecked) return;

            selectedAnswer = choice.id;

            document.querySelectorAll(".choice").forEach(item => {
                item.classList.remove("selected");
            });

            label.classList.add("selected");
            selectionMessage.textContent = "";
        });

        label.appendChild(radio);
        label.appendChild(text);

        choicesContainer.appendChild(label);
    });

    resultContainer.innerHTML = `
        <p class="placeholder">
            Select an answer and click "Check Answer"
            to see the explanation.
        </p>
    `;

    selectionMessage.textContent = "";

    checkBtn.disabled = false;
    nextBtn.disabled = false;

    updateQuestionListHighlight();
}


// Check answer
function checkAnswer() {

    if (answerChecked) return;

    if (!selectedAnswer) {
        selectionMessage.textContent = "Please select an answer first!";
        selectionMessage.style.color = "#d43d3d";
        return;
    }

    const question = questions[currentIndex];

    const correctAnswer = question.correct_answer;

    answerChecked = true;

    const isCorrect = selectedAnswer === correctAnswer;

    // Highlight correct and incorrect choices
    document.querySelectorAll(".choice").forEach(label => {

        const radio = label.querySelector("input");

        radio.disabled = true;

        if (radio.value === correctAnswer) {
            label.classList.add("correct");
        }

        if (radio.value === selectedAnswer && !isCorrect) {
            label.classList.add("incorrect");
        }
    });

    // Show answer and explanations
    displayExplanation(question, isCorrect);

    selectionMessage.textContent = isCorrect
        ? "Excellent! Your answer is correct!"
        : "Not quite right. Please check the explanation.";

    selectionMessage.style.color =
        isCorrect ? "#168044" : "#d43d3d";

    checkBtn.disabled = true;
}


// Display explanation on right side
function displayExplanation(question, isCorrect) {

    const correctChoice = question.choices.find(
        choice => choice.id === question.correct_answer
    );

    const statusClass = isCorrect
        ? "correct-status"
        : "wrong-status";

    const statusText = isCorrect
        ? "✓ Correct!"
        : "✗ Incorrect!";

    resultContainer.innerHTML = "";

    const resultBox = document.createElement("div");
    resultBox.className = "result-box";

    // Result status
    const status = document.createElement("div");
    status.className = `result-status ${statusClass}`;
    status.textContent = statusText;
    resultBox.appendChild(status);

    // Correct answer
    addSection(
        resultBox,
        "Correct Answer",
        `${question.correct_answer}. ${correctChoice.text}${correctChoice.translation ? " — " + correctChoice.translation : ""}`,
        "answer-text"
    );

    // Word and phrase meanings
    const meaningsSection = document.createElement("div");
    meaningsSection.className = "result-section";

    const meaningsTitle = document.createElement("h3");
    meaningsTitle.textContent = "Words and Phrases";
    meaningsSection.appendChild(meaningsTitle);

    const meanings = question.question_translation?.items || [];

    meanings.forEach(item => {
        const line = document.createElement("div");
        line.className = "meaning-item";

        const english = document.createElement("strong");
        english.textContent = item.english + " : ";

        const chinese = document.createElement("span");
        chinese.textContent = item.chinese;

        line.appendChild(english);
        line.appendChild(chinese);

        meaningsSection.appendChild(line);
    });

    // Meanings of all four choices
    const choiceTitle = document.createElement("h3");
    choiceTitle.textContent = "Choice Meanings";
    meaningsSection.appendChild(choiceTitle);

    question.choices.forEach(choice => {
        const line = document.createElement("div");
        line.className = "meaning-item";

        const english = document.createElement("strong");
        english.textContent = `${choice.id}. ${choice.text} : `;

        const chinese = document.createElement("span");
        chinese.textContent = choice.translation || "暂无翻译";

        line.appendChild(english);
        line.appendChild(chinese);

        meaningsSection.appendChild(line);
    });

    resultBox.appendChild(meaningsSection);

    // Complete sentence translation
    addSection(
        resultBox,
        "Complete Sentence Translation",
        question.complete_translation || "暂无翻译",
        "translation"
    );

    // Explanation
    if (question.explanation) {
        addSection(
            resultBox,
            "Question Explanation",
            question.explanation,
            "explanation"
        );
    }

    resultContainer.appendChild(resultBox);
}


// Create a section safely using textContent
function addSection(parent, title, content, className) {

    const section = document.createElement("div");
    section.className = "result-section";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const paragraph = document.createElement("div");
    paragraph.className = className;
    paragraph.textContent = content;

    section.appendChild(heading);
    section.appendChild(paragraph);

    parent.appendChild(section);
}


// Next question
function nextQuestion() {

    if (currentIndex < questions.length - 1) {
        currentIndex++;
    } else {
        currentIndex = 0;
    }

    displayQuestion();
}



function displayAllQuestions() {

    questionList.innerHTML = "";

    // Display ALL questions from questions.json
    questions.forEach((question, index) => {

        const item = document.createElement("div");
        item.className = "question-list-item";

        // Display the complete question
        item.textContent = `${index + 1}. ${question.question}`;

        // Click to jump to the selected question
        item.addEventListener("click", () => {

            currentIndex = index;

            displayQuestion();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        questionList.appendChild(item);
    });
}



// Highlight current question in the list
function updateQuestionListHighlight() {

    document.querySelectorAll(".question-list-item").forEach(
        (item, index) => {
            item.classList.toggle(
                "active",
                index === currentIndex && index < 10
            );
        }
    );
}


// Show / hide question list
showAllBtn.addEventListener("click", () => {

    allQuestionsContainer.classList.toggle("hidden");

    showAllBtn.textContent =
        allQuestionsContainer.classList.contains("hidden")
            ? "Show All Questions"
            : "Hide Questions";
});


// Button events
checkBtn.addEventListener("click", checkAnswer);
nextBtn.addEventListener("click", nextQuestion);


// Start
loadQuestions();
