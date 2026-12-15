// Buttons:
const $add_node_btn = document.getElementById("add_note_btn");
const $an_cancel_btn = document.getElementById("an_cancel_btn");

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

  for (const element in data.notes) {
    $notes_container.append(generate_note(element));
  }
  return;
}

// generates html elements to display notes in $main_page
function generate_note (note) {
  const article = document.createElement("article");
  article.classList.add("note");
  // do more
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


await load_data();