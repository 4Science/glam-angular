import './annona_global.scss';

let annonaActiveThumbIndex = 0;
let totalCanvases = 0;
let autorunObserver = null;
let isAutorunActive = false;
let canvasChangeObserver = null;
let manifestData = null; // Store manifest globally for related links

function setManifestAndReloadViewer(manifestUrl) {
  const storyboardTag = 'iiif-storyboard';
  const storyboard = document.createElement(storyboardTag);
  const annonaContainer = document.querySelector('#annona');
  const existingStoryboard = annonaContainer.querySelector(storyboardTag);

  const params = new URLSearchParams(window.location.search);
  const isFullScreen = params.get('fullScreen') === 'true';

  // Add fullscreen-mode class to wrapper if in fullscreen
  const wrapper = document.querySelector('#annonaWrapper');
  if (wrapper && isFullScreen) {
    wrapper.classList.add('fullscreen-mode');
  }

  const fullScreenAttributes = isFullScreen ? "fullpage: 'true'; hide_fullscreenbutton: 'true'; " : "";
  const stylingAttributes = `startposition: 1; fit: 'fill'; autorun_interval: '5'; ${fullScreenAttributes}annoview: 'sidebyside'; toggleoverlay: true; startenddisplay: 'tags'`;

  storyboard.setAttribute('url', manifestUrl);
  storyboard.setAttribute('styling', stylingAttributes);
  if (annonaContainer.contains(existingStoryboard)) {
    annonaContainer.removeChild(existingStoryboard);
  }
  annonaContainer.appendChild(storyboard);
}

function goToCanvasIndex(index) {
  const viewer = document.querySelector('#storyboard_viewer');
  if (!viewer) {
    return
  };

  const diff = index - annonaActiveThumbIndex;
  const button = diff > 0 ? '#nextPageButton' : '#previousPageButton';
  const clicks = Math.abs(diff);

  const btn = document.querySelector(button);
  for (let i = 0; i < clicks; i++) {
    btn?.click();
  }

  setActiveThumb(index);
  waitForAutoRunButtonAndReattachObserver();
  setTimeout(() => {
    injectRelatedLinks();
    translateButtonTooltips();
  }, 300);
}

function waitForAutoRunButtonAndReattachObserver() {
  setTimeout(() => {
    const autorunButton = document.querySelector('#autorunButton');
    if (!autorunButton) {
      console.warn('Autorun button not found when trying to restart');
      return;
    }

    const isCurrentlyActive = autorunButton.querySelector('.fa-stop-circle') !== null;
    if (!isCurrentlyActive) {
      setupAutorunWatcher(autorunButton);
      if (isAutorunActive) {
        autorunButton.click();
      }
    } else {
      waitForElement('#tags', '#storyboard_viewer', observeTagsElement);
    }
  }, 1000);
}


function buildThumbnailSidebarFromManifest(manifest) {
  const sidebar = document.querySelector('#thumbSidebar');
  sidebar.innerHTML = '';

  const canvases = manifest.sequences?.[0]?.canvases;
  if (!canvases?.length) return;

  totalCanvases = canvases.length;
  canvases.forEach((canvas, index) => {
    const img = canvas.thumbnail?.['@id'] || '/assets/images/replacement_image.svg';
    if (!canvas.thumbnail?.['@id']) return;

    const label = canvas.label || `Page ${index + 1}`;
    const div = document.createElement('div');
    div.className = 'thumb';
    div.dataset.index = index;
    div.innerHTML = `<img src='${img}' title='${label}' alt='${label}' />`;

    div.addEventListener('click', () => {
      goToCanvasIndex(index, manifest);
      setActiveThumb(index);
      waitForAutoRunButtonAndReattachObserver();
      setTimeout(() => translateButtonTooltips(), 300);
    });

    sidebar.appendChild(div);
  });
  addSidebarToggleButton();
}

function addSidebarToggleButton() {
  const wrapper = document.querySelector('#annonaWrapper');
  if (!wrapper) return;

  const button = document.createElement('button');
  button.id = 'toggleSidebarButton';
  button.type = 'button';
  button.setAttribute('aria-label', 'Toggle thumbnails');
  button.className = 'btn';
  button.innerHTML = `<i class="fas fa-caret-right"></i>`;

  button.addEventListener('click', () => {
    const hidden = wrapper.classList.toggle('sidebar-hidden');
    button.innerHTML = `<i class="fas fa-caret-${hidden ? 'left' : 'right'}"></i>`;
  });

  wrapper.appendChild(button);
}




function setActiveThumb(index) {
  const thumbs = document.querySelectorAll('.thumb');
  if (!thumbs.length) {
    return
  };

  annonaActiveThumbIndex = index;
  thumbs.forEach((el, i) => {
    el.classList.toggle('active', i === annonaActiveThumbIndex);
  });
}

// Generic function to attach button listeners with duplicate prevention
function attachButtonListener(selector, callback, options = {}) {
  const { viewerNode = document.querySelector('#storyboard_viewer'), preventDuplicate = true } = options;

  if (!viewerNode) {
    return;
  }

  const attachListener = () => {
    const button = document.querySelector(selector);
    if (button && (!preventDuplicate || !button.dataset.listenerAttached)) {
      if (preventDuplicate) {
        button.dataset.listenerAttached = 'true';
      }
      callback(button);
      return true;
    }
    return false;
  };

  if (attachListener()) {
    return;
  }

  const observer = new MutationObserver((mutations, obs) => {
    if (attachListener()) obs.disconnect();
  });

  observer.observe(viewerNode, { childList: true, subtree: true });
}

function attachCanvasWatchers(viewerNode) {
  if (!viewerNode) {
    return;
  }

  attachButtonListener('#nextPageButton', (btn) => {
    btn.addEventListener('click', () => {
      setActiveThumb(annonaActiveThumbIndex + 1);
      waitForAutoRunButtonAndReattachObserver();
      setTimeout(() => {
        injectRelatedLinks();
        translateButtonTooltips();
      }, 300);
    });
  }, { viewerNode });

  attachButtonListener('#previousPageButton', (btn) => {
    btn.addEventListener('click', () => {
      setActiveThumb(annonaActiveThumbIndex - 1);
      waitForAutoRunButtonAndReattachObserver();
      setTimeout(() => {
        injectRelatedLinks();
        translateButtonTooltips();
      }, 300);
    });
  }, { viewerNode });
}

function attachReloadButtonListener() {
  attachButtonListener('#reloadButton', (btn) => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        waitForStoryboardViewer((newViewerNode) => {
          attachCanvasWatchers(newViewerNode);
          attachAutorunListener(newViewerNode);
          attachReloadButtonListener();
          waitForAutoRunButtonAndReattachObserver();
          setTimeout(() => injectRelatedLinks(), 300);
          waitForButtonsAndTranslate();
        });
      }, 100);
    });
  });
}

function attachAutorunListener(viewerNode) {
  if (!viewerNode) {
    return;
  }

  let currentButton = null;
  attachButtonListener('#autorunButton', (btn) => {
    if (btn !== currentButton) {
      currentButton = btn;
      setupAutorunWatcher(btn);
    }
  }, { viewerNode, preventDuplicate: false });
}

function setupAutorunWatcher(autorunButton) {
  if (autorunButton.dataset.autorunListenerAttached) {
    return;
  }

  autorunButton.dataset.autorunListenerAttached = 'true';

  autorunButton.addEventListener('click', () => {
    setTimeout(() => {
      const isActive = autorunButton.querySelector('.fa-stop-circle') !== null;
      isAutorunActive = isActive;

      if (isActive) {
        watchForAutorunCompletion();
      } else if (autorunObserver) {
        autorunObserver.disconnect();
        autorunObserver = null;
      }
    }, 100);
  });

  if (isAutorunActive) {
    watchForAutorunCompletion();
  }
}

function watchForAutorunCompletion() {
  if (autorunObserver) {
    autorunObserver.disconnect();
  }

  const tagsElement = document.querySelector('#tags');
  if (tagsElement) {
    observeTagsElement(tagsElement);
  } else {
    waitForElement('#tags', '#storyboard_viewer', observeTagsElement);
  }
}

function waitForElement(selector, parentSelector, callback) {
  const parentNode = document.querySelector(parentSelector);
  if (!parentNode) {
    return;
  }

  autorunObserver = new MutationObserver((mutations, obs) => {
    const element = document.querySelector(selector);
    if (element) {
      obs.disconnect();
      callback(element);
    }
  });

  autorunObserver.observe(parentNode, { childList: true, subtree: true });
}

function observeTagsElement(tagsElement) {
  if (autorunObserver) {
    autorunObserver.disconnect();
  }

  const parentNode = tagsElement.parentNode;
  if (!parentNode) {
    return;
  }

  autorunObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.removedNodes.forEach((node) => {
        if (node === tagsElement || node.id === 'tags') {
          handleAutorunCompletion();
        }
      });
    });
  });

  autorunObserver.observe(parentNode, { childList: true });
}

function handleAutorunCompletion() {
  if (autorunObserver) {
    autorunObserver.disconnect();
    autorunObserver = null;
  }

  if (annonaActiveThumbIndex >= totalCanvases - 1) {
    isAutorunActive = false;
    const autorunButton = document.querySelector('#autorunButton');
    autorunButton?.click();
  } else {
    goToCanvasIndex(annonaActiveThumbIndex + 1);
  }
}

function waitForStoryboardViewer(callback) {
  const existing = document.querySelector('#storyboard_viewer');
  if (existing) {
    callback(existing);
    return;
  }

  const observer = new MutationObserver((mutations, obs) => {
    const el = document.querySelector('#storyboard_viewer');
    if (el) {
      obs.disconnect();
      callback(el);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

function getManifestUrlFromQuery() {
  const params = new URLSearchParams(window.location.search);
  // includeAnnotations is need to add annotations ref in the manifest, allowing annona to load them indipendently
  return params.get('manifest') + '?includeAnnotations=true&';
}

async function fetchManifestFromUrl(url) {
  if (!url) {
    throw new Error('No manifest URL provided in query params');
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load manifest: ${res.status}`);
  }

  return res.json();
}

function setLanguage() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get('lang') || 'en';
  document.documentElement.setAttribute('lang', lang);
}

function translateButtonTooltips() {
  const lang = document.documentElement.lang;

  // Translation map for button toolbar text
  const translationMap = new Map([
    ['it', {
      '#autorunButton': 'Riproduzione automatica',
      '#overlayButton': 'Mostra/Nascondi contorni',
      '#previousPageButton': 'Immagine precedente',
      '#nextPageButton': 'Immagine successiva',
      '#next_button': 'Prossima annotazione',
      '#prev_button': 'Annotazione precedente',
    }],
    ['en', {
      '#previousPageButton': 'Previous image',
      '#nextPageButton': 'Next image',
      '#next_button': 'Next annotation',
      '#prev_button': 'Previous annotation',
    }],
  ]);

  const translations = translationMap.get(lang);

  if (!translations) {
    return;
  }

  Object.entries(translations).forEach(([selector, text]) => {
    const button = document.querySelector(selector);
    if (button) {
      const toolbarTextSpan = button.querySelector('.toolbartext');
      if (toolbarTextSpan) {
        toolbarTextSpan.textContent = text;
      } else {
        button.setAttribute('title', text);
      }
    }
  });
}

function waitForButtonsAndTranslate() {
  const viewerNode = document.querySelector('#storyboard_viewer');
  if (!viewerNode) {
    return;
  }

  const checkAndTranslate = () => {
    const allButtonsPresent = [
      '#autorunButton',
      '#overlayButton',
      '#previousPageButton',
      '#nextPageButton'
    ].every(selector => document.querySelector(selector));

    if (allButtonsPresent) {
      translateButtonTooltips();
      return true;
    }
    return false;
  };

  if (checkAndTranslate()) {
    return;
  }

  const observer = new MutationObserver((mutations, obs) => {
    if (checkAndTranslate()) {
      obs.disconnect();
    }
  });

  observer.observe(viewerNode, { childList: true, subtree: true });
}

function getCanvasIdFromUrl(canvasUrl) {
  const parts = canvasUrl.split('/canvas/');
  return parts.length > 1 ? parts[1] : null;
}

function injectRelatedLinks() {
  if (!manifestData?.sequences?.[0]?.canvases) {
    return
  };

  const canvases = manifestData.sequences[0].canvases;

  canvases.forEach((canvas) => {
    if (!canvas.related || !canvas['@id']) {
      return
    };

    const canvasId = getCanvasIdFromUrl(canvas['@id']);
    if (!canvasId) {
      return
    };

    const annotationSidebarId = `storyboard_canvas_${canvasId}_annotation`;

    const checkAndInject = () => {
      const annotationSidebar = document.getElementById(annotationSidebarId);
      const annotationText = annotationSidebar?.querySelector('#annotation_text');

      if (annotationText && !annotationSidebar.querySelector('.related-link')) {
        const relatedDiv = document.createElement('div');
        relatedDiv.className = 'related-link';

        const link = document.createElement('a');
        link.href = canvas.related['@id'];
        link.textContent = canvas.related.label || canvas.related['@id'];
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        relatedDiv.appendChild(link);
        annotationText.insertAdjacentElement('afterend', relatedDiv);

        return true;
      }
      return false;
    };

    if (checkAndInject()) {
      return
    };

    const observer = new MutationObserver(() => {
      if (checkAndInject()) {
        observer.disconnect();
      }
    });

    const viewerNode = document.querySelector('#storyboard_viewer');
    if (viewerNode) {
      observer.observe(viewerNode, { childList: true, subtree: true });
      setTimeout(() => observer.disconnect(), 5000);
    }
  });
}

(() => {
  // Set same language as parent to apply translations from scss
  document.addEventListener('DOMContentLoaded', async () => {
    setLanguage();
    try {
      const manifestUrl = getManifestUrlFromQuery();
      const manifest = await fetchManifestFromUrl(manifestUrl);
      manifestData = manifest;

      buildThumbnailSidebarFromManifest(manifest);
      setActiveThumb(0);
      setManifestAndReloadViewer(manifestUrl);

      waitForStoryboardViewer((viewerNode) => {
        attachCanvasWatchers(viewerNode);
        attachAutorunListener(viewerNode);
        setTimeout(() => injectRelatedLinks(), 500);
        waitForButtonsAndTranslate();
      });
    } catch (err) {
      console.error('Error initializing Annona viewer:', err);
    }
  });
})()
