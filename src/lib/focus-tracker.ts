/**
 * Global focus tracker to help restore focus when a triggering element
 * (like a DropdownMenuItem) is unmounted before a modal closes.
 */

let lastTrigger: HTMLElement | null = null;

/**
 * Sets the last element that triggered a potential focus-stealing action.
 */
export const setLastTrigger = (el: HTMLElement | null) => {
  if (el) {
    lastTrigger = el;
  }
};

/**
 * Gets the last known trigger element that is still in the DOM.
 */
export const getLastTrigger = (): HTMLElement | null => {
  if (lastTrigger && document.body.contains(lastTrigger)) {
    return lastTrigger;
  }
  return null;
};
