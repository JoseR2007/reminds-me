// Buttons:
const $add_node_btn = document.getElementById("add_note_btn");
const $an_cancel_btn = document.getElementById("an_cancel_btn");
const $an_confirm_btn = document.getElementById("an_confirm_btn");
const $go_btns = document.getElementsByClassName("note-go");

// Inputs:
const $content_note = document.getElementById("content_note");
const $search_input = document.getElementById("search-input");
const $notify_confirm = document.getElementById("an-notify");

// Containers:
const $notes_container = document.getElementsByClassName("notes_container").item(0);

// Sections:
const $add_note_sect = document.getElementById("add_note_sect");
const $main_page = document.getElementsByClassName("main_page").item(0);

// Images
const $an_icon_tab = document.getElementById("an-icon-tab");

// Texts
const $an_tab_url = document.getElementById("an-tab-url");
const $input_alert = document.getElementById("input-alert");

let is_editing = false;
let note_editing_id;

function reset_inputs () {
  $content_note.value = "";
  $notes_container.innerHTML = " ";
  $notify_confirm.checked = false;
}

function get_defference_date (date1) {
  const date_tmp1 = new Date(date1.year, date1.month - 1, date1.day, date1.hour);
  const now = new Date();

  let defference = (now - date_tmp1) / 60000;
  let result = "";
  if (defference < 1440) { // Days
    defference = Math.floor(defference / 60);
    if (defference < 1)
      result = "Recently";
    else
      result = `${defference} H ago`;
  } else if (defference < 10080) { // Weeks
    defference = Math.floor(defference / 1440);
    result = `${defference} Days ago`;
  } else {
    defference /= 1440;

    if (defference < 30) {
      defference = Math.floor(defference / 7);
      result = `${defference} Weeks ago`;
    } else if (defference < 365) {
      defference = Math.floor(defference / 30);
      result = `${defference} Months ago`;
    }
  }

  return result;
}

async function get_current_domain () {
  const [current_tab] = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }));

  if (current_tab?.url) {
    const { hostname } = new URL(current_tab.url);
    return hostname;
  }

  return "";
}

async function load_data () {
  const data = await chrome.storage.local.get("notes");
  if (!data.notes) { // if not exits notes in local storage
    const text = document.createElement("p");
    text.textContent = "Note not yet";
    $notes_container.append(text);
    return;
  }

  for (const element of data.notes)
    $notes_container.append(await generate_note(element));
  return;
}

async function save_data (note, id) {
  const data = await chrome.storage.local.get("notes");
  if (!data.notes) {
    await chrome.storage.local.set({ notes: [note] })
    await chrome.storage.local.set({ latest_id: id });
    return;
  }

  await chrome.storage.local.set({ latest_id: id });
  data.notes.push(note);
  await chrome.storage.local.set({ notes: data.notes });
}

// generates html elements to display notes in $main_page
async function generate_note (note) {
  const article = document.createElement("article");
  article.dataset.search = `${note.content}`.toLowerCase();
  article.setAttribute("data-id", note.id);
  article.classList.add("note");

  const top = document.createElement("div");
  top.classList.add("note-top");

  const icon_page = document.createElement("img");
  icon_page.setAttribute("src", note.iconUrl);
  icon_page.setAttribute("alt", `${note.linked_tab} icon`);
  icon_page.classList.add("note-icon");

  const ancor_page = document.createElement("span");
  ancor_page.classList.add("note-tab");
  ancor_page.textContent = note.linked_tab;
  const div = document.createElement("div");
  div.append(icon_page);
  div.append(ancor_page);

  top.append(div);
  if ((await get_current_domain()) === note.linked_tab) {
    const badge = document.createElement("span")
    badge.classList.add("note-badge");
    badge.textContent = "Esta pestaña";
    top.append(badge);
  }

  const note_main = document.createElement("div");
  note_main.classList.add("note-main");
  const note_content = document.createElement("p");
  note_content.classList.add("note-content");

  note_content.textContent = note.content;

  const note_about = document.createElement("div");
  note_about.classList.add("note-about");
  const about_span = document.createElement("span");
  about_span.textContent = get_defference_date(note.date);

  const container_opt = document.createElement("div");
  container_opt.classList.add("container-options");

  const button_edit = document.createElement("span");
  const button_delete = document.createElement("span");
  button_delete.classList.add("ancor-btn");
  button_edit.classList.add("ancor-btn");
  button_edit.textContent = "Edit"
  button_delete.textContent = "Delete";

  button_delete.addEventListener("click", async () => {
    const { notes } = await chrome.storage.local.get("notes");
    await chrome.storage.local.set({ notes: notes.filter((elemnt) => elemnt.id != note.id) });
    $notes_container.innerHTML = " "
    load_data();
  });

  button_edit.addEventListener("click", () => {
    $main_page.classList.add("hidden");
    $add_note_sect.classList.remove("hidden");
    $content_note.value = note.content;
    $an_icon_tab.setAttribute("src", note.iconUrl);
    $an_tab_url.textContent = note.linked_tab;
    $notify_confirm.checked = note.notify

    note_editing_id = note.id;
    is_editing = true;
  });

  const note_opt = document.createElement("div");
  note_opt.classList.add("note-options");
  note_opt.append(button_edit);
  note_opt.append(button_delete);

  const button = document.createElement("button");
  button.classList.add("primary_btn");
  button.classList.add("note-go");
  button.textContent = "Go";

  button.addEventListener("click", async () => {
    await chrome.tabs.create({ url: `https://${note.linked_tab}` });
  });

  container_opt.append(about_span);
  container_opt.append(note_opt);

  note_about.append(container_opt);
  note_about.append(button);

  note_main.append(note_content);
  note_main.append(note_about);

  article.append(top);
  article.append(note_main);
  return article;
}

$add_node_btn.addEventListener("click", async (event) => {
  event.preventDefault();
  $main_page.classList.add("hidden");
  $add_note_sect.classList.remove("hidden");

  const [current_tab] = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }));
  const domain = await get_current_domain();
  if (!domain) {
    $an_tab_url.textContent = "This website cannot be linked to"
    $an_icon_tab.setAttribute("src", "../images/cross.png");
    $notify_confirm.disabled = true;
    return;
  }

  $an_icon_tab.setAttribute("src", current_tab.favIconUrl);
  $an_icon_tab.setAttribute("alt", `${domain} Icon`);
  $notify_confirm.disabled = false;
  $an_tab_url.textContent = domain;
});

$an_cancel_btn.addEventListener("click", (event) => {
  event.preventDefault();
  $add_note_sect.classList.add("hidden");
  $main_page.classList.remove("hidden");
  reset_inputs();

  if (is_editing && note_editing_id != undefined) {
    is_editing = false;
    note_editing_id = undefined;
  }
  load_data()
});

$an_confirm_btn.addEventListener("click", async (event) => {
  event.preventDefault();
  const now = new Date();

  const content = $content_note.value;

  const [current_tab] = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }));
  if (!(content.trim()) || !(await get_current_domain())) {
    $input_alert.hidden = false;
    return;
  } else {
    $input_alert.hidden = true;
  }

  const current_time = {
    "year": now.getYear() + 1900,
    "month": now.getMonth() + 1,
    "day": now.getDate(),
    "hour": now.getHours()
  }

  if (is_editing && note_editing_id != undefined) {
    const { notes } = await chrome.storage.local.get("notes");
    const note_found = notes.find((element) => element.id === note_editing_id);
    if (note_found) {
      note_found.content = content.trim();
    }
    await chrome.storage.local.set({ notes: notes });

    is_editing = false;
    note_editing_id = undefined;
    $add_note_sect.classList.add("hidden");
    $main_page.classList.remove("hidden");
    reset_inputs();
    load_data();
    return;
  }

  let { latest_id } = await chrome.storage.local.get("latest_id");
  if (!latest_id)
    latest_id = 0;

  const note = { "id": latest_id, "content": content.trim(), "linked_tab": await get_current_domain(), "iconUrl": current_tab.favIconUrl, "date": current_time, "notify": $notify_confirm.checked };
  save_data(note, latest_id + 1);
  $notes_container.append(await generate_note(note));

  $add_note_sect.classList.add("hidden");
  $main_page.classList.remove("hidden");
  reset_inputs();
});

$search_input.addEventListener("change", () => {
  const content = $search_input.value.trim().toLowerCase();
  for (const element of $notes_container.children) {
    element.classList.toggle("hidden", content !== "" && !element.dataset.search.includes(content));
  }
  return;
});

await load_data();