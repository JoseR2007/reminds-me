// Buttons:
const $add_node_btn = document.getElementById("add_note_btn");
const $an_cancel_btn = document.getElementById("an_cancel_btn");
const $an_confirm_btn = document.getElementById("an_confirm_btn");

// Inputs:
const $content_note = document.getElementById("content_note");

// Containers:
const $notes_container = document.getElementsByClassName("notes_container").item(0);

// Sections:
const $add_note_sect = document.getElementById("add_note_sect");
const $main_page = document.getElementsByClassName("main_page").item(0);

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

  for (const element of data.notes) {
    $notes_container.append(await generate_note(element));
  }

  return;
}

async function save_data (note) {
  const data = await chrome.storage.local.get("notes");
  if (!data.notes) {
    await chrome.storage.local.set({ notes: [note] })
    return;
  }

  data.notes.push(note);
  await chrome.storage.local.set({ notes: data.notes });
}

// generates html elements to display notes in $main_page
async function generate_note (note) {
  console.log(note);
  const [current_tab] = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }));
  const article = document.createElement("article");
  article.classList.add("note");

  const top = document.createElement("div");
  top.classList.add("note-top");

  if (current_tab.url === note.linked_tab) {
    const badge = document.createElement("span")
    badge.classList.add("note-badge");
    badge.textContent = "Esta pestaña";
    top.append(badge);
  }
  const icon_page = document.createElement("img");
  icon_page.setAttribute("src", note.iconUrl);
  icon_page.setAttribute("alt", `${note.linked_tab} icon`);

  const ancor_page = document.createElement("a");
  ancor_page.setAttribute("href", note.linked_tab);
  ancor_page.classList.add("note-tab");
  ancor_page.textContent = note.linked_tab;
  top.append(icon_page);
  top.append(ancor_page);

  const note_main = document.createElement("div");
  note_main.classList.add("note-main");
  const note_content = document.createElement("p");
  note_content.classList.add("note-content");
  note_content.textContent = note.content;

  const note_about = document.createElement("div");
  note_about.classList.add("note-about");
  const about_span = document.createElement("span");
  const button = document.createElement("button");
  button.classList.add("primary_bt");

  note_about.append(about_span);
  note_about.append(button);

  note_main.append(note_content);
  note_main.append(note_about);

  article.append(top);
  article.append(note_main);
  return article;
}

$add_node_btn.addEventListener("click", (event) => {
  event.preventDefault();
  $main_page.classList.add("hidden");
  $add_note_sect.classList.remove("hidden");
});

$an_cancel_btn.addEventListener("click", (event) => {
  event.preventDefault();
  $add_note_sect.classList.add("hidden");
  $main_page.classList.remove("hidden");
});

$an_confirm_btn.addEventListener("click", async (event) => {
  event.preventDefault();
  const content = $content_note.value;
  if (!content)
    return;

  const [current_tab] = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }));

  const note = { "content": content, "linked_tab": await get_current_domain(), "iconUrl": current_tab.favIconUrl }
  save_data(note);
  $notes_container.append(await generate_note(note));
});

await load_data();