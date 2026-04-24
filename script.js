function createChoice(label, extras = {}) {
  return {
    label,
    value: extras.value ?? label,
    imageSrc: extras.imageSrc ?? "",
    imageAlt: extras.imageAlt ?? `${label} image`,
    imagePlaceholder: extras.imagePlaceholder ?? `Place image for "${label}" here`,
    ...extras,
  };
}

// Add your MP3 path or URL here.
const soundtrack = {
  glueSong: {
    src: "glue song.mp3",
  },
};

// Add your ending MP4 path or URL here.
const endingSurprise = {
  src: "<3.MOV",
  poster: "",
  title: "Little present for u ^^",
  placeholder: "Place your ending video here",
  downloadName: "anniversary-surprise.mp4",
};

// Add your large cats photo path or URL here.
const mediaAssets = {
  catsPhoto: {
    src: "meo.jpg",
    alt: "Our cats photo",
    title: "Cats photo",
    placeholder: "Place your cats photo here",
    note: "Add your cats photo path or URL in script.js if you want a picture here.",
  },
};

// For each answer image, add `imageSrc: "your-file-path"` inside that choice's second argument.
const questions = [
  {
    prompt: "What's my fav color?",
    type: "swatch",
    helper: "Tap the color box that feels the most me.",
    choices: [
      { label: "Blue", value: "blue", swatch: "#79b7ff" },
      { label: "Pink", value: "pink", swatch: "#ff9dc1" },
      { label: "Yellow", value: "purple", swatch: "#bf92fa" },
    ],
    answer: "blue",
    displayAnswer: "Blue",
  },
  {
    prompt: "Where was our first date?",
    helper: "Only one of these first-date memories is right.",
    showChoiceMedia: false,
    choices: [
      createChoice("Catfe"),
      createChoice("Trượt băng"),
      createChoice("Ramen"),
    ],
    answer: "Catfe",
  },
  {
    prompt: "My fav character?",
    choiceImageFit: "contain",
    choices: [
      createChoice("Kero", { imageSrc: "kero.jpg" }),
      createChoice("Hello Kitty", { imageSrc: "hello kitty.jpg" }),
      createChoice("Mike Wazowski", { imageSrc: "mike.jpg" }),
    ],
    answer: "Kero",
  },
  {
    prompt: "What can't I eat?",
    showChoiceMedia: false,
    choices: [
      createChoice("Cần tây"),
      createChoice("Mắm tôm"),
      createChoice("Sầu riêng"),
    ],
    answer: "Cần tây",
  },
  {
    prompt: "My fave song?",
    audioKey: "glueSong",
    showChoiceMedia: false,
    choices: [
      createChoice("Glue Song"),
      createChoice("Trình"),
      createChoice("BANG BANG BANG"),
    ],
    answer: "Glue Song",
  },
  {
    prompt: "My fav activity?",
    showChoiceMedia: false,
    choices: [
      createChoice("Be with you <3"),
      createChoice("Cheer"),
      createChoice("Baking"),
    ],
    answer: "Be with you <3",
  },
  {
    prompt: "What are my 2 cats' names?",
    type: "text",
    helper: "Type both names in one box.",
    mediaKey: "catsPhoto",
    placeholder: "Quá dễ với TrungPhan...",
    answer: "Gấu and Min",
    validator: "cats",
  },
  {
    prompt: "My fav thing about you? (hint: all are correct^^",
    showChoiceMedia: false,
    choices: [
      createChoice("How you understand me"),
      createChoice("Talking with you"),
      createChoice("Your kisses"),
    ],
    acceptedAnswers: ["How you understand me", "Talking with you", "Your kisses"],
    answer: "How you understand me",
    displayAnswer: "All answers are correct^^",
  },
  {
    prompt: "My birthday?",
    type: "text",
    helper: "Type it in however you remember it.",
    placeholder: "sai là em cắn anh á",
    answer: "03/03/2006",
    validator: "birthday",
    inputMode: "numeric",
  },
  {
    prompt: "How much do I love you?",
    showChoiceMedia: false,
    choices: [
      createChoice("More than u ever know<3"),
      createChoice("A normal amount"),
      createChoice("Not at all"),
    ],
    answer: "More than u ever know<3",
  },
];

const introCard = document.getElementById("intro-card");
const quizCard = document.getElementById("quiz-card");
const resultCard = document.getElementById("result-card");
const startButton = document.getElementById("start-button");
const restartButton = document.getElementById("restart-button");
const nextButton = document.getElementById("next-button");
const questionCount = document.getElementById("question-count");
const scoreCount = document.getElementById("score-count");
const progressFill = document.getElementById("progress-fill");
const questionLabel = document.getElementById("question-label");
const questionText = document.getElementById("question-text");
const questionHint = document.getElementById("question-hint");
const questionMedia = document.getElementById("question-media");
const choicesWrap = document.getElementById("choices");
const feedback = document.getElementById("feedback");
const resultTitle = document.getElementById("result-title");
const resultCopy = document.getElementById("result-copy");
const resultHearts = document.getElementById("result-hearts");
const resultVideo = document.getElementById("result-video");

let currentIndex = 0;
let score = 0;
let activeAudio = null;

function getQuestionLabel(type) {
  if (type === "text") {
    return "Type your answer";
  }

  if (type === "swatch") {
    return "Choose the color box";
  }

  return "Pick the right answer";
}

function questionUsesChoiceMedia(question) {
  return question.type !== "swatch" && question.showChoiceMedia !== false;
}

function questionUsesContainedChoiceImages(question) {
  return question.choiceImageFit === "contain";
}

function getChoiceData(choice) {
  if (typeof choice === "string") {
    return createChoice(choice);
  }

  return choice;
}

function getAcceptedValues(question) {
  if (Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length > 0) {
    return question.acceptedAnswers.map((choice) => getChoiceData(choice).value);
  }

  return [question.answer];
}

function normalizeLoose(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function checkTextAnswer(question, value) {
  if (question.validator === "cats") {
    const compact = normalizeLoose(value).replace(/\s+/g, "");
    return compact.includes("gau") && compact.includes("min");
  }

  if (question.validator === "birthday") {
    const digits = value.replace(/\D/g, "");
    return digits === "03032006" || digits === "030306";
  }

  return normalizeLoose(value) === normalizeLoose(question.answer);
}

function shuffleArray(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function stopActiveAudio() {
  if (!activeAudio) {
    return;
  }

  activeAudio.pause();
  activeAudio.currentTime = 0;
  activeAudio = null;
}

function stopResultVideoPlayback() {
  const existingVideo = resultVideo.querySelector("video");

  if (!existingVideo) {
    return;
  }

  existingVideo.pause();
  existingVideo.currentTime = 0;
}

function stopAllPlayback() {
  stopActiveAudio();
  stopResultVideoPlayback();
}

function playAnswerAudio(current, choiceData) {
  const audioKey = current.audioKey || choiceData.audioKey;

  if (!audioKey) {
    return;
  }

  const source = soundtrack[audioKey]?.src?.trim();

  if (!source) {
    return;
  }

  stopActiveAudio();
  activeAudio = new Audio(source);
  activeAudio.play().catch(() => {});
}

function completeQuestion(isCorrect, current) {
  if (isCorrect) {
    score += 1;
    scoreCount.textContent = `Score ${score}`;
    feedback.textContent = "Correct. You know my heart so well.";
    feedback.className = "feedback correct";
  } else {
    feedback.textContent = `Oops. The answer is "${current.displayAnswer || current.answer}" ))):.`;
    feedback.className = "feedback wrong";
  }

  nextButton.textContent =
    currentIndex === questions.length - 1 ? "See our love score" : "Next love note";
  nextButton.classList.remove("hidden");
}

function renderQuestionMedia(current) {
  const media = current.mediaKey ? mediaAssets[current.mediaKey] : null;

  questionMedia.innerHTML = "";
  questionMedia.className = "question-media hidden";

  if (!media) {
    return;
  }

  const card = document.createElement("div");
  const frame = document.createElement("div");
  const title = document.createElement("p");
  const note = document.createElement("p");

  card.className = "media-card";
  frame.className = "media-frame";
  title.className = "media-title";
  note.className = "media-note";
  title.textContent = media.title;
  note.textContent = media.note;

  if (media.src) {
    const image = document.createElement("img");

    card.classList.add("has-image");
    image.src = media.src;
    image.alt = media.alt;
    image.loading = "lazy";
    frame.appendChild(image);
  } else {
    const placeholder = document.createElement("div");
    const mark = document.createElement("span");
    const copy = document.createElement("span");

    placeholder.className = "media-placeholder";
    mark.className = "media-placeholder-mark";
    copy.className = "media-placeholder-copy";
    mark.textContent = "+";
    copy.textContent = media.placeholder;

    placeholder.appendChild(mark);
    placeholder.appendChild(copy);
    frame.appendChild(placeholder);
  }

  card.appendChild(frame);
  card.appendChild(title);
  card.appendChild(note);
  questionMedia.appendChild(card);
  questionMedia.classList.remove("hidden");
}

function createChoiceMediaFrame(choiceData) {
  const frame = document.createElement("div");

  frame.className = "choice-media-frame";

  if (choiceData.imageSrc) {
    const image = document.createElement("img");

    image.src = choiceData.imageSrc;
    image.alt = choiceData.imageAlt;
    image.loading = "lazy";
    frame.appendChild(image);
    return frame;
  }

  const placeholder = document.createElement("div");
  const mark = document.createElement("span");
  const copy = document.createElement("span");

  placeholder.className = "choice-media-placeholder";
  mark.className = "choice-media-mark";
  copy.className = "choice-media-copy";
  mark.textContent = "+";
  copy.textContent = choiceData.imagePlaceholder;

  placeholder.appendChild(mark);
  placeholder.appendChild(copy);
  frame.appendChild(placeholder);

  return frame;
}

function renderChoiceQuestion(current) {
  if (current.type === "swatch") {
    choicesWrap.classList.add("swatch-grid");
  } else if (questionUsesChoiceMedia(current)) {
    choicesWrap.classList.add("choice-gallery");
  }

  const renderedChoices = shuffleArray(current.choices.map((choice) => getChoiceData(choice)));

  renderedChoices.forEach((choiceData) => {
    const button = document.createElement("button");

    button.type = "button";
    if (current.type === "swatch") {
      button.className = "choice choice-swatch";
    } else if (questionUsesChoiceMedia(current)) {
      button.className = "choice choice-media-option";
    } else {
      button.className = "choice";
    }

    if (questionUsesContainedChoiceImages(current)) {
      button.classList.add("choice-media-option-contain");
    }
    button.dataset.value = choiceData.value;
    button.addEventListener("click", () => handleChoice(button, choiceData));

    if (current.type === "swatch") {
      const swatch = document.createElement("span");
      const srLabel = document.createElement("span");

      swatch.className = "swatch-color";
      swatch.style.setProperty("--swatch-color", choiceData.swatch);
      srLabel.className = "sr-only";
      srLabel.textContent = choiceData.label;

      button.setAttribute("aria-label", choiceData.label);
      button.appendChild(swatch);
      button.appendChild(srLabel);
    } else if (questionUsesChoiceMedia(current)) {
      const frame = createChoiceMediaFrame(choiceData);
      const label = document.createElement("span");

      if (choiceData.imageSrc) {
        button.classList.add("has-image");
      }

      label.className = "choice-label";
      label.textContent = choiceData.label;
      button.appendChild(frame);
      button.appendChild(label);
    } else {
      const label = document.createElement("span");

      label.className = "choice-label";
      label.textContent = choiceData.label;
      button.appendChild(label);
    }

    choicesWrap.appendChild(button);
  });
}

function renderTextQuestion(current) {
  const form = document.createElement("form");
  const formId = `answer-input-${currentIndex}`;
  const prompt = document.createElement("label");
  const input = document.createElement("input");
  const submitButton = document.createElement("button");

  form.className = "answer-form";

  prompt.className = "answer-prompt";
  prompt.htmlFor = formId;
  prompt.textContent = "Write it here";

  input.id = formId;
  input.className = "answer-input";
  input.type = "text";
  input.name = "answer";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.inputMode = current.inputMode || "text";
  input.placeholder = current.placeholder || "Type your answer";

  submitButton.type = "submit";
  submitButton.className = "submit-button";
  submitButton.textContent = "Lock it in";

  form.appendChild(prompt);
  form.appendChild(input);
  form.appendChild(submitButton);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleTextSubmit(form, input);
  });

  choicesWrap.appendChild(form);
  window.requestAnimationFrame(() => input.focus());
}

function renderQuestion() {
  const current = questions[currentIndex];
  questionCount.textContent = `Question ${currentIndex + 1} / ${questions.length}`;
  scoreCount.textContent = `Score ${score}`;
  progressFill.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;
  questionLabel.textContent = getQuestionLabel(current.type);
  questionText.textContent = current.prompt;
  questionHint.textContent = current.helper || "";
  questionHint.classList.toggle("hidden", !current.helper);
  renderQuestionMedia(current);
  feedback.textContent = "";
  feedback.className = "feedback";
  nextButton.classList.add("hidden");
  choicesWrap.innerHTML = "";
  choicesWrap.className = "choices";

  if (current.type === "text") {
    renderTextQuestion(current);
    return;
  }

  renderChoiceQuestion(current);
}

function handleChoice(button, choiceData) {
  const current = questions[currentIndex];
  const buttons = [...choicesWrap.querySelectorAll(".choice")];
  const acceptedValues = getAcceptedValues(current);
  const choiceValue = choiceData.value;
  const isCorrect = acceptedValues.includes(choiceValue);

  buttons.forEach((item) => {
    item.disabled = true;
    if (acceptedValues.includes(item.dataset.value)) {
      item.classList.add("correct");
    }
  });

  if (!isCorrect) {
    button.classList.add("wrong");
  }

  playAnswerAudio(current, choiceData);
  completeQuestion(isCorrect, current);
}

function handleTextSubmit(form, input) {
  const current = questions[currentIndex];
  const userAnswer = input.value.trim();
  const submitButton = form.querySelector(".submit-button");

  if (!userAnswer) {
    feedback.textContent = "Type something first, sweetheart.";
    feedback.className = "feedback hint";
    return;
  }

  input.disabled = true;
  submitButton.disabled = true;

  if (checkTextAnswer(current, userAnswer)) {
    form.classList.add("correct");
    completeQuestion(true, current);
    return;
  }

  form.classList.add("wrong");
  completeQuestion(false, current);
}

function showResult() {
  stopAllPlayback();
  quizCard.classList.add("hidden");
  resultCard.classList.remove("hidden");
  progressFill.style.width = "100%";

  if (score === questions.length) {
    resultTitle.textContent = "You know my heart by heart.";
    resultCopy.textContent =
      "Perfect score. Anniversary soulmate energy completely confirmed.";
  } else if (score >= 7) {
    resultTitle.textContent = "Still ridiculously cute.";
    resultCopy.textContent = `You got ${score}/${questions.length}. That is honestly such strong loving-partner behavior.`;
  } else {
    resultTitle.textContent = "We need another date-night rematch.";
    resultCopy.textContent = `You got ${score}/${questions.length}. Good thing I still love you more than you ever know.`;
  }

  resultHearts.innerHTML = "";
  const heartCount = Math.max(4, Math.min(8, score + 1));
  for (let index = 0; index < heartCount; index += 1) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = index % 2 === 0 ? "♡" : "♥";
    heart.style.animationDelay = `${index * 90}ms`;
    resultHearts.appendChild(heart);
  }

  renderEndingVideo();
}

function renderEndingVideo() {
  resultVideo.innerHTML = "";

  const card = document.createElement("div");
  const frame = document.createElement("div");
  const title = document.createElement("p");
  const note = document.createElement("p");

  card.className = "video-card";
  frame.className = "video-frame";
  title.className = "video-title";
  note.className = "video-note";
  title.textContent = endingSurprise.title;
  note.textContent = endingSurprise.note;

  if (endingSurprise.src) {
    const video = document.createElement("video");
    const downloadLink = document.createElement("a");

    video.src = endingSurprise.src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "metadata";

    if (endingSurprise.poster) {
      video.poster = endingSurprise.poster;
    }

    downloadLink.className = "video-download";
    downloadLink.href = endingSurprise.src;
    downloadLink.download = endingSurprise.downloadName;
    downloadLink.textContent = "Download the video";

    frame.appendChild(video);
    card.appendChild(frame);
    card.appendChild(title);
    card.appendChild(note);
    card.appendChild(downloadLink);
    resultVideo.appendChild(card);

    window.requestAnimationFrame(() => {
      video.play().catch(() => {});
    });
    return;
  }

  const placeholder = document.createElement("div");
  const mark = document.createElement("span");
  const copy = document.createElement("span");

  placeholder.className = "media-placeholder";
  mark.className = "media-placeholder-mark";
  copy.className = "media-placeholder-copy";
  mark.textContent = "+";
  copy.textContent = endingSurprise.placeholder;

  placeholder.appendChild(mark);
  placeholder.appendChild(copy);
  frame.appendChild(placeholder);
  card.appendChild(frame);
  card.appendChild(title);
  card.appendChild(note);
  resultVideo.appendChild(card);
}

function goToNextQuestion() {
  currentIndex += 1;
  if (currentIndex < questions.length) {
    renderQuestion();
    return;
  }

  showResult();
}

function startQuiz() {
  stopAllPlayback();
  currentIndex = 0;
  score = 0;
  introCard.classList.add("hidden");
  resultCard.classList.add("hidden");
  resultVideo.innerHTML = "";
  quizCard.classList.remove("hidden");
  renderQuestion();
}

startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", goToNextQuestion);
