let data = [];

const supabaseClient = window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_ANON_KEY
);
const content = document.getElementById("content");
const breadcrumbs = document.getElementById("breadcrumbs");
document.getElementById("year").textContent = new Date().getFullYear();

let selectedClass = null;
let selectedSubject = null;

function setBreadcrumb(items) {
  breadcrumbs.innerHTML = "";
  items.forEach((item, index) => {
    const span = document.createElement("span");
    span.className = "crumb" + (index === items.length - 1 ? " current" : "");
    span.textContent = item.label;
    if (index !== items.length - 1) {
      span.addEventListener("click", item.action);
    }
    breadcrumbs.appendChild(span);
  });
}

function card({icon, title, subtitle, action, chapterNumber}) {
  const button = document.createElement("button");
  button.className = "select-card";
  button.type = "button";
  button.innerHTML = `
    <div class="card-top">
      <span class="card-icon">${icon}</span>
      <span class="card-arrow">↗</span>
    </div>
    ${chapterNumber ? `<div class="chapter-number">${chapterNumber}</div>` : ""}
    <div class="card-title"></div>
    <div class="card-subtitle"></div>`;
  button.querySelector(".card-title").textContent = title;
  button.querySelector(".card-subtitle").textContent = subtitle || "";
  button.addEventListener("click", action);
  return button;
}

function resourceCard(resource) {
  const a = document.createElement("a");
  a.className = "resource-card";
  a.href = resource.url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  const icons = {
    "Chapterwise Notes":"▤", "Exercise Solutions":"✎", "PYQ":"◷",
    "TYQ":"✓", "Previous Year Papers":"▧", "Important Questions":"★",
    "Short Notes":"≡"
  };
  a.innerHTML = `<span class="resource-icon">${icons[resource.type] || "↗"}</span>
    <span class="resource-info"><strong></strong><small></small></span><span class="open-arrow">↗</span>`;
  a.querySelector("strong").textContent = resource.title || resource.type;
  a.querySelector("small").textContent = resource.type;
  return a;
}

function showClasses() {
  selectedClass = null;
  selectedSubject = null;
  setBreadcrumb([{label:"Home"}]);
  document.querySelector("#app .eyebrow").textContent = "GET STARTED";
  document.querySelector("#app h2").textContent = "Choose your class";
  document.querySelector(".step-count").textContent = "01 / 03";
  content.className = "card-grid";
  content.innerHTML = "";

if (!data.length) {
  empty("Study materials are being added. Please check back soon.");
  return;
}

data.forEach(item => content.appendChild(card({
    icon:item.icon, title:item.name, subtitle:item.subtitle,
    action:() => showSubjects(item)
  })));
}

function showSubjects(classItem) {
  selectedClass = classItem;
  selectedSubject = null;
  setBreadcrumb([
    {label:"Home", action:showClasses},
    {label:classItem.name}
  ]);
  document.querySelector("#app .eyebrow").textContent = classItem.name.toUpperCase();
  document.querySelector("#app h2").textContent = "Choose a subject";
  document.querySelector(".step-count").textContent = "02 / 03";
  content.className = "card-grid";
  content.innerHTML = "";
  if (!classItem.subjects.length) return empty("Subjects will be added soon.");
  classItem.subjects.forEach(subject => content.appendChild(card({
    icon:"▣", title:subject.name, subtitle:`${subject.chapters.length} chapters listed`,
    action:() => showChapters(subject)
  })));
  addBackButton(showClasses);
}

function showChapters(subject) {
  selectedSubject = subject;
  setBreadcrumb([
    {label:"Home", action:showClasses},
    {label:selectedClass.name, action:() => showSubjects(selectedClass)},
    {label:subject.name}
  ]);
  document.querySelector("#app .eyebrow").textContent = subject.name.toUpperCase();
  document.querySelector("#app h2").textContent = "Select a chapter";
  document.querySelector(".step-count").textContent = "03 / 03";
  content.className = "card-grid";
  content.innerHTML = "";
  if (!subject.chapters.length) return empty("Chapter list will be available soon.");
  subject.chapters.forEach((chapter, index) => content.appendChild(card({
    icon:"▤", title:chapter.name, subtitle:`${chapter.resources.length} resources available`,
    chapterNumber:`CHAPTER ${(index + 1).toString().padStart(2,"0")}`,
    action:() => showResources(chapter)
  })));
  addBackButton(() => showSubjects(selectedClass));
}

function showResources(chapter) {
  setBreadcrumb([
    {label:"Home", action:showClasses},
    {label:selectedClass.name, action:() => showSubjects(selectedClass)},
    {label:selectedSubject.name, action:() => showChapters(selectedSubject)},
    {label:chapter.name}
  ]);
  document.querySelector("#app .eyebrow").textContent = "CHAPTER RESOURCES";
  document.querySelector("#app h2").textContent = chapter.name;
  document.querySelector(".step-count").textContent = `${chapter.resources.length} ITEMS`;
  content.className = "card-grid";
  content.innerHTML = "";
  if (!chapter.resources.length) return empty("Materials for this chapter will be added soon.");
  chapter.resources.forEach(resource => content.appendChild(resourceCard(resource)));
  addBackButton(() => showChapters(selectedSubject));
}

function empty(message) {
  content.className = "card-grid";
  content.innerHTML = "";
  const box = document.createElement("div");
  box.className = "empty-state";
  box.textContent = message;
  content.appendChild(box);
  if (selectedClass) addBackButton(selectedSubject ? () => showSubjects(selectedClass) : showClasses);
}

function addBackButton(action) {
  const button = document.createElement("button");
  button.className = "back-button";
  button.type = "button";
  button.textContent = "← Go back";
  button.addEventListener("click", action);
  content.appendChild(button);
}

document.getElementById("homeLink").addEventListener("click", event => {
  event.preventDefault();
  showClasses();
  window.scrollTo({top:0,behavior:"smooth"});
});

async function loadDatabaseContent() {
  try {
    const { data: rows, error } = await supabaseClient
      .from("classes")
      .select(`
        id, name, sort_order,
        subjects (
          id, name, sort_order,
          chapters (
            id, name, sort_order,
            materials (
              id, title, resource_type, destination_url, sort_order
            )
          )
        )
      `)
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;

    data = (rows || []).map(cls => ({
      id: String(cls.id),
      name: cls.name,
      subtitle: cls.name.toLowerCase().includes("10")
        ? "SSC · Maharashtra State Board"
        : "HSC · Maharashtra State Board",
      icon: cls.name.match(/\d+/)?.[0] || "▣",
      subjects: (cls.subjects || []).map(subject => ({
        id: String(subject.id),
        name: subject.name,
        chapters: (subject.chapters || []).map(chapter => ({
          id: String(chapter.id),
          name: chapter.name,
          resources: (chapter.materials || []).map(material => ({
            type: material.resource_type,
            title: material.title,
            url: material.destination_url
          }))
        }))
      }))
    }));

    showClasses();
  } catch (error) {
    console.error("Supabase error:", error);
    empty("Unable to load study materials. Please try again later.");
  }
}

loadDatabaseContent();
