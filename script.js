const root = document.documentElement;
let savedTheme = null;
try {
  savedTheme = localStorage.getItem("learn-c-theme");
} catch {
  // Theme selection still works for the current page when storage is unavailable.
}
const systemTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
const initialTheme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : systemTheme;

function applyTheme(theme) {
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f3f0e6" : "#101310");
  const button = document.querySelector("[data-theme-toggle]");
  if (button) {
    const isLight = theme === "light";
    button.textContent = isLight ? "Night" : "Day";
    button.setAttribute("aria-label", isLight ? "Switch to night theme" : "Switch to day theme");
    button.setAttribute("aria-pressed", isLight ? "true" : "false");
  }
}

applyTheme(initialTheme);

const navLinks = document.querySelector(".nav-links");
if (navLinks && !navLinks.querySelector("[data-theme-toggle]")) {
  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.className = "theme-toggle";
  themeButton.dataset.themeToggle = "";
  themeButton.title = "Change color theme";
  navLinks.insertBefore(themeButton, navLinks.firstChild);
  applyTheme(initialTheme);
  themeButton.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem("learn-c-theme", nextTheme);
    } catch {
      // Keep the theme change active for this page even if it cannot be saved.
    }
    applyTheme(nextTheme);
  });
}

const lessons = {
  en: [
    {
      title: "Hello, C",
      category: "Basics",
      level: "Beginner",
      minutes: "8 min",
      intro: "Start with the smallest complete C program and learn how a source file becomes a running executable.",
      code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}'
    },
    {
      title: "Variables",
      category: "Fundamentals",
      level: "Beginner",
      minutes: "12 min",
      intro: "Variables give values names and types, so the compiler knows how much memory to reserve and how to interpret it.",
      code: 'int score = 42;\nfloat average = 87.5f;\nchar grade = \'A\';\n\nprintf("%d %f %c\\n", score, average, grade);'
    },
    {
      title: "Loops",
      category: "Control flow",
      level: "Beginner",
      minutes: "15 min",
      intro: "Loops repeat a block of code until a condition changes. Use for-loops when iteration count is known.",
      code: 'for (int i = 1; i <= 5; i++) {\n    printf("%d\\n", i);\n}'
    },
    {
      title: "Functions",
      category: "Structure",
      level: "Intermediate",
      minutes: "18 min",
      intro: "Functions split a program into reusable operations with a name, inputs, and a return type.",
      code: 'int square(int value) {\n    return value * value;\n}\n\nint result = square(6);'
    }
  ],
  bn: [
    {
      title: "হ্যালো, C",
      category: "ভিত্তি",
      level: "শুরুর ধাপ",
      minutes: "৮ মিনিট",
      intro: "সবচেয়ে ছোট সম্পূর্ণ C প্রোগ্রামটি দিয়ে শুরু করুন এবং শিখুন কীভাবে সোর্স ফাইল রানযোগ্য প্রোগ্রামে পরিণত হয়।",
      code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}'
    },
    {
      title: "ভ্যারিয়েবল",
      category: "মূল ধারণা",
      level: "শুরুর ধাপ",
      minutes: "১২ মিনিট",
      intro: "ভ্যালুকে নাম এবং টাইপ দিয়ে সংরক্ষণ করা যায়, যাতে কম্পাইলার জানে কতটুকু মেমরি ব্যবহার করতে হবে।",
      code: 'int score = 42;\nfloat average = 87.5f;\nchar grade = \'A\';\n\nprintf("%d %f %c\\n", score, average, grade);'
    },
    {
      title: "লুপ",
      category: "কন্ট্রোল ফ্লো",
      level: "শুরুর ধাপ",
      minutes: "১৫ মিনিট",
      intro: "শর্ত বদল না হওয়া পর্যন্ত লুপ একটি কোড ব্লক বারবার চালায়। পুনরাবৃত্তির সংখ্যা জানা থাকলে for-loop ব্যবহার করুন।",
      code: 'for (int i = 1; i <= 5; i++) {\n    printf("%d\\n", i);\n}'
    },
    {
      title: "ফাংশন",
      category: "গঠন",
      level: "মধ্যম",
      minutes: "১৮ মিনিট",
      intro: "ফাংশন প্রোগ্রামকে নাম, ইনপুট এবং রিটার্ন টাইপসহ পুনরায় ব্যবহারযোগ্য অংশে ভাগ করে।",
      code: 'int square(int value) {\n    return value * value;\n}\n\nint result = square(6);'
    }
  ]
};

const preview = document.querySelector("[data-app-preview]");
if (preview) {
  let language = "en";
  let activeLesson = 0;
  const completedLessons = new Set();
  const lessonButtons = [...preview.querySelectorAll(".lesson-button")];
  const lessonLabels = [...preview.querySelectorAll("[data-lesson-label]")];
  const titles = [...preview.querySelectorAll("[data-lesson-title]")];
  const intro = preview.querySelector("[data-lesson-intro]");
  const code = preview.querySelector("[data-code]");
  const category = preview.querySelector("[data-category]");
  const level = preview.querySelector("[data-level]");
  const minutes = preview.querySelector("[data-minutes]");
  const completeButton = preview.querySelector("[data-complete]");
  const copyButton = preview.querySelector("[data-copy]");
  let copyFeedbackTimer;
  const interfaceText = {
    en: { lessons: "Lessons", demo: "Demo", breadcrumb: "Learn C", copy: "Copy", copied: "Copied", copyFailed: "Copy failed", complete: "Mark complete", completed: "Completed ✓", lessonAria: "Demo lessons", languageAria: "Preview language" },
    bn: { lessons: "পাঠসমূহ", demo: "নমুনা", breadcrumb: "Learn C", copy: "কপি", copied: "কপি হয়েছে", copyFailed: "কপি করা যায়নি", complete: "পাঠ সম্পন্ন", completed: "সম্পন্ন ✓", lessonAria: "নমুনা পাঠ", languageAria: "পূর্বরূপের ভাষা" }
  };

  function renderLesson() {
    const lesson = lessons[language][activeLesson];
    titles.forEach((title) => { title.textContent = lesson.title; });
    intro.textContent = lesson.intro;
    code.textContent = lesson.code;
    category.textContent = lesson.category;
    level.textContent = lesson.level;
    minutes.textContent = lesson.minutes;
    const isComplete = completedLessons.has(activeLesson);
    completeButton.classList.toggle("completed", isComplete);
    completeButton.setAttribute("aria-pressed", String(isComplete));
    completeButton.textContent = isComplete ? interfaceText[language].completed : interfaceText[language].complete;
  }

  lessonButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      activeLesson = index;
      lessonButtons.forEach((item, buttonIndex) => {
        item.classList.toggle("active", buttonIndex === index);
        item.setAttribute("aria-pressed", String(buttonIndex === index));
      });
      button.classList.add("active");
      renderLesson();
    });
  });

  preview.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => {
      language = button.dataset.language;
      preview.setAttribute("lang", language);
      preview.querySelectorAll("[data-language]").forEach((item) => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      lessonLabels.forEach((label, index) => { label.textContent = lessons[language][index].title; });
      preview.querySelector("[data-demo-label]").textContent = interfaceText[language].lessons;
      preview.querySelector("[data-demo-badge]").textContent = interfaceText[language].demo;
      preview.querySelector("[data-breadcrumb]").textContent = interfaceText[language].breadcrumb;
      preview.querySelector("[data-demo-aria]").setAttribute("aria-label", interfaceText[language].lessonAria);
      preview.querySelector("[data-language-aria]").setAttribute("aria-label", interfaceText[language].languageAria);
      copyButton.textContent = interfaceText[language].copy;
      renderLesson();
    });
  });

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // Continue with the local fallback if browser clipboard access is denied.
      }
    }

    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    try {
      if (!document.execCommand("copy")) {
        throw new Error("Clipboard copy command was not accepted.");
      }
    } catch {
      throw new Error("The browser could not copy the lesson code.");
    } finally {
      field.remove();
    }
  }

  copyButton.addEventListener("click", async () => {
    clearTimeout(copyFeedbackTimer);
    try {
      await copyText(code.textContent);
      copyButton.textContent = interfaceText[language].copied;
    } catch {
      copyButton.textContent = interfaceText[language].copyFailed;
    }
    copyFeedbackTimer = setTimeout(() => {
      copyButton.textContent = interfaceText[language].copy;
    }, 1600);
  });

  completeButton.addEventListener("click", () => {
    if (completedLessons.has(activeLesson)) {
      completedLessons.delete(activeLesson);
    } else {
      completedLessons.add(activeLesson);
    }
    renderLesson();
  });

  renderLesson();
}
