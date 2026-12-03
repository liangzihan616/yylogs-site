(() => {
  const link = document.getElementById("release-download");
  fetch("downloads.json", { cache: "no-cache", redirect: "error" })
    .then((response) => response.ok ? response.json() : null)
    .then((config) => {
      if (typeof config?.download_page !== "string") return;
      const url = new URL(config.download_page);
      if (url.protocol === "https:" && !url.username && !url.password && !url.port) {
        link.href = url.href;
      }
    })
    .catch(() => {}); // The HTML download link stays usable when the config is unavailable.
})();
