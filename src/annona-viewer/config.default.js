import './annona_global.scss';

let annonaActiveThumbIndex = 0;

function setManifestAndReloadViewer(manifest) {
  // Load new manifest into annotation loader element
  const annotationLoader = document.querySelector('#annotationListLoader');
  annotationLoader.innerHTML = JSON.stringify(manifest);

  const storyboardTag = 'iiif-storyboard';
  const storyboard = document.createElement(storyboardTag);
  const annonaContainer = document.querySelector('#annona');
  const existingStoryboard = annonaContainer.querySelector(storyboardTag);
  storyboard.setAttribute('url', 'annotationListLoader');
  storyboard.setAttribute('styling', "startposition: 1; fit: 'fill'; annoview: 'sidebyside'; toggleoverlay: true;");
  if (annonaContainer.contains(existingStoryboard)) {
    annonaContainer.removeChild(existingStoryboard);
  }
  annonaContainer.appendChild(storyboard);
}

function goToCanvasIndex(index) {
  const viewer = document.querySelector('#storyboard_viewer');
  const currentIndex = annonaActiveThumbIndex;

  if (!viewer) {
    return
  };

  const next = document.querySelector('#nextPageButton');
  const prev = document.querySelector('#previousPageButton');

  const diff = index - currentIndex;

  if (diff > 0) {
    for (let i = 0; i < diff; i++) {
      next?.click()
    };
  } else if (diff < 0) {
    for (let i = 0; i < Math.abs(diff); i++) {
      prev?.click()
    };
  }

  setActiveThumb(index);
}


function buildThumbnailSidebarFromManifest(manifest) {
  const sidebar = document.querySelector('#thumbSidebar');
  sidebar.innerHTML = '';

  const canvases = manifest.sequences?.[0]?.canvases;
  if (!canvases?.length) {
    return
  };

  canvases.forEach((canvas, index) => {
    let img = canvas.thumbnail?.['@id'];
    if (!img) {
      img = '/assets/images/replacement_image.svg';
      return;
    };

    const label = canvas.label || `Page ${index + 1}`;

    const div = document.createElement('div');
    div.className = 'thumb';
    div.dataset.index = index;
    div.innerHTML = `<img src='${img}' title='${label}' alt='${label}' />`;

    div.addEventListener('click', () => {
      goToCanvasIndex(index, manifest);
      setActiveThumb(index);
    });

    sidebar.appendChild(div);
  });
  addSidebarToggleButton();
}

function addSidebarToggleButton() {
  const wrapper = document.querySelector('#annonaWrapper');
  if (!wrapper) {
    return;
  };

  const button = document.createElement('button');
  button.id = 'toggleSidebarButton';
  button.type = 'button';
  button.setAttribute('aria-label', 'Toggle thumbnails');
  button.className = 'btn';

  button.innerHTML = `<i class="fas fa-caret-right"></i>`;

  button.addEventListener('click', () => {
    const hidden = wrapper.classList.toggle('sidebar-hidden');

    // swap icon direction
    button.innerHTML = hidden
      ? `<i class="fas fa-caret-left"></i>`
      : `<i class="fas fa-caret-right"></i>`;
  });

  wrapper.appendChild(button);
}




function setActiveThumb(index) {
  const thumbs = document.querySelectorAll('.thumb');
  if (!thumbs.length) {
    return;
  };

  annonaActiveThumbIndex = index;
  thumbs.forEach((el, i) => {
    el.classList.toggle('active', i === annonaActiveThumbIndex);
  });
}

function attachCanvasWatchers(viewerNode) {
  if (!viewerNode) {
    return;
  }

  const attachListeners = () => {
    const next = document.querySelector('#nextPageButton');
    const prev = document.querySelector('#previousPageButton');

    if (next) {
      next.addEventListener('click', () => {
        console.log('clicked next');
        setActiveThumb(annonaActiveThumbIndex + 1)
      });
    }

    if (prev) {
      prev.addEventListener('click', () => setActiveThumb(annonaActiveThumbIndex - 1));
    }

    return (prev || next) ? true : false;
  };

  if (attachListeners()) {
    return
  };

  const observer = new MutationObserver((mutations, obs) => {
    if (attachListeners()) obs.disconnect();
  });

  observer.observe(viewerNode , { childList: true, subtree: true });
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
  return params.get('manifest');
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


(() => {
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const manifestUrl = getManifestUrlFromQuery();
      console.log('Loading manifest from:', manifestUrl);

      const manifest = await fetchManifestFromUrl(manifestUrl);

      buildThumbnailSidebarFromManifest(manifest);
      setActiveThumb(0);
      setManifestAndReloadViewer(manifest);

      waitForStoryboardViewer((viewerNode) => {
        attachCanvasWatchers(viewerNode);
        attachAutorunButtonWatcher(viewerNode);
      });
    } catch (err) {
      console.error('Error initializing Annona viewer:', err);
    }
  });
})()

