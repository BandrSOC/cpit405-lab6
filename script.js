const voteCookie = "cpit405_lab6_vote";
const commentCookie = "cpit405_lab6_comment";
const cookiePath = location.pathname.slice(0, location.pathname.lastIndexOf("/") + 1);
const voteButtons = document.querySelectorAll("[data-vote]");
const commentInput = document.querySelector("#comment");
const commentList = document.querySelector("#comments");
const submitButton = document.querySelector("#submit");
const status = document.querySelector("#status");

function readCookie(name) {
  const prefix = name + "=";
  const entry = document.cookie.split("; ").find(item => item.startsWith(prefix));
  if (!entry) return "";
  try {
    return decodeURIComponent(entry.slice(prefix.length));
  } catch {
    return "";
  }
}

function writeCookie(name, value, maxAge) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = name + "=" + encodeURIComponent(value) +
    "; Path=" + cookiePath + "; Max-Age=" + maxAge + "; SameSite=Lax" + secure;
}

// Rebuild the view from cookies so reloading the page never counts a vote twice.
function render() {
  const vote = readCookie(voteCookie);
  const voted = vote === "like" || vote === "dislike";
  document.querySelector("#likes").textContent = Number(vote === "like");
  document.querySelector("#dislikes").textContent = Number(vote === "dislike");
  for (const button of voteButtons) {
    button.disabled = voted;
    button.setAttribute("aria-pressed", String(button.dataset.vote === vote));
  }

  const comment = readCookie(commentCookie);
  const comments = comment ? [comment] : [];
  commentList.replaceChildren();
  for (const text of comments) {
    const item = document.createElement("li");
    item.textContent = text;
    item.dir = "auto";
    commentList.append(item);
  }
  commentInput.disabled = comments.length > 0;
  submitButton.disabled = commentInput.disabled;
  if (commentInput.disabled) commentInput.value = "";
}

const thirtyDays = 30 * 24 * 60 * 60;
for (const button of voteButtons) {
  button.addEventListener("click", () => {
    if (!["like", "dislike"].includes(readCookie(voteCookie))) {
      writeCookie(voteCookie, button.dataset.vote, thirtyDays);
    }
    render();
    status.textContent = button.disabled ? "Your vote is saved." : "Enable cookies to save your vote.";
  });
}

document.querySelector("#comment-form").addEventListener("submit", event => {
  event.preventDefault();
  const text = commentInput.value.trim();
  if (!text) {
    status.textContent = "Write a comment before submitting.";
    commentInput.focus();
    return;
  }
  if (!readCookie(commentCookie)) writeCookie(commentCookie, text, thirtyDays);
  render();
  status.textContent = submitButton.disabled ? "Your comment is saved." : "Enable cookies to save your comment.";
});

document.querySelector("#clear").addEventListener("click", () => {
  writeCookie(voteCookie, "", 0);
  writeCookie(commentCookie, "", 0);
  commentInput.value = "";
  render();
  status.textContent = "Vote and comment cleared. You can start again.";
});

window.addEventListener("pageshow", render);
window.addEventListener("focus", render);
render();
