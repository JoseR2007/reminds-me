const $add_node_btn = document.getElementById("add_note_btn");
const $notes_container = document.getElementById("notes_container");

async function load_data () {
  const data = await chrome.storage.local.get("notes");
  if (!data.notes) {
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

function generate_note (note) {
  const article = document.createElement("article");
  article.classList.add("note");
}

await load_data();