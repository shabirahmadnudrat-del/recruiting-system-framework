/* Meta Pixel for the careers funnel.
   SETUP: paste your Meta pixel ID between the quotes below and redeploy.
   Until an ID is set, this file is a silent no-op.

   Events fired once configured:
   - PageView            -> every page
   - ViewContent         -> job detail page (content_name = role title)
   - InitiateCheckout    -> apply flow started
   - Lead                -> application submitted successfully
*/
window.PIXEL_ID = ""; // <-- paste Meta pixel ID here, e.g. "123456789012345"

(function () {
  if (!window.PIXEL_ID) {
    window.trackEvent = function () {};
    return;
  }
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0";
    n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", window.PIXEL_ID);
  fbq("track", "PageView");
  window.trackEvent = function (event, params) {
    try { fbq("track", event, params || {}); } catch (e) {}
  };
})();
