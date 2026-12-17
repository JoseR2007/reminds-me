// Buttons:
const $add_node_btn = document.getElementById("add_note_btn");
const $an_cancel_btn = document.getElementById("an_cancel_btn");
const $an_confirm_btn = document.getElementById("an_confirm_btn");

// Inputs:
const $content_note = document.getElementById("content_note");
const $linked_page = document.getElementById("linked_page");

// Containers:
const $notes_container = document.getElementsByClassName("notes_container").item(0);

// Sections:
const $add_note_sect = document.getElementById("add_note_sect");
const $main_page = document.getElementsByClassName("main_page").item(0);

async function load_data () {
  const data = await chrome.storage.local.get("notes");
  if (!data.notes) { // if not exits notes in local storage
    const text = document.createElement("p");
    text.textContent = "Note not yet";
    $notes_container.append(text);
    return;
  }

  data.notes.forEach(element => {
    $notes_container.append(generate_note(element));
  });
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
function generate_note (note) {
  const article = document.createElement("article");
  article.classList.add("note");

  const div = document.createElement("div");
  const button = document.createElement("button");
  button.classList.add("primary_btn");
  button.textContent = "Vamos"

  const p = document.createElement("p");
  p.textContent = note.content;

  div.classList.add("note-top");
  div.append(p);
  div.append(button);
  article.append(div);

  const div2 = document.createElement("div");
  div2.classList.add("note-buttom");

  if (note.is_linked) {
    const p2 = document.createElement("p");
    p2.textContent = note.linked_tab;
    div2.append(p2);
  }
  article.append(div2);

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

  let current_tab;
  if ($linked_page.checked) {
    current_tab = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }));
  }
  const note = { "content": content, "is_linked": $linked_page.checked, "linked_tab": (current_tab) ? current_tab[0].url : "" }
  save_data(note);
  $notes_container.append(generate_note(note));
});

await load_data();