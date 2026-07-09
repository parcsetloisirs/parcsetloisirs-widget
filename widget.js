/*!
 * Parcs & Loisirs - widget « badge de parc »
 * Affiche la note et le nombre d'avis d'un parc, avec un lien vers sa fiche.
 * À embarquer sur le site d'un parc / partenaire.
 *
 * Usage :
 *   <div data-psl-park="akoatys"></div>
 *   <script src="https://cdn.jsdelivr.net/gh/<user>/parcsetloisirs-widget@v1/widget.js" async></script>
 *
 * Options (attributs sur le <div>) :
 *   data-psl-park   : slug du parc (obligatoire)
 *   data-psl-theme  : "light" (défaut) | "dark"
 *   data-psl-photo  : "true" (défaut, affiche la photo si dispo) | "false"
 *   data-psl-api    : base d'API (défaut https://www.parcsetloisirs.fr) - pour tests
 *
 * SEO : le lien vers la fiche est un vrai <a href> dans le DOM de la page
 * (light DOM) → crawlable. Seul le visuel est isolé en Shadow DOM.
 *
 * MIT © parcsetloisirs.fr
 */
(function () {
  "use strict";
  var DEFAULT_API = "https://www.parcsetloisirs.fr";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function starsRow(rating, accent) {
    var full = Math.round(rating);
    var out = "";
    for (var i = 1; i <= 5; i++) {
      out +=
        '<span style="color:' +
        (i <= full ? accent : "rgba(120,120,120,.35)") +
        '">★</span>';
    }
    return out;
  }

  function cardHtml(d, theme, showPhoto) {
    var dark = theme === "dark";
    var bg = dark ? "#1c2a24" : "#ffffff";
    var fg = dark ? "#f3f4f1" : "#1a2b22";
    var sub = dark ? "rgba(243,244,241,.62)" : "rgba(26,43,34,.6)";
    var border = dark ? "rgba(255,255,255,.12)" : "rgba(20,52,37,.12)";
    var accent = "#FF6B35"; // coral
    var star = "#F5A623";
    var rating = typeof d.rating === "number" ? d.rating : 0;
    var img =
      showPhoto && d.image
        ? '<div class="img" style="background-image:url(' + JSON.stringify(d.image) + ')"></div>'
        : "";

    return (
      "<style>" +
      ":host{all:initial}" +
      "*{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}" +
      ".card{display:flex;flex-direction:column;width:100%;max-width:340px;background:" +
      bg +
      ";color:" +
      fg +
      ";border:1px solid " +
      border +
      ";border-radius:16px;overflow:hidden;box-shadow:0 2px 4px rgba(20,52,37,.06),0 18px 40px -16px rgba(20,52,37,.20);transition:transform .15s ease,box-shadow .15s ease}" +
      ".card:hover{transform:translateY(-2px);box-shadow:0 4px 8px rgba(20,52,37,.08),0 26px 50px -18px rgba(20,52,37,.28)}" +
      ".img{height:120px;background-size:cover;background-position:center;background-color:" +
      (dark ? "#243730" : "#eef1ec") +
      "}" +
      ".body{padding:12px 14px 10px}" +
      ".name{font-size:16px;font-weight:700;line-height:1.2;margin:0}" +
      ".city{font-size:12px;color:" +
      sub +
      ";margin:2px 0 8px}" +
      ".row{display:flex;align-items:center;gap:6px;font-size:13px;margin-bottom:6px}" +
      ".rate{font-weight:700}" +
      ".reviews{color:" +
      sub +
      ";font-size:12px}" +
      ".cta{display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding-top:9px;border-top:1px solid " +
      border +
      "}" +
      ".cta b{color:" +
      accent +
      ";font-size:13px;font-weight:700}" +
      ".brand{font-size:10px;color:" +
      sub +
      "}" +
      "</style>" +
      '<div class="card">' +
      img +
      '<div class="body">' +
      '<p class="name">' +
      esc(d.name) +
      "</p>" +
      (d.city ? '<p class="city">' + esc(d.city) + "</p>" : "") +
      '<div class="row"><span style="letter-spacing:1px">' +
      starsRow(rating, star) +
      '</span><span class="rate">' +
      esc(rating.toFixed(1)) +
      '</span><span class="reviews">(' +
      esc(d.reviews || 0) +
      " avis)</span></div>" +
      '<div class="cta"><b>Voir sur Parcs &amp; Loisirs ›</b><span class="brand">parcsetloisirs.fr</span></div>' +
      "</div></div>"
    );
  }

  function build(el, d, theme, showPhoto) {
    // `el` EST le <a href> statique écrit dans le HTML du partenaire : c'est
    // LUI le backlink crawlable (présent dans le source, vu par tous les
    // moteurs/outils même sans exécuter le JS). On le conserve et on remplace
    // seulement son contenu (texte de repli) par le badge stylé.
    if (d.url) el.setAttribute("href", d.url);
    if (!el.getAttribute("rel")) el.setAttribute("rel", "noopener");
    el.setAttribute("aria-label", "Voir " + d.name + " sur Parcs & Loisirs");
    el.setAttribute(
      "style",
      "all:unset;cursor:pointer;display:inline-block;max-width:340px;width:100%",
    );
    el.textContent = ""; // retire le texte de repli, conserve le href
    var host = document.createElement("div");
    el.appendChild(host);
    host.attachShadow({ mode: "open" }).innerHTML = cardHtml(d, theme, showPhoto);
  }

  function render(el) {
    if (el.__pslDone) return;
    el.__pslDone = true;
    var slug = el.getAttribute("data-psl-park");
    if (!slug) return;
    var theme = el.getAttribute("data-psl-theme") || "light";
    // data-psl-photo : "false" masque la photo. Défaut = afficher (si dispo).
    var showPhoto = el.getAttribute("data-psl-photo") !== "false";
    var api = (el.getAttribute("data-psl-api") || DEFAULT_API).replace(/\/$/, "");
    fetch(api + "/api/widget/park/" + encodeURIComponent(slug))
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        if (d && d.ok) build(el, d, theme, showPhoto);
      })
      .catch(function () {
        /* silencieux : on n'affiche rien si l'API est indisponible */
      });
  }

  function init() {
    // On ne cible que les <a data-psl-park> : le lien est déjà dans le DOM
    // (backlink), le widget ne fait que l'embellir.
    var nodes = document.querySelectorAll("a[data-psl-park]");
    for (var i = 0; i < nodes.length; i++) render(nodes[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
