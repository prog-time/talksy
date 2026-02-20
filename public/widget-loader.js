(function () {
  var script = document.currentScript;
  var siteId = script.getAttribute('data-site');
  var apiUrl = script.src.replace('/widget-loader.js', '');

  // Normalize pathname: remove trailing slash except for root "/"
  var pathname = window.location.pathname;
  var pageId = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;

  // Create container
  var container = document.createElement('div');
  container.id = 'comments-widget';
  script.parentNode.insertBefore(container, script.nextSibling);

  // Set globals for widget
  window.__COMMENTS_API_URL__ = apiUrl;
  window.__COMMENTS_SITE_ID__ = siteId;
  window.__COMMENTS_PAGE_ID__ = pageId;

  // Load widget bundle
  var widgetScript = document.createElement('script');
  widgetScript.src = apiUrl + '/widget/widget.iife.js';
  document.head.appendChild(widgetScript);
})();
