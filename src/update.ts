export interface Updates {
  /** Switches to a downloaded update, if there is one and the app is idle. */
  apply: () => void;
  /** Also looks for a newer version on the server. */
  check: () => void;
}

/**
 * Registers the service worker, which downloads new versions in the background.
 * An update reloads the page, so it waits until `isIdle` allows it.
 */
export function watchForUpdates(isIdle: () => boolean): Updates {
  const { serviceWorker } = navigator;
  let registration: ServiceWorkerRegistration | undefined;

  const apply = () => {
    if (registration?.waiting && isIdle()) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  };
  const check = () => {
    apply();
    // Fails when offline: the next check tries again.
    registration?.update().catch(() => {});
  };

  // On the first visit the worker takes over a page that is already up to date.
  let controlled = serviceWorker.controller !== null;
  serviceWorker.addEventListener('controllerchange', () => {
    // Every open window reloads, even mid-rosary: the files of the old version
    // are gone from the cache. The place in the rosary is saved.
    if (controlled) location.reload();
    controlled = true;
  });

  serviceWorker
    .register('./sw.js')
    .then((result) => {
      registration = result;
      const watch = (worker: ServiceWorker | null) =>
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') apply();
        });
      watch(result.installing);
      result.addEventListener('updatefound', () => watch(result.installing));
      apply();
    })
    // Without it the app still works online, so a failure needs no message.
    .catch(() => {});

  return { apply, check };
}
