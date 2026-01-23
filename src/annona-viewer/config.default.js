function changeManifestAndReloadViewer(manifest) {
  const annotationLoader = document.querySelector('#annotationListLoader');
  annotationLoader.innerHTML = JSON.stringify(manifest);
  const storyboard = document.createElement('iiif-storyboard');
  storyboard.setAttribute("annotationurl", 'annotationListLoader');
  const annonaContainer = document.querySelector('#annona');
  if (annonaContainer.contains(storyboard)) {
    // TODO: remove old storyboard
    annonaContainer.removeChild(storyboard);
  }
  annonaContainer.appendChild(storyboard);
}

(() => {
  document.addEventListener('DOMContentLoaded', () => {

    const manifest = {"@context":"http://iiif.io/api/presentation/2/context.json","@id":"https://raw.githubusercontent.com/FrancescoMolinaro/iiif-manifest-narrativo/refs/heads/main/manifest_narrativo.json","@type":"sc:Range","label":"A range test","description":"<p><a href='https://d.lib.ncsu.edu/collections/catalog/nubian-message-1995-04-01#?c=0&m=0&s=0&cv=0&z=749.6929%2C3307.2622%2C4049.5239%2C3514.5534'>See this in place across two pages</a></p>","canvases":[{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/canvas/29b13c04-ee48-4cf9-afa4-277d32d55a5e#xywh=301,628,269,684","within":{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/manifest","@type":"sc:Manifest","label":"Test message"}},{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/canvas/2cea4a3c-789c-439e-b5d7-c0762bc36ff3#xywh=163,76,243,295","within":{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/manifest","@type":"sc:Manifest","label":"Test message 2"}}],"contentLayer":{"@id":"https://github.com/FrancescoMolinaro/iiif-manifest-narrativo/edit/main/test_not_existing","@type":"sc:Layer","label":"Story test","otherContent":["https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/canvas/29b13c04-ee48-4cf9-afa4-277d32d55a5e","https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/canvas/2cea4a3c-789c-439e-b5d7-c0762bc36ff3"]}}
    const manifest2 = {"@context":"http://iiif.io/api/presentation/2/context.json","@id":"https://raw.githubusercontent.com/FrancescoMolinaro/iiif-manifest-narrativo/refs/heads/main/manifest_narrativo.json","@type":"sc:Range","label":"A range test","description":"<p><a href='https://d.lib.ncsu.edu/collections/catalog/nubian-message-1995-04-01#?c=0&m=0&s=0&cv=0&z=749.6929%2C3307.2622%2C4049.5239%2C3514.5534'>See this in place across two pages</a></p>","canvases":[{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/canvas/2cea4a3c-789c-439e-b5d7-c0762bc36ff3#xywh=163,76,243,295","within":{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/manifest","@type":"sc:Manifest","label":"Test message 2"}}, {"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/canvas/29b13c04-ee48-4cf9-afa4-277d32d55a5e#xywh=301,628,269,684","within":{"@id":"https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/manifest","@type":"sc:Manifest","label":"Test message"}}],"contentLayer":{"@id":"https://github.com/FrancescoMolinaro/iiif-manifest-narrativo/edit/main/test_not_existing","@type":"sc:Layer","label":"Story test","otherContent":["https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/iiif/e6658264-14b9-4fa7-84d6-9f0bf5ee4dea/canvas/2cea4a3c-789c-439e-b5d7-c0762bc36ff3", "https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/annotation/search?uri=https://dspaceglam7dev.4science.cloud/server/iiif/dfeef7cf-8792-4461-b776-91880913cba0/canvas/29b13c04-ee48-4cf9-afa4-277d32d55a5e"]}}
    changeManifestAndReloadViewer(manifest)
    setTimeout(() => {
      changeManifestAndReloadViewer(manifest2)
      console.log('SHOULD HAVE CHANGED PAGE')
    }, 15000)

  })
})()

