
const supabaseClient = window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_ANON_KEY
);

const ADMIN_EMAIL = "roshankannojiya21@gmail.com";

const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const loginMessage = document.getElementById("loginMessage");
const adminMessage = document.getElementById("adminMessage");

function message(text, isError = false) {
  adminMessage.textContent = text;
  adminMessage.style.color = isError ? "#ff7777" : "#72dfa0";
}

async function checkAdmin() {
  const { data: { session }, error } =
    await supabaseClient.auth.getSession();

  if (error || !session) {
    loginSection.hidden = false;
    dashboard.hidden = true;
    return;
  }

  if ((session.user.email || "").toLowerCase() !== ADMIN_EMAIL) {
    await supabaseClient.auth.signOut();
    loginMessage.textContent = "This account is not authorised.";
    loginSection.hidden = false;
    dashboard.hidden = true;
    return;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  await refreshOptions();
}

document.getElementById("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  loginMessage.textContent = "Signing in...";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginMessage.textContent = "Login failed: " + error.message;
    return;
  }

  if ((data.user.email || "").toLowerCase() !== ADMIN_EMAIL) {
    await supabaseClient.auth.signOut();
    loginMessage.textContent = "This account is not authorised.";
    return;
  }

  loginMessage.textContent = "";
  await checkAdmin();
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  dashboard.hidden = true;
  loginSection.hidden = false;
  loginMessage.textContent = "You have been logged out.";
});

async function refreshOptions() {
  const [classesResult, subjectsResult, chaptersResult] = await Promise.all([
    supabaseClient.from("classes").select("id,name").order("sort_order"),
    supabaseClient.from("subjects").select("id,name,class_id").order("sort_order"),
    supabaseClient.from("chapters").select("id,name,subject_id").order("sort_order")
  ]);

  if (classesResult.error || subjectsResult.error || chaptersResult.error) {
    message("Could not load database records. Check your permissions.", true);
    return;
  }

  fillSelect("subjectClass", classesResult.data, "Choose class");
  fillSelect("chapterSubject", subjectsResult.data, "Choose subject");
  fillSelect("resourceChapter", chaptersResult.data, "Choose chapter");
}

function fillSelect(elementId, records, placeholder) {
  const select = document.getElementById(elementId);
  select.innerHTML = "";

  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  select.appendChild(first);

  records.forEach(record => {
    const option = document.createElement("option");
    option.value = record.id;
    option.textContent = record.name;
    select.appendChild(option);
  });
}

function orderValue(id) {
  return Math.max(0, Number(document.getElementById(id).value) || 0);
}

document.getElementById("classForm").addEventListener("submit", async event => {
  event.preventDefault();

  const { error } = await supabaseClient.from("classes").insert({
    name: document.getElementById("className").value.trim(),
    sort_order: orderValue("classOrder"),
    is_published: true
  });

  if (error) {
    message("Could not add class: " + error.message, true);
    return;
  }

  event.target.reset();
  message("Class added successfully.");
  await refreshOptions();
});

document.getElementById("subjectForm").addEventListener("submit", async event => {
  event.preventDefault();

  const { error } = await supabaseClient.from("subjects").insert({
    class_id: Number(document.getElementById("subjectClass").value),
    name: document.getElementById("subjectName").value.trim(),
    sort_order: orderValue("subjectOrder"),
    is_published: true
  });

  if (error) {
    message("Could not add subject: " + error.message, true);
    return;
  }

  event.target.reset();
  message("Subject added successfully.");
  await refreshOptions();
});

document.getElementById("chapterForm").addEventListener("submit", async event => {
  event.preventDefault();

  const { error } = await supabaseClient.from("chapters").insert({
    subject_id: Number(document.getElementById("chapterSubject").value),
    name: document.getElementById("chapterName").value.trim(),
    sort_order: orderValue("chapterOrder"),
    is_published: true
  });

  if (error) {
    message("Could not add chapter: " + error.message, true);
    return;
  }

  event.target.reset();
  message("Chapter added successfully.");
  await refreshOptions();
});

document.getElementById("resourceForm").addEventListener("submit", async event => {
  event.preventDefault();

  const url = document.getElementById("resourceUrl").value.trim();

  if (!/^https?:\/\//i.test(url)) {
    message("Enter a valid link beginning with https:// or http://", true);
    return;
  }

  const { error } = await supabaseClient.from("materials").insert({
    chapter_id: Number(document.getElementById("resourceChapter").value),
    title: document.getElementById("resourceTitle").value.trim(),
    resource_type: document.getElementById("resourceType").value.trim(),
    destination_url: url,
    sort_order: orderValue("resourceOrder"),
    is_published: true
  });

  if (error) {
    message("Could not add resource: " + error.message, true);
    return;
  }

  event.target.reset();
  message("Resource added and published successfully.");
  await refreshOptions();
});

checkAdmin();
