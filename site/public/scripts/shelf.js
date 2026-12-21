// Horizontal collections support trackpads, swipes and explicit paging.
const observer = new ResizeObserver((entries) => {
  for (const { target } of entries) target.updatePaging();
});

function setupPaging() {
  document.querySelectorAll(".shelf-books").forEach((row) => {
    if (row.updatePaging) return;
    const controls = document.createElement("div");
    controls.className = "paging";
    const buttons = [-1, 1].map((direction) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "icon-button";
      button.textContent = direction < 0 ? "←" : "→";
      button.setAttribute("aria-label", direction < 0 ? "Previous books" : "Next books");
      button.onclick = () => row.scrollBy({ left: direction * row.clientWidth * 0.9 });
      controls.append(button);
      return button;
    });
    const header = row.parentElement.querySelector(".shelf-meta, .tbr-heading");
    if (header) header.append(controls);
    else row.before(controls);
    row.updatePaging = () => {
      const end = row.scrollWidth - row.clientWidth;
      controls.hidden = end <= 1;
      buttons[0].disabled = row.scrollLeft <= 1;
      buttons[1].disabled = row.scrollLeft >= end - 1;
    };
    row.addEventListener("scroll", row.updatePaging, { passive: true });
    observer.observe(row);
    row.updatePaging();
  });
}
setupPaging();
window.addEventListener("course-rows-updated", setupPaging);
window.addEventListener("book-rows-updated", setupPaging);
