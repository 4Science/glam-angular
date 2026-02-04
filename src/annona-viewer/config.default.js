import './annona_global.scss';

let annonaActiveThumbIndex = 0;

function changeManifestAndReloadViewer(manifest) {
  // Load new manifest into annotation loader element
  const annotationLoader = document.querySelector('#annotationListLoader');
  annotationLoader.innerHTML = JSON.stringify(manifest);

  const storyboardTag = 'iiif-storyboard';
  const storyboard = document.createElement(storyboardTag);
  const annonaContainer = document.querySelector('#annona');
  const existingStoryboard = annonaContainer.querySelector(storyboardTag);
  storyboard.setAttribute("annotationurl", 'annotationListLoader');

  if (annonaContainer.contains(existingStoryboard)) {
    annonaContainer.removeChild(existingStoryboard);
  }
  annonaContainer.appendChild(storyboard);
}

async function buildThumbnailSidebarFromRange(rangeManifest) {
  const sidebar = document.querySelector('#thumbSidebar');
  sidebar.innerHTML = '';

  const rangeCanvases = rangeManifest.canvases;

  if (!rangeCanvases?.length) {
    return;
  }

  const manifestUrls = [
    ...new Set(rangeCanvases.map(c => c.within['@id']))
  ];
  const manifestMap = new Map();
  await Promise.all(
    manifestUrls.map(async url => {
      const res = await fetch(url);
      manifestMap.set(url, await res.json());
    })
  );

  rangeCanvases.forEach((rangeCanvas, index) => {
    const manifestUrl = rangeCanvas.within['@id'];
    const manifest = manifestMap.get(manifestUrl);
    if (!manifest) {
      return
    };
    let thumbUrl = manifest.thumbnail?.['@id'];
    if (!thumbUrl) {
      console.warn('No thumbnail for canvas:', canvasId);
      return;
    }
    const div = document.createElement('div');
    div.className = 'thumb';
    div.dataset.index = index;
    div.innerHTML = `<img src="${thumbUrl}" title="${manifest.label}" alt="${manifest.label}"/>`;

    div.addEventListener('click', () => {
      goToCanvasFromRangeIndex(index, rangeManifest);
      setActiveThumb(index);
    });

    sidebar.appendChild(div);
  });
}

function setActiveThumb(index) {
  annonaActiveThumbIndex = index;
  document.querySelectorAll('.thumb').forEach((el, i) => {
    el.classList.toggle('active', i === index);
  });
}

function goToCanvasFromRangeIndex(index, originalRange) {
  const newRange = JSON.parse(JSON.stringify(originalRange));
  const reorderedCanvas = [
    originalRange.canvases[index],
    ...originalRange.canvases.filter((_, i) => i !== index)
  ];
  const reorderedAnnotations = [
    originalRange.contentLayer.otherContent[index],
    ...originalRange.contentLayer.otherContent.filter((_, i) => i !== index)
  ];
  newRange.canvases = reorderedCanvas;
  newRange.contentLayer.otherContent = reorderedAnnotations;

  changeManifestAndReloadViewer(newRange);
}

function attachCanvasWatchers() {
  const attachListeners = () => {
    const next = document.querySelector('#nextPageButton');
    const prev = document.querySelector('#previousPageButton');

    if (next && prev) {
      next.addEventListener('click', () => {
        annonaActiveThumbIndex += 1;
        setActiveThumb(annonaActiveThumbIndex);
      });

      prev.addEventListener('click', () => {
        annonaActiveThumbIndex -= 1;
        setActiveThumb(annonaActiveThumbIndex);
      });

      console.log('Canvas watchers attached');
      return true;
    }
    return false;
  };

  if (attachListeners()) {
    return
  };

  const observer = new MutationObserver((mutations, obs) => {
    if (attachListeners()) obs.disconnect();
  });

  observer.observe(viewerNode, { childList: true, subtree: true });
}

function waitForStoryboardViewer(callback) {
  const existing = document.querySelector('#storyboard_viewer');
  if (existing) {
    callback();
    return;
  }

  const observer = new MutationObserver((mutations, obs) => {
    const el = document.querySelector('#storyboard_viewer');
    console.log('looking          ....', el)
    if (el) {
      obs.disconnect(); // stop observing
      callback();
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

      await buildThumbnailSidebarFromRange(manifest);
      setActiveThumb(annonaActiveThumbIndex);
      changeManifestAndReloadViewer(manifest);

      waitForStoryboardViewer((viewerNode) => attachCanvasWatchers(viewerNode));

    } catch (err) {
      console.error('Error initializing Annona viewer:', err);
    }
  });
})()

