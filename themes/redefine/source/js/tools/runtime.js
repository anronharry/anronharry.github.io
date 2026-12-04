(function () {
  if (window.__footerRuntimeTimer) return;

  const updateRuntime = () => {
    const startTime = window.theme && window.theme.footerStart;
    if (!startTime) return;

    const diff = Date.now() - new Date(startTime).getTime();
    if (isNaN(diff) || diff < 0) return;

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    const dEl = document.getElementById("runtime_days");
    const hEl = document.getElementById("runtime_hours");
    const mEl = document.getElementById("runtime_minutes");
    const sEl = document.getElementById("runtime_seconds");

    if (dEl) dEl.textContent = days;
    if (hEl) hEl.textContent = hours;
    if (mEl) mEl.textContent = minutes;
    if (sEl) sEl.textContent = seconds;
  };

  window.addEventListener("DOMContentLoaded", updateRuntime);
  document.addEventListener("swup:contentReplaced", updateRuntime);
  updateRuntime();
  window.__footerRuntimeTimer = window.setInterval(updateRuntime, 1000);
})();
