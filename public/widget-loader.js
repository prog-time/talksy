(function () {
  var script = document.currentScript;
  var siteId = script.getAttribute('data-site');
  var apiUrl = script.src.replace('/widget-loader.js', '');

  // Create container
  var container = document.createElement('div');
  container.id = 'comments-widget';
  script.parentNode.insertBefore(container, script.nextSibling);

  // Set globals for widget
  window.__COMMENTS_API_URL__ = apiUrl;
  window.__COMMENTS_SITE_ID__ = siteId;

  // Load widget bundle
  var widgetScript = document.createElement('script');
  widgetScript.src = apiUrl + '/widget/widget.iife.js';
  document.head.appendChild(widgetScript);
})();
