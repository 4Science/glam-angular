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

function goToCanvasIndex(index, originalManifest) {
  const newManifest = JSON.parse(JSON.stringify(originalManifest));
  const seq = newManifest.sequences[0];

  const reordered = [
    seq.canvases[index],
    ...seq.canvases.filter((_, i) => i !== index)
  ];

  seq.canvases = reordered;

  changeManifestAndReloadViewer(newManifest);
}


function buildThumbnailSidebarFromManifest(manifest) {
  const sidebar = document.querySelector('#thumbSidebar');
  sidebar.innerHTML = '';

  const canvases = manifest.sequences?.[0]?.canvases;
  if (!canvases?.length) {
    return
  };

  canvases.forEach((canvas, index) => {
    const img = canvas.images?.[0]?.resource?.['@id'];
    if (!img) {
      return
    };

    const label = canvas.label || `Page ${index + 1}`;

    const div = document.createElement('div');
    div.className = 'thumb';
    div.dataset.index = index;
    div.innerHTML = `<img src="${img}" title="${label}" alt="${label}" />`;

    div.addEventListener('click', () => {
      goToCanvasIndex(index, manifest);
      setActiveThumb(index);
    });

    sidebar.appendChild(div);
  });
}


function setActiveThumb(index) {
  const thumbs = document.querySelectorAll('.thumb');
  if (!thumbs.length) {
    return
  };

  annonaActiveThumbIndex = Math.max(0, Math.min(index, thumbs.length - 1));

  thumbs.forEach((el, i) => {
    el.classList.toggle('active', i === annonaActiveThumbIndex);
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

function attachCanvasWatchers(viewerNode) {
  if (!viewerNode) {
    return;
  }

  //Todo: fix listener
  const attachListeners = (node) => {
    const next = node.querySelector('#nextPageButton');
    const prev = node.querySelector('#previousPageButton');

    if (next) {
      next.addEventListener('click', () => setActiveThumb(annonaActiveThumbIndex + 1));
    }

    if (prev) {
      prev.addEventListener('click', () => setActiveThumb(annonaActiveThumbIndex - 1));
    }

    return (prev || next) ? true : false;
  };

  if (attachListeners(viewerNode)) {
    return
  };

  const observer = new MutationObserver((mutations, obs) => {
    if (attachListeners(viewerNode)) obs.disconnect();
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
    if (el) {
      obs.disconnect();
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


/*      buildThumbnailSidebarFromManifest(manifest);
      setActiveThumb(0)*/;
      changeManifestAndReloadViewer(manifest);

      waitForStoryboardViewer((viewerNode) => attachCanvasWatchers(viewerNode));
    } catch (err) {
      console.error('Error initializing Annona viewer:', err);
    }
  });
})()

