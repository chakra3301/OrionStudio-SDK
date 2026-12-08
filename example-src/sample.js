const disconnectAppearance = connectOrionAppearance();
window.addEventListener("pagehide", event => {
  if (!event.persisted) disconnectAppearance();
});

const input = document.querySelector("#note");
const notes = document.querySelector("#notes");
const empty = document.querySelector("#empty");
const tally = document.querySelector("#note-count");
const status = document.querySelector("#status");
// Plugin frames do not allow form submission. Keep this action local.
function addNote() {
  const value = input.value.trim();
  if (!value) {
    status.textContent = "Enter a note first.";
    input.focus();
    return;
  }
  const item = document.createElement("li");
  item.textContent = value;
  notes.append(item);
  notes.hidden = false;
  empty.hidden = true;
  const count = notes.childElementCount;
  tally.textContent = `${count} ${count === 1 ? "note" : "notes"}`;
  status.textContent = count === 1 ? "Note added." : `Note added. ${count} total.`;
  input.value = "";
  input.focus();
}
document.querySelector("#add-note").addEventListener("click", addNote);
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    addNote();
  }
});
