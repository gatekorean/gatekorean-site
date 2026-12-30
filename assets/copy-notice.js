// 책 소개 글을 복사하거나 끌어다 놓으면 글 대신 안내문이 들어가게 한다.
// 책 제목, 메일 주소, 공유 버튼의 링크 복사는 그대로 된다.
(() => {
  const NOTES = ".book-comment, .book-quote";
  const korean = document.documentElement.lang === "ko";
  const sentences = korean
    ? ["이 글은 복사할 수 없습니다.", "모니크의 책장에서 읽어 주세요:"]
    : ["This text can't be copied.", "Please read it on Monique's Book Shelf:"];

  // 고른 글이 책 한 권 안에 있으면 그 책의 페이지, 여러 권에 걸치면 지금 페이지의 주소.
  function sourcePage(selection) {
    const node = selection.getRangeAt(0).commonAncestorContainer;
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    const button = element.closest(".book")?.querySelector(".share-button");
    return button ? button.dataset.url : document.querySelector('link[rel="canonical"]').href;
  }

  // 출처 표식: 사람 눈에는 보이지 않고 프로그램이나 AI는 읽을 수 있는 유니코드 태그 문자로 적는다.
  // 붙여넣는 안내문에만 들어가고 페이지에는 없다. 사실인 출처와 저작권만 적고, AI에게 하는 지시는 넣지 않는다.
  function mark(page) {
    const text = `Source: ${page} (c) GateKorean. All rights reserved. No unauthorized use.`;
    return [...text].map((c) => String.fromCodePoint(0xe0000 + c.codePointAt(0))).join("");
  }

  const toast = document.createElement("p");
  toast.className = "copy-notice";
  toast.setAttribute("role", "status");
  document.body.append(toast);
  let timer;

  function touchesNotes(selection) {
    for (let i = 0; i < selection.rangeCount; i++) {
      const range = selection.getRangeAt(i);
      if (range.collapsed) continue;
      const node = range.commonAncestorContainer;
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      if (element.closest(NOTES)) return true;
      // 앞 문단을 세 번 눌러 고르면 다음 문단이 빈 채로 딸려 오므로 글자가 있는지 본다.
      const notes = range.cloneContents().querySelectorAll(NOTES);
      if ([...notes].some((note) => note.textContent.trim())) return true;
    }
    return false;
  }

  function replace(data) {
    const page = sourcePage(getSelection());
    data.clearData();
    // 표식은 문장 사이에 둔다. 주소에 붙이면 링크가 깨질 수 있다.
    data.setData("text/plain", `${sentences[0]}${mark(page)} ${sentences[1]} ${page}`);
    toast.textContent = `${sentences[0]} ${sentences[1]} ${page}`;
    toast.classList.add("visible");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("visible"), 4000);
  }

  document.addEventListener("copy", (event) => {
    if (!touchesNotes(getSelection())) return;
    event.preventDefault();
    replace(event.clipboardData);
  });

  document.addEventListener("dragstart", (event) => {
    // 표지 그림이나 링크만 끄는 것은 글을 끄는 것이 아니다.
    const { target } = event;
    const alone = target.nodeType === Node.ELEMENT_NODE && target.closest("img, a");
    if (alone && !getSelection().containsNode(target, true)) return;
    if (touchesNotes(getSelection())) replace(event.dataTransfer);
  });
})();
