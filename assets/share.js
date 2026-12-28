// 공유 버튼: 기기의 공유 창을 열고, 공유 창이 없는 브라우저에서는 링크를 복사한다.
document.querySelectorAll(".share-button").forEach((button) => {
  const status = button.parentElement.querySelector(".share-status");
  const { url, title, copied } = button.dataset;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = copied;
    } catch {
      // 복사도 막힌 브라우저에서는 직접 복사할 수 있게 주소를 보여 준다.
      status.textContent = url;
    }
  }

  button.addEventListener("click", async () => {
    status.textContent = "";
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url });
    } catch (error) {
      // AbortError는 방문자가 공유 창을 닫은 것이다.
      if (error.name !== "AbortError") await copy();
    }
  });
  button.hidden = false;
});
