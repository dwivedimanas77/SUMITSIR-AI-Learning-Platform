/**
 * SUMITSIR AI — Client Frontend Logic
 */

let currentDoubt = null;
let currentPracticeQuestions = [];
let selectedComplexityLevel = 'Standard';
const currentUserId = 'demo-student-id';

document.addEventListener('DOMContentLoaded', () => {
  loadChapters();
  setupEventListeners();
  loadDashboard();
});

// Load available subjects/chapters from backend
async function loadChapters() {
  const selectEl = document.getElementById('chapter-select');
  if (!selectEl) return;

  try {
    const res = await fetch('/api/chapters');
    const data = await res.json();

    if (data.chapters && data.chapters.length > 0) {
      selectEl.innerHTML = '<option value="0">🌟 Universal Mode — All Subjects & General Knowledge</option>';
      data.chapters.forEach(chap => {
        const option = document.createElement('option');
        option.value = chap.id;
        option.textContent = `${chap.subject} (${chap.grade}) — ${chap.title}`;
        selectEl.appendChild(option);
      });
    }
  } catch (err) {
    console.error('Failed to load chapters:', err);
  }
}

function setupEventListeners() {
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      selectedComplexityLevel = e.target.getAttribute('data-level');

      if (currentDoubt && currentDoubt.id) {
        regenerateLevel(currentDoubt.id, selectedComplexityLevel);
      }
    });
  });

  const doubtForm = document.getElementById('doubt-form');
  if (doubtForm) {
    doubtForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const chapterId = document.getElementById('chapter-select').value;
      const questionText = document.getElementById('question-input').value.trim();

      if (!questionText) return;

      submitDoubt(chapterId, questionText, selectedComplexityLevel);
    });
  }
}

// Submit doubt to Universal AI API
async function submitDoubt(chapterId, questionText, level) {
  const resultCard = document.getElementById('result-card');
  const resultAnswer = document.getElementById('result-answer');
  const citationContainer = document.getElementById('citation-container');
  const practiceSection = document.getElementById('practice-section');
  const submitBtn = document.getElementById('submit-doubt-btn');
  const modelBadge = document.getElementById('ai-model-badge');

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span>Thinking & Generating...</span>`;

  try {
    const res = await fetch('/api/doubts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chapter_id: parseInt(chapterId, 10),
        question_text: questionText,
        explanation_level: level,
        user_id: currentUserId
      })
    });

    const data = await res.json();
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<span>Ask Sumit Sir AI</span> <span style="font-size: 16px;">↗</span>`;

    if (data.doubt) {
      currentDoubt = data.doubt;
      currentPracticeQuestions = data.practice_questions || [];

      resultCard.style.display = 'block';
      resultAnswer.innerHTML = formatMarkdown(data.doubt.answer_text);

      if (data.doubt.provider) {
        modelBadge.textContent = `POWERED BY ${data.doubt.provider.toUpperCase()}`;
      }

      if (data.doubt.citation_excerpt) {
        citationContainer.style.display = 'block';
        document.getElementById('citation-text').textContent = data.doubt.citation_excerpt;
        document.getElementById('citation-source').textContent = data.doubt.source_name || data.doubt.chapter_title;
      } else {
        citationContainer.style.display = 'none';
      }

      // Render Practice Questions
      if (currentPracticeQuestions.length > 0) {
        practiceSection.style.display = 'block';
        renderPracticeQuestions(currentPracticeQuestions);
      } else {
        practiceSection.style.display = 'none';
      }

      resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<span>Ask Sumit Sir AI</span> ↗`;
    console.error('Error submitting doubt:', err);
  }
}

// Regenerate answer at selected complexity level
async function regenerateLevel(doubtId, level) {
  const resultAnswer = document.getElementById('result-answer');
  resultAnswer.style.opacity = '0.5';

  try {
    const res = await fetch(`/api/doubts/${doubtId}/regenerate-level`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ explanation_level: level })
    });

    const data = await res.json();
    resultAnswer.style.opacity = '1';

    if (data.answer_text) {
      currentDoubt.answer_text = data.answer_text;
      resultAnswer.innerHTML = formatMarkdown(data.answer_text);
    }
  } catch (err) {
    resultAnswer.style.opacity = '1';
    console.error('Failed to regenerate level:', err);
  }
}

// Render Practice MCQs
function renderPracticeQuestions(questions) {
  const container = document.getElementById('practice-questions-list');
  container.innerHTML = '';

  questions.forEach((pq, index) => {
    const card = document.createElement('div');
    card.className = 'practice-card';

    const qTitle = document.createElement('h4');
    qTitle.style.fontSize = '16px';
    qTitle.style.marginBottom = '12px';
    qTitle.textContent = `Q${index + 1}: ${pq.question_text}`;
    card.appendChild(qTitle);

    const optionsGrid = document.createElement('div');
    optionsGrid.className = 'options-grid';

    pq.options.forEach(opt => {
      const optBtn = document.createElement('button');
      optBtn.className = 'option-btn';
      optBtn.textContent = opt;

      optBtn.addEventListener('click', () => {
        submitPracticeAnswer(pq.id, opt, card, optionsGrid);
      });

      optionsGrid.appendChild(optBtn);
    });

    card.appendChild(optionsGrid);

    const feedbackDiv = document.createElement('div');
    feedbackDiv.className = 'practice-feedback';
    feedbackDiv.style.marginTop = '14px';
    feedbackDiv.style.display = 'none';
    card.appendChild(feedbackDiv);

    container.appendChild(card);
  });
}

// Submit practice answer & check for Misconception trigger
async function submitPracticeAnswer(pqId, selectedAnswer, cardEl, gridEl) {
  const feedbackEl = cardEl.querySelector('.practice-feedback');
  const buttons = gridEl.querySelectorAll('.option-btn');

  buttons.forEach(b => b.disabled = true);

  try {
    const res = await fetch(`/api/practice/${pqId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_answer: selectedAnswer,
        user_id: currentUserId
      })
    });

    const data = await res.json();
    feedbackEl.style.display = 'block';

    buttons.forEach(b => {
      if (b.textContent === data.correct_answer) {
        b.classList.add('selected-correct');
      } else if (b.textContent === selectedAnswer && !data.is_correct) {
        b.classList.add('selected-wrong');
      }
    });

    if (data.is_correct) {
      feedbackEl.innerHTML = `<span style="color: #2ecc71; font-weight: 500;">✓ Correct!</span> ${data.explanation || ''}`;
    } else {
      feedbackEl.innerHTML = `<span style="color: #e74c3c; font-weight: 500;">✗ Incorrect.</span> Correct answer: <strong>${data.correct_answer}</strong>. ${data.explanation || ''}`;
    }

    loadDashboard();

    if (data.triggered_misconception) {
      renderMisconceptionAlert(data.triggered_misconception);
    }
  } catch (err) {
    console.error('Error submitting answer:', err);
  }
}

// Render Misconception Engine Glowing Highlight Box
function renderMisconceptionAlert(misc) {
  const container = document.getElementById('misconception-engine-container');
  container.style.display = 'block';

  container.innerHTML = `
    <div class="misconception-alert-card">
      <span class="section-label" style="color: #cbfffc;">⚡ SUMITSIR Misconception Engine</span>
      <h3 class="subheading" style="color: #ffffff; margin-bottom: 12px;">${misc.topic}</h3>
      <p style="color: #edfffe; margin-bottom: 18px; font-weight: 500;">${misc.description}</p>
      
      <div style="background-color: rgba(1, 29, 28, 0.8); border-radius: 8px; padding: 20px; border: 1px solid rgba(203, 255, 252, 0.3); margin-bottom: 24px;">
        ${formatMarkdown(misc.micro_lesson_text)}
      </div>

      <div style="margin-top: 20px;">
        <h4 style="font-size: 15px; color: #ffffff; margin-bottom: 10px;">Verify Concept Mastery:</h4>
        <p style="font-size: 14px; color: #bbc7c6; margin-bottom: 14px;">${misc.retest_question.question_text}</p>
        <div class="options-grid" id="retest-options-grid">
          ${misc.retest_question.options.map(opt => `
            <button class="option-btn" onclick="verifyRetestAnswer('${opt}', '${misc.retest_question.correct_answer}', this)">${opt}</button>
          `).join('')}
        </div>
        <div id="retest-feedback" style="margin-top: 12px; display: none;"></div>
      </div>
    </div>
  `;

  container.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

window.verifyRetestAnswer = function(selected, correct, btn) {
  const grid = document.getElementById('retest-options-grid');
  const feedback = document.getElementById('retest-feedback');
  const btns = grid.querySelectorAll('.option-btn');
  btns.forEach(b => b.disabled = true);

  feedback.style.display = 'block';
  if (selected === correct) {
    btn.classList.add('selected-correct');
    feedback.innerHTML = `<span style="color: #2ecc71; font-weight: 500;">🎉 Concept Verified! Misconception Resolved.</span> Mastery updated!`;
  } else {
    btn.classList.add('selected-wrong');
    feedback.innerHTML = `<span style="color: #e74c3c;">Review the micro-lesson above and try again!</span>`;
  }
};

// Load Progress Dashboard
async function loadDashboard() {
  try {
    const res = await fetch(`/api/dashboard/${currentUserId}`);
    const data = await res.json();

    const grid = document.getElementById('dashboard-scores-grid');
    if (!grid) return;

    if (data.mastery_scores && data.mastery_scores.length > 0) {
      grid.innerHTML = data.mastery_scores.map(s => `
        <div class="stat-card">
          <span class="section-label">${s.topic}</span>
          <div class="stat-number">${s.score}%</div>
          <div class="topic-bar-bg">
            <div class="topic-bar-fill" style="width: ${s.score}%;"></div>
          </div>
          <p style="font-size: 13px; color: #bbc7c6; margin-top: 10px;">${s.correct_count} of ${s.attempts_count} practice questions correct</p>
        </div>
      `).join('');
    } else {
      grid.innerHTML = `
        <div class="stat-card" style="grid-column: 1 / -1;">
          <span class="section-label">Mastery Overview</span>
          <p style="color: #bbc7c6;">Ask a doubt and complete practice questions to view real-time topic mastery scores!</p>
        </div>
      `;
    }

    if (data.summary) {
      document.getElementById('strong-topics-list').textContent = data.summary.strong_topics.join(', ');
      document.getElementById('weak-topics-list').textContent = data.summary.weak_topics.join(', ');
    }
  } catch (err) {
    console.error('Failed to load dashboard:', err);
  }
}

// Simple Markdown Formatter
function formatMarkdown(text) {
  if (!text) return '';
  let html = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n- /g, '<br>• ');
  return html;
}
