let questionsData = [];

document.getElementById('generate-btn').addEventListener('click', () => {
    const rawText = document.getElementById('raw-input').value.trim();
    if (!rawText) return alert('Please enter some questions first.');

    const blocks = rawText.split(/Q\d+\./i);
    questionsData = [];

    blocks.forEach(block => {
        const cleanBlock = block.trim();
        if (!cleanBlock) return;

        const lines = cleanBlock.split('\n').map(line => line.trim()).filter(line => line);
        
        let questionText = '';
        let optionsMap = {};
        let answerLetter = '';

        lines.forEach(line => {
            const optionMatch = line.match(/^\(([A-D])\)(.*)/i);
            const answerMatch = line.match(/^answer:\s*([A-D])/i);

            if (optionMatch) {
                const letter = optionMatch[1].toUpperCase();
                const text = optionMatch[2].trim();
                optionsMap[letter] = text;
            } else if (answerMatch) {
                answerLetter = answerMatch[1].toUpperCase();
            } else {
                if (!questionText) {
                    questionText = line;
                } else {
                    questionText += ' ' + line;
                }
            }
        });

        if (questionText && answerLetter && Object.keys(optionsMap).length > 0) {
            const correctAnswerText = optionsMap[answerLetter];
            if (correctAnswerText) {
                const allOptionsText = Object.values(optionsMap);
                questionsData.push({
                    question: questionText,
                    correct: correctAnswerText,
                    options: shuffleArray([...allOptionsText])
                });
            }
        }
    });

    if (questionsData.length === 0) {
        return alert('Could not parse any questions. Make sure your text template includes "Q1.", "(A)", and "Answer:".');
    }

    shuffleArray(questionsData);
    renderExam();
    
    document.getElementById('creator-section').classList.add('hidden');
    document.getElementById('exam-section').classList.remove('hidden');
    updateProgress();
});

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function renderExam() {
    const wrapper = document.getElementById('quiz-wrapper');
    wrapper.innerHTML = '';

    questionsData.forEach((q, qIndex) => {
        const qCard = document.createElement('div');
        qCard.className = 'quiz-question-card';

        const qText = document.createElement('div');
        qText.className = 'question-text';
        qText.textContent = `${qIndex + 1}. ${q.question}`;
        qCard.appendChild(qText);

        const optionsGrid = document.createElement('div');
        optionsGrid.className = 'options-grid';

        q.options.forEach((opt) => {
            const label = document.createElement('label');
            label.className = 'option-label';

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = `question-${qIndex}`;
            radio.value = opt;
            radio.addEventListener('change', updateProgress);

            label.appendChild(radio);
            label.appendChild(document.createTextNode(opt));
            optionsGrid.appendChild(label);
        });

        qCard.appendChild(optionsGrid);
        wrapper.appendChild(qCard);
    });
}

function updateProgress() {
    const total = questionsData.length;
    const answered = document.querySelectorAll('#quiz-wrapper input[type="radio"]:checked').length;
    document.getElementById('quiz-progress').textContent = `${answered} / ${total} Answered`;
}

document.getElementById('submit-btn').addEventListener('click', () => {
    let score = 0;
    const reviewWrapper = document.getElementById('review-wrapper');
    reviewWrapper.innerHTML = '';

    questionsData.forEach((q, qIndex) => {
        const selectedRadio = document.querySelector(`input[name="question-${qIndex}"]:checked`);
        const userAnswer = selectedRadio ? selectedRadio.value : 'No Answer Attempted';

        if (userAnswer === q.correct) {
            score++;
        } else {
            const rCard = document.createElement('div');
            rCard.className = 'review-card';

            const rQuest = document.createElement('div');
            rQuest.className = 'review-question';
            rQuest.textContent = `${qIndex + 1}. ${q.question}`;
            rCard.appendChild(rQuest);

            const metaContainer = document.createElement('div');
            metaContainer.className = 'review-meta-answers';

            const yourRow = document.createElement('div');
            yourRow.className = 'meta-row your-answer';
            yourRow.innerHTML = `<span class="meta-label">Your Pick</span> <span>${userAnswer}</span>`;

            const correctRow = document.createElement('div');
            correctRow.className = 'meta-row correct-answer';
            correctRow.innerHTML = `<span class="meta-label">Correct</span> <span>${q.correct}</span>`;

            metaContainer.appendChild(yourRow);
            metaContainer.appendChild(correctRow);
            rCard.appendChild(metaContainer);
            reviewWrapper.appendChild(rCard);
        }
    });

    const total = questionsData.length;
    const percentage = Math.round((score / total) * 100);

    document.getElementById('score-percentage').textContent = `${percentage}%`;
    document.getElementById('score-fraction').textContent = `${score} / ${total}`;

    document.getElementById('exam-section').classList.add('hidden');
    document.getElementById('results-section').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('reset-exam-btn').addEventListener('click', resetToHome);
document.getElementById('new-quiz-btn').addEventListener('click', resetToHome);

function resetToHome() {
    questionsData = [];
    document.getElementById('raw-input').value = '';
    document.getElementById('creator-section').classList.remove('hidden');
    document.getElementById('exam-section').classList.add('hidden');
    document.getElementById('results-section').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}