import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

Object.assign(global, {
  TextEncoder,
  TextDecoder,
});

global.MediaStream = class {
  getTracks() {
    return [];
  }
} as any;

// IntersectionObserver polyfill
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() {
    return null;
  }
  disconnect() {
    return null;
  }
  unobserve() {
    return null;
  }
} as any;

HTMLFormElement.prototype.requestSubmit = function (submitter?: HTMLElement) {
  const submitEvent = new Event('submit', {
    bubbles: true,
    cancelable: true,
  });
  this.dispatchEvent(submitEvent);
};

Element.prototype.scrollTo = () => {};
