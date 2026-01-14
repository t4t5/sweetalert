import state from './state';
import { onAction } from './actions';
import { getNode } from './utils';
import { SwalOptions } from './options';
import { CANCEL_KEY } from './options/buttons';


import CLASS_NAMES from './class-list';
const { MODAL, BUTTON, OVERLAY } = CLASS_NAMES;

const onTabAwayLastButton = (e: KeyboardEvent): void => {
  e.preventDefault();
  setFirstButtonFocus();
};

const onTabBackFirstButton = (e: KeyboardEvent): void => {
  e.preventDefault();
  setLastButtonFocus();
};

const onKeyUp = (e: KeyboardEvent):void => {
  if (!state.isOpen) return;

  switch (e.key) {
    case "Escape":
       /* remove focus listener */
      removeFocusListener(); 
      return onAction(CANCEL_KEY); 
  }
};

const onKeyDownLastButton = (e: KeyboardEvent): void => {
  if (!state.isOpen) return;

  switch (e.key) {
    case "Tab": return onTabAwayLastButton(e);
  }
};

const onKeyDownFirstButton = (e: KeyboardEvent): void => {
  if (!state.isOpen) return;

  if (e.key === "Tab" && e.shiftKey) {
    return onTabBackFirstButton(e);
  }
};


/*
 * Set default focus on Confirm-button
 */
const setFirstButtonFocus = (): void => {

  const button:HTMLElement = getNode(BUTTON);

  if (button) {
    button.tabIndex = 0;
    button.focus();
  }

};

const setLastButtonFocus = (): void => {

  const modal: HTMLElement = getNode(MODAL);

  const buttons: NodeListOf<Element> = modal.querySelectorAll(`.${BUTTON}`);

  const lastIndex: number = buttons.length - 1;
  const lastButton: any = buttons[lastIndex];

  if (lastButton) {
    lastButton.focus();
  }

};

const setTabbingForLastButton = (buttons: NodeListOf<Element>): void => {
  const lastIndex: number = buttons.length - 1;
  const lastButton: Element = buttons[lastIndex];

  lastButton.addEventListener('keydown', onKeyDownLastButton);
};

const setTabbingForFirstButton = (buttons: NodeListOf<Element>): void => {
  const firstButton: Element = buttons[0];

  firstButton.addEventListener('keydown', onKeyDownFirstButton);
};

const setButtonTabbing = (): void => {

  const modal: HTMLElement = getNode(MODAL);

  const buttons: NodeListOf<Element> = modal.querySelectorAll(`.${BUTTON}`);

  if (!buttons.length) return;

  setTabbingForLastButton(buttons);
  setTabbingForFirstButton(buttons);

};

const onOutsideClick = (e: MouseEvent): void => {

  const overlay: HTMLElement = getNode(OVERLAY);

  // Don't trigger for children:
  if (overlay !== e.target) return;
   /* remove focus listener */
  removeFocusListener();
  return onAction(CANCEL_KEY);

};

const setClickOutside = (allow: boolean): void => {
  const overlay: HTMLElement = getNode(OVERLAY);

  overlay.removeEventListener('click', onOutsideClick);

  if (allow) {
    overlay.addEventListener('click', onOutsideClick);
  }
};

const setTimer = (ms: number): void => {
  if (state.timer) {
    clearTimeout(state.timer);
  }

  if (ms) {
    state.timer = window.setTimeout(() => {
      /* remove focus listener */
      removeFocusListener();
      return onAction(CANCEL_KEY);
    }, ms);
  }
};

const addEventListeners = (opts: SwalOptions):void => {

  if (opts.closeOnEsc) {
    document.addEventListener('keyup', onKeyUp);
  } else {
    document.removeEventListener('keyup', onKeyUp);
  }

  /* So that you don't accidentally confirm something
   * dangerous by clicking enter
   */
  if (opts.dangerMode) {
    setFirstButtonFocus();//https://github.com/t4t5/sweetalert/issues/668
  } else {
    setLastButtonFocus();
  }

  setButtonTabbing();
  setClickOutside(opts.closeOnClickOutside);
  setTimer(opts.timer);

  /* Add focus listener to re-focus on SweetAlert when window is focused */

  addFocusListener();

};

/*
  Focus handler to re-focus on SweetAlert when window is focused mentioned in the problem here:
        -----> https://github.com/t4t5/sweetalert/issues/668
*/

let onFocusHandler: (() => void) | null = null;

const addFocusListener = () => {
  
  if(!onFocusHandler) {
    onFocusHandler = () => {
      if (state.isOpen) {
        setFirstButtonFocus();
      }
    };
    window.addEventListener('focus', onFocusHandler);
  }
  
}

const removeFocusListener = () => {

  if (onFocusHandler) {
    window.removeEventListener('focus', onFocusHandler);
    onFocusHandler = null;
  };

}

export default addEventListeners;
