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


(() => {
  document.addEventListener('DOMContentLoaded', async () => {
    // TODO: fetch this from a real source (or url param like mirador)
    const manifest = {"@context":"http://iiif.io/api/presentation/2/context.json","@id":"https://raw.githubusercontent.com/FrancescoMolinaro/iiif-manifest-narrativo/refs/heads/main/manifest_narrativo.json","@type":"sc:Range","label":"A range test","description":"<p><a href='https://d.lib.ncsu.edu/collections/catalog/nubian-message-1995-04-01#?c=0&m=0&s=0&cv=0&z=749.6929%2C3307.2622%2C4049.5239%2C3514.5534'>See this in place across two pages</a></p>","canvases":[{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/canvas/29b13c04-ee48-4cf9-afa4-277d32d55a5e#xywh=301,628,269,684","within":{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/manifest","@type":"sc:Manifest","label":"Test message"}},{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/canvas/2cea4a3c-789c-439e-b5d7-c0762bc36ff3#xywh=163,76,243,295","within":{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/manifest","@type":"sc:Manifest","label":"Test message 2"}}],"contentLayer":{"@id":"https://github.com/FrancescoMolinaro/iiif-manifest-narrativo/edit/main/test_not_existing","@type":"sc:Layer","label":"Story test","otherContent":["https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/canvas/29b13c04-ee48-4cf9-afa4-277d32d55a5e","https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/canvas/2cea4a3c-789c-439e-b5d7-c0762bc36ff3"]}}
    await buildThumbnailSidebarFromRange(manifest);
    setActiveThumb(annonaActiveThumbIndex);
    changeManifestAndReloadViewer(manifest);
    waitForStoryboardViewer((viewerNode) => attachCanvasWatchers(viewerNode));
  });
})()

