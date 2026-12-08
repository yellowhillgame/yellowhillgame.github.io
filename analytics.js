(() => {
  const measurementId = "G-RP3KXGVJLG";
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return;

  const settings = document.querySelector("#analytics-consent");
  const summary = settings.querySelector("summary");
  const buttons = settings.querySelectorAll("[data-analytics-choice]");
  const preferenceKey = "cosmic-rover-analytics";
  const disableKey = `ga-disable-${measurementId}`;
  let analyticsStarted = false;

  function readChoice() {
    try {
      return window.localStorage.getItem(preferenceKey);
    } catch {
      return null;
    }
  }

  function startAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }

    gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    // GA4 sends the initial page view and measures outbound clicks through enhanced measurement.
    gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_path: "/"
    });

    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(tag);
  }

  function applyChoice(choice) {
    window[disableKey] = choice !== "allow";
    if (choice === "allow") {
      startAnalytics();
    } else if (choice === "decline") {
      const expiredCookie = "=; Max-Age=0; Path=/";
      try {
        document.cookie = `_ga${expiredCookie}`;
        document.cookie = `_ga_${measurementId.slice(2)}${expiredCookie}`;
      } catch {
        // Cookie access may already be blocked by the browser.
      }
    }

    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.analyticsChoice === choice));
    }
  }

  const initialChoice = readChoice();
  applyChoice(initialChoice);
  settings.open = initialChoice !== "allow" && initialChoice !== "decline";
  settings.hidden = false;

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const choice = button.dataset.analyticsChoice;
      try {
        window.localStorage.setItem(preferenceKey, choice);
      } catch {
        // The preference still applies to this page when storage is blocked.
      }
      applyChoice(choice);
      settings.open = false;
      summary.focus();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === preferenceKey || event.key === null) applyChoice(readChoice());
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyChoice(readChoice());
  });
})();
