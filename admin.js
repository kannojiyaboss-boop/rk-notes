
const supabaseClient = window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_ANON_KEY
);

const ADMIN_EMAIL = "roshankannojiya21@gmail.com";

const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const loginMessage = document.getElementById("loginMessage");
const adminMessage = document.getElementById("adminMessage");
const manageRecords = document.getElementById("manageRecords");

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
  await loadManageRecords();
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

// ADD CLASS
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
  await loadManageRecords();
});

// ADD SUBJECT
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
  await loadManageRecords();
});

// ADD CHAPTER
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
  await loadManageRecords();
});

// ADD RESOURCE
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
  await loadManageRecords();
});

// DISPLAY EXISTING RECORDS
async function loadManageRecords() {
  if (!manageRecords) {
    message("Management section is missing from admin.html.", true);
    return;
  }

  manageRecords.innerHTML = "<p>Loading records...</p>";

  const tables = [
    ["classes", "Classes"],
    ["subjects", "Subjects"],
    ["chapters", "Chapters"],
    ["materials", "Resources"]
  ];

  let html = "";

  for (const [table, heading] of tables) {
    const { data, error } = await supabaseClient
      .from(table)
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      manageRecords.textContent = "Could not load records: " + error.message;
      return;
    }

    html += `<div class="admin-section">
      <h3>${heading}</h3>`;

    if (!data.length) {
      html += "<p>No records found.</p>";
    }

    data.forEach(record => {
      const title = record.name || record.title || "Untitled";
      const details = table === "materials" ? record.resource_type : "";

      html += `
        <div style="padding:12px;margin:10px 0;border:1px solid #444;border-radius:8px;">
          <strong>${escapeAdminText(title)}</strong>
          <p>${escapeAdminText(details || "")}</p>
          <p>Status: ${record.is_published ? "Published" : "Unpublished"}</p>
          <button data-action="edit" data-table="${table}" data-id="${record.id}">Edit</button>
          <button data-action="toggle" data-table="${table}" data-id="${record.id}">
            ${record.is_published ? "Unpublish" : "Publish"}
          </button>
          <button data-action="delete" data-table="${table}" data-id="${record.id}">Delete</button>
        </div>`;
    });

    html += "</div>";
  }

  manageRecords.innerHTML = html;
}

function escapeAdminText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// MANAGEMENT BUTTONS
manageRecords.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const table = button.dataset.table;
  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  // PUBLISH / UNPUBLISH
  if (action === "toggle") {
    const { data, error } = await supabaseClient
      .from(table)
      .select("is_published")
      .eq("id", id)
      .single();

    if (error) {
      message(error.message, true);
      return;
    }

    const { error: updateError } = await supabaseClient
      .from(table)
      .update({ is_published: !data.is_published })
      .eq("id", id);

    if (updateError) {
      message(updateError.message, true);
      return;
    }

    message("Publication status updated.");
    await loadManageRecords();
    return;
  }

  // DELETE
  if (action === "delete") {
    if (!confirm("Are you sure you want to delete this record?")) return;

    const { error } = await supabaseClient
      .from(table)
      .delete()
      .eq("id", id);

    if (error) {
      message("Could not delete. Remove its child records first, if any. " + error.message, true);
      return;
    }

    message("Record deleted successfully.");
    await refreshOptions();
    await loadManageRecords();
    return;
  }

  // EDIT
  if (action === "edit") {
    const { data: record, error } = await supabaseClient
      .from(table)
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      message(error.message, true);
      return;
    }

    const title = record.name || record.title || "";
    const newTitle = prompt("Enter the new name or title:", title);

    if (newTitle === null || !newTitle.trim()) return;

    const updates = {
      [table === "materials" ? "title" : "name"]: newTitle.trim()
    };

    const newOrder = prompt("Enter display order:", record.sort_order ?? 1);
    if (newOrder === null) return;

    updates.sort_order = Math.max(0, Number(newOrder) || 0);

    if (table === "materials") {
      const newType = prompt("Enter resource type:", record.resource_type || "");
      if (newType === null || !newType.trim()) return;

      const newUrl = prompt("Enter destination URL:", record.destination_url || "");

      if (newUrl === null || !/^https?:\/\//i.test(newUrl.trim())) {
        message("Please enter a valid HTTP or HTTPS URL.", true);
        return;
      }

      updates.resource_type = newType.trim();
      updates.destination_url = newUrl.trim();
    }

    const { error: updateError } = await supabaseClient
      .from(table)
      .update(updates)
      .eq("id", id);

    if (updateError) {
      message("Could not update record: " + updateError.message, true);
      return;
    }

    message("Record updated successfully.");
    await refreshOptions();
    await loadManageRecords();
  }
});

// INITIAL CHECK
checkAdmin();
