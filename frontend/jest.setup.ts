import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

Object.assign(global, {
  TextEncoder,
  TextDecoder,
});

import { MessagePort } from 'worker_threads';
(globalThis as any).MessagePort = MessagePort;

import { fetch, Headers, Request, Response } from 'undici';
Object.assign(globalThis, { fetch, Headers, Request, Response });
if (!(global as any).CSS) {
  (global as any).CSS = {} as any;
}
if (typeof (global as any).CSS.supports !== 'function') {
  (global as any).CSS.supports = () => true; // 혹은 필요하면 조건 분기 구현
}
global.MediaStream = class {
  getTracks() {
    return [];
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
