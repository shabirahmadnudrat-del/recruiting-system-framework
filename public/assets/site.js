/* ============================================================
   SITE SETTINGS — the only place your company name appears on the
   public pages. Change these three lines and redeploy.
   (The server side reads COMPANY_NAME / COMPANY_ABOUT from the
   environment for the AI prompts: see .env.example.)
   ============================================================ */
window.SITE = {
  name: "Your Company",
  url: "yourcompany.com",
  about: "SAMPLE COPY. Two or three sentences about your company: what you do, who for, and how you work. Small team, direct access to the founders, judged on output."
};

// Fills <… data-site="name|url|about"> and swaps "Your Company" in the page title.
(function () {
  var fill = function () {
    document.querySelectorAll("[data-site]").forEach(function (el) {
      var v = window.SITE[el.getAttribute("data-site")];
      if (v) el.textContent = v;
    });
    document.title = document.title.replace("Your Company", window.SITE.name);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill);
  else fill();
})();
