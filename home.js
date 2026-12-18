const get = (selector) => document.querySelector(selector);
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

function enter(element, direction = 0) {
  if (motion.matches || !element.animate) return;
  element.animate([
    { opacity: 0.25, transform: `translate(${direction * 20}px, 10px)` },
    { opacity: 1, transform: "none" }
  ], { duration: 350, easing: "ease-out" });
}

const menu = get("#menu");
menu.hidden = false;
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
get("header").addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    menu.setAttribute("aria-expanded", "false");
    menu.focus();
  }
});
get("#nav").addEventListener("click", () => menu.setAttribute("aria-expanded", "false"));

const photos = [...document.querySelectorAll(".portraits picture")];
let current = 0;
function changePhoto(delta) {
  photos[current].classList.remove("current");
  current = (current + delta + photos.length) % photos.length;
  const photo = photos[current];
  photo.classList.add("current");
  get("#person").textContent = photo.dataset.name + " checked in";
  get("#stamp").textContent = "Today at " + photo.dataset.time;
  enter(get(".signal"), delta);
}
get(".arrows").hidden = false;
get(".arrows button:first-child").addEventListener("click", () => changePhoto(-1));
get(".arrows button:last-child").addEventListener("click", () => changePhoto(1));

// Each branch is an illustrative day, advanced only by the visitor.
const scenarios = [
  [
    {
      who: "Maya", icon: "clock-3", title: "Not checked in yet", time: "Daily reminder: 9:00 AM",
      text: "Ava can see whether you’ve checked in today. She can’t see your location.",
      action: "I’m here today"
    },
    {
      who: "Maya", icon: "check", title: "Checked in today", time: "Recorded at 8:42 AM",
      text: "Ava can now see your check-in. She doesn’t need to reply.",
      action: "See Ava’s view"
    },
    {
      who: "Ava", icon: "check", title: "Maya checked in today", time: "8:42 AM, Maya’s time",
      text: "Ava sees the time of Maya’s tap, not where Maya was or what she was doing.",
      action: "Try a missed check-in"
    }
  ],
  [
    {
      who: "Maya", icon: "bell", title: "Time to check in", time: "9:00 AM, Maya’s time",
      text: "Maya hasn’t checked in. HardBeet tries to remind her first. Ava hasn’t been alerted.",
      action: "Skip ahead one hour"
    },
    {
      who: "Ava", icon: "bell", title: "No check-in yet", time: "10:00 AM, Maya’s time",
      text: "HardBeet tries to notify Ava. A missed check-in doesn’t tell her why. She can plan to call or text.",
      action: "I’ll reach out"
    },
    {
      who: "Ava", icon: "hand-heart", title: "You plan to reach out", time: "Up to 30 minutes",
      text: "Other approved followers can see a temporary plan, not Ava’s name. Ava still needs to call or text herself.",
      action: "Try pausing sharing"
    }
  ],
  [
    {
      who: "Maya", icon: "pause", title: "Take a break", time: "Pause for 24 hours",
      text: "Maya is going offline. She can pause just her sharing with Ava without changing any other agreement.",
      action: "Pause for 24 hours"
    },
    {
      who: "Ava", icon: "pause", title: "Maya paused sharing", time: "Sharing paused",
      text: "Ava can’t see Maya’s check-in or daily timing. She won’t receive missed check-in alerts during the pause.",
      action: "Try a regular morning"
    }
  ]
];

const choices = [...document.querySelectorAll(".choices button")];
const phone = get("#phone");
const action = get(".action");
let scenario = 0;
let step = 0;
function showStep(index, position = 0) {
  scenario = index;
  step = position;
  const view = scenarios[scenario][step];
  choices.forEach((button, i) => button.setAttribute("aria-pressed", i === scenario));
  phone.classList.toggle("success", view.icon === "check");
  get(".demo-icon use").setAttribute("href", "#i-" + view.icon);
  get("#perspective").textContent = view.who + "’s view";
  get("#state").textContent = view.title;
  get("#time").textContent = view.time;
  get("#explain").textContent = view.text;
  action.textContent = view.action;
  enter(get("#example"));
}

choices.forEach((button, index) => {
  button.disabled = false;
  button.addEventListener("click", () => {
    showStep(index);
    if (window.matchMedia("(max-width: 740px)").matches) {
      get(".choices").scrollIntoView({ block: "start" });
    }
  });
});
action.addEventListener("click", () => {
  if (step + 1 < scenarios[scenario].length) showStep(scenario, step + 1);
  else showStep((scenario + 1) % scenarios.length);
});
get(".try").addEventListener("click", () => showStep(0));
get(".restart").addEventListener("click", () => showStep(0));
showStep(0);
get(".device-area").hidden = false;

const figures = document.querySelectorAll(".screens figure");
const tabs = document.querySelectorAll(".screen-choices button");
function selectScreen(index) {
  figures.forEach((figure, i) => {
    figure.classList.toggle("selected", i === index);
    tabs[i].setAttribute("aria-pressed", i === index);
  });
}
tabs.forEach((button, index) => button.addEventListener("click", () => selectScreen(index)));
selectScreen(0);
get(".screen-choices").hidden = false;

const viewer = get("dialog");
if (viewer.showModal) {
  for (const figure of figures) {
    const link = figure.querySelector("a");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const img = figure.querySelector("img");
      get("#screen-title").textContent = figure.querySelector("figcaption").textContent;
      get(".viewer img").alt = img.alt;
      get(".viewer img").src = img.src;
      viewer.showModal();
      viewer.scrollTop = 0;
    });
  }
  get(".viewer-bar button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
}

get('a[href="#sharing"]').addEventListener("click", () => { get("#sharing").open = true; });

const locale = get("#locale");
function translate() {
  const option = locale.selectedOptions[0];
  const phrase = get("#phrase");
  phrase.lang = option.value;
  phrase.textContent = option.dataset.phrase;
  const prefix = option.value === "en" ? "./" : `./legal/${option.value}/`;
  for (const link of document.querySelectorAll(".translator a")) {
    link.href = prefix + link.getAttribute("href").split("/").pop();
    link.hreflang = option.value;
  }
  enter(get(".phrase"));
}
locale.addEventListener("change", translate);
translate();
get(".translator").hidden = false;
