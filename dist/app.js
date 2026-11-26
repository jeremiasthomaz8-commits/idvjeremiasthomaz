"use strict";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const masthead = document.querySelector(".masthead");
const toast = document.querySelector("#toast");
const progress = document.querySelector(".progress");
const manifesto = document.querySelector("[data-word-reveal]");

document.documentElement.classList.add("enhanced");

document.addEventListener("click", event => {
  const link = event.target.closest("a[href^='#']");
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;

  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
});

const navLinks = Array.from(document.querySelectorAll(".chapter-index a, .footer-nav a"));
const trackedSections = Array.from(document.querySelectorAll("#inicio, #indice, .chapter-intro, .guide-section"));
let previousSection = "";

function updateNavigation() {
  const probe = window.innerHeight * .3;
  const current = trackedSections.findLast(section => section.getBoundingClientRect().top <= probe);
  const sectionId = current ? "#" + current.id : "";
  if (sectionId === previousSection) return;
  previousSection = sectionId;

  for (const link of navLinks) {
    if (link.hash === sectionId) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function prepareWords() {
  const copy = manifesto.textContent.trim();
  const words = copy.split(/\s+/);
  const screenReaderCopy = document.createElement("span");
  screenReaderCopy.className = "visually-hidden";
  screenReaderCopy.textContent = copy;
  const visualCopy = document.createElement("span");
  visualCopy.setAttribute("aria-hidden", "true");
  const spans = words.map((word, index) => {
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = word;
    if (index) visualCopy.append(" ");
    visualCopy.append(span);
    return span;
  });
  manifesto.replaceChildren(screenReaderCopy, visualCopy);
  return spans;
}

const words = prepareWords();
let previousWordProgress = -1;

function updateWords() {
  const bounds = manifesto.getBoundingClientRect();
  const start = window.innerHeight * .9;
  const end = window.innerHeight * .43;
  const value = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, (start - bounds.top) / (start - end)));
  if (value === previousWordProgress) return;
  previousWordProgress = value;

  words.forEach((word, index) => {
    const visibility = Math.max(.57, Math.min(1, .57 + (value * (words.length + 1) - index) * .43));
    word.style.setProperty("--word-visibility", visibility.toFixed(2));
  });
}

let scrollFrame = 0;

function updateScroll() {
  scrollFrame = 0;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  progress.style.setProperty("--progress", fraction);
  masthead.classList.toggle("is-scrolled", window.scrollY > 140);
  updateNavigation();
  updateWords();
}

function requestScrollUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}

addEventListener("scroll", requestScrollUpdate, { passive: true });
addEventListener("resize", requestScrollUpdate);
addEventListener("load", requestScrollUpdate);
reducedMotion.addEventListener("change", requestScrollUpdate);
if (document.fonts) document.fonts.ready.then(requestScrollUpdate);
updateScroll();

if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove("awaiting-reveal");
      reveal.unobserve(target);
    }
  }, { threshold: 0, rootMargin: "0px 0px -24px" });

  for (const item of document.querySelectorAll("[data-reveal]")) {
    if (item.getBoundingClientRect().top < window.innerHeight) continue;
    item.classList.add("awaiting-reveal");
    reveal.observe(item);
  }
}

let toastTimeout;
function showToast(message) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toastTimeout = setTimeout(() => { toast.textContent = ""; }, 3300);
}

for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const hex = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(hex);
      showToast(hex + " copiado.");
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(button.querySelector("strong"));
      selection.removeAllRanges();
      selection.addRange(range);
      showToast(hex + " selecionado para copiar.");
    }
  });
}

const iconGallery = document.querySelector(".icon-gallery");
const iconPreviews = document.querySelectorAll("[data-icon-preview]");
const iconCurrent = document.querySelector("#icon-current");
const iconContextLabel = document.querySelector("#icon-context-label");

iconGallery.addEventListener("click", event => {
  const choice = event.target.closest("button");
  if (!choice || choice.getAttribute("aria-pressed") === "true") return;

  iconGallery.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
  choice.setAttribute("aria-pressed", "true");
  const icon = choice.querySelector("use").getAttribute("href");
  const label = choice.querySelector("span").textContent;
  for (const preview of iconPreviews) preview.setAttribute("href", icon);
  iconCurrent.textContent = label;
  iconContextLabel.textContent = label;
});

const form = document.querySelector("#briefing-demo");
const projectInput = form.elements.projeto;
const briefingPreview = document.querySelector("#briefing-preview");
form.addEventListener("submit", event => {
  event.preventDefault();
  const project = projectInput.value.trim();
  if (!project) {
    projectInput.setCustomValidity("Digite o nome do projeto.");
    projectInput.reportValidity();
    return;
  }
  briefingPreview.hidden = false;
  briefingPreview.textContent = project + " · " + form.elements.area.value;
});
form.addEventListener("input", () => {
  projectInput.setCustomValidity("");
  briefingPreview.hidden = true;
});

const examples = document.querySelector("#button-examples");
const exampleButtons = examples.querySelectorAll("[data-example]");
const demoFeedback = document.querySelector("#acao-demo");
const stateMessages = {
  default: "Padrão. Use Tab para experimentar o foco do teclado.",
  hover: "Ao passar o mouse, a cor indica que o botão está pronto para receber uma ação.",
  active: "Pressionado. O botão reduz levemente de escala durante o clique.",
  disabled: "Desativado. Os botões ficam indisponíveis para clique e teclado."
};

document.querySelector(".state-picker").addEventListener("change", event => {
  const state = event.target.value;
  examples.dataset.state = state;
  for (const button of exampleButtons) button.disabled = state === "disabled";
  demoFeedback.textContent = stateMessages[state];
});

for (const button of exampleButtons) {
  button.addEventListener("click", () => {
    demoFeedback.textContent = "Ação de exemplo acionada. “" + button.textContent.trim() + "”.";
  });
}

for (const tabList of document.querySelectorAll("[data-tabs]")) {
  const tabs = Array.from(tabList.querySelectorAll("[role='tab']"));
  function selectTab(chosen) {
    for (const tab of tabs) {
      const selected = tab === chosen;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", String(selected));
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    }
    requestScrollUpdate();
  }

  tabList.addEventListener("click", event => {
    const tab = event.target.closest("[role='tab']");
    if (tab) selectTab(tab);
  });

  tabList.addEventListener("keydown", event => {
    const index = tabs.indexOf(event.target);
    const targetIndex = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (targetIndex === undefined || index < 0) return;

    event.preventDefault();
    selectTab(tabs[targetIndex]);
    tabs[targetIndex].focus();
  });
}

const motionButton = document.querySelector("#play-motion");
const motionStage = document.querySelector(".motion-stage");
motionButton.addEventListener("click", () => {
  if (reducedMotion.matches) {
    showToast("A assinatura está visível no modo de movimento reduzido.");
    return;
  }
  if (motionStage.classList.contains("is-playing")) return;
  motionStage.classList.add("is-playing");
  motionButton.querySelector("span").textContent = "Reproduzindo…";
  motionButton.setAttribute("aria-disabled", "true");
});
motionStage.addEventListener("animationend", event => {
  if (event.animationName !== "motion-signature") return;
  motionStage.classList.remove("is-playing");
  motionButton.querySelector("span").textContent = "Reproduzir novamente";
  motionButton.removeAttribute("aria-disabled");
});
