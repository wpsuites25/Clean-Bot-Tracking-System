(function() {
  'use strict';

  var script = document.currentScript || document.querySelector('script[data-site-id]');
  var siteId = script ? script.getAttribute('data-site-id') : null;

  if (!siteId) {
    console.error('Bot Tracker: data-site-id attribute is required');
    return;
  }

  var endpoint = script.getAttribute('data-endpoint') || 'https://ctoeoepxbjplfnxyejbs.supabase.co/functions/v1/track';

  var sessionId = getOrCreateSessionId();
  var visitorId = getOrCreateVisitorId();
  var currentPageUrl = window.location.href;
  var currentPageTitle = document.title;
  var pageStartTime = Date.now();
  var maxScrollDepth = 0;
  var sessionTimeout = 30 * 60 * 1000;
  var heartbeatInterval = 30000;
  var heartbeatTimer;

  function getOrCreateSessionId() {
    var stored = sessionStorage.getItem('_tracker_session_id');
    var timestamp = sessionStorage.getItem('_tracker_session_timestamp');
    var now = Date.now();

    if (stored && timestamp && (now - parseInt(timestamp)) < sessionTimeout) {
      sessionStorage.setItem('_tracker_session_timestamp', now.toString());
      return stored;
    }

    var newId = generateUUID();
    sessionStorage.setItem('_tracker_session_id', newId);
    sessionStorage.setItem('_tracker_session_timestamp', now.toString());
    sessionStorage.setItem('_tracker_session_start', now.toString());
    return newId;
  }

  function getOrCreateVisitorId() {
    var stored = localStorage.getItem('_tracker_visitor_id');
    if (stored) return stored;

    var newId = generateUUID();
    localStorage.setItem('_tracker_visitor_id', newId);
    return newId;
  }

  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0;
      var v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  function getUTMParams() {
    var params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source') || undefined,
      utm_medium: params.get('utm_medium') || undefined,
      utm_campaign: params.get('utm_campaign') || undefined,
      utm_term: params.get('utm_term') || undefined,
      utm_content: params.get('utm_content') || undefined
    };
  }

  function sendEvent(data) {
    var payload = Object.assign({
      site_id: siteId,
      session_id: sessionId,
      visitor_id: visitorId,
      user_agent: navigator.userAgent,
      page_url: currentPageUrl,
      page_title: currentPageTitle,
      referrer: document.referrer || undefined
    }, getUTMParams(), data);

    if (navigator.sendBeacon) {
      var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function() {});
    }
  }

  function trackPageView() {
    sendEvent({
      type: 'pageview',
      scroll_depth: maxScrollDepth
    });
  }

  function trackEvent(eventData) {
    sendEvent(Object.assign({ type: 'event' }, eventData));
  }

  function trackScrollDepth() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = Math.max(
      document.body.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.documentElement.scrollHeight,
      document.documentElement.offsetHeight
    );
    var winHeight = window.innerHeight;
    var scrollPercent = Math.round((scrollTop / (docHeight - winHeight)) * 100);

    if (scrollPercent > maxScrollDepth) {
      maxScrollDepth = Math.min(scrollPercent, 100);
    }
  }

  function trackClick(e) {
    var target = e.target;
    var elementData = {
      event_type: 'click',
      element_tag: target.tagName.toLowerCase(),
      element_id: target.id || undefined,
      element_class: target.className || undefined,
      element_text: (target.textContent || target.innerText || '').substring(0, 200)
    };

    if (target.tagName === 'A') {
      elementData.event_name = 'link_click';
      elementData.metadata = { href: target.href };
    } else if (target.tagName === 'BUTTON') {
      elementData.event_name = 'button_click';
    }

    trackEvent(elementData);
  }

  function trackFormSubmit(e) {
    var form = e.target;
    trackEvent({
      event_type: 'form_submit',
      event_name: 'form_submission',
      element_tag: 'form',
      element_id: form.id || undefined,
      element_class: form.className || undefined,
      metadata: {
        action: form.action,
        method: form.method
      }
    });
  }

  function trackFormField(e) {
    var field = e.target;
    if (field.tagName === 'INPUT' || field.tagName === 'TEXTAREA' || field.tagName === 'SELECT') {
      trackEvent({
        event_type: 'form_interaction',
        event_name: 'field_focus',
        element_tag: field.tagName.toLowerCase(),
        element_id: field.id || undefined,
        element_class: field.className || undefined,
        metadata: {
          type: field.type,
          name: field.name
        }
      });
    }
  }

  function updateTimeOnPage() {
    var timeOnPage = Math.floor((Date.now() - pageStartTime) / 1000);
    sendEvent({
      type: 'pageview',
      time_on_page: timeOnPage,
      scroll_depth: maxScrollDepth
    });
  }

  function endSession() {
    clearInterval(heartbeatTimer);
    updateTimeOnPage();
    sendEvent({ type: 'session_end' });
  }

  function startHeartbeat() {
    heartbeatTimer = setInterval(function() {
      sessionStorage.setItem('_tracker_session_timestamp', Date.now().toString());
    }, heartbeatInterval);
  }

  function init() {
    trackPageView();
    startHeartbeat();

    var scrollTimeout;
    window.addEventListener('scroll', function() {
      trackScrollDepth();
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(function() {
        updateTimeOnPage();
      }, 2000);
    }, { passive: true });

    document.addEventListener('click', function(e) {
      if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') {
        trackClick(e);
      }
    }, true);

    document.addEventListener('submit', trackFormSubmit, true);

    var focusTimeout;
    var trackedFields = new WeakSet();
    document.addEventListener('focus', function(e) {
      if (!trackedFields.has(e.target)) {
        clearTimeout(focusTimeout);
        focusTimeout = setTimeout(function() {
          trackFormField(e);
          trackedFields.add(e.target);
        }, 1000);
      }
    }, true);

    window.addEventListener('beforeunload', endSession);
    window.addEventListener('pagehide', endSession);

    if ('visibilitychange' in document) {
      document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'hidden') {
          updateTimeOnPage();
        }
      });
    }
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(init, 0);
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }

  window._tracker = {
    track: function(eventName, eventData) {
      trackEvent(Object.assign({
        event_type: 'custom',
        event_name: eventName
      }, eventData));
    },
    identify: function(userId, traits) {
      visitorId = userId;
      localStorage.setItem('_tracker_visitor_id', userId);
      trackEvent({
        event_type: 'identify',
        event_name: 'user_identified',
        metadata: traits
      });
    },
    conversion: function(conversionType, value) {
      trackEvent({
        event_type: 'conversion',
        event_name: conversionType,
        event_value: value
      });
    }
  };
})();
