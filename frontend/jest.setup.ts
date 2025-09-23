import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

Object.assign(global, {
  TextEncoder,
  TextDecoder,
});

import { MessagePort } from 'worker_threads';
(globalThis as any).MessagePort = MessagePort;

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

// EventSource Mock
class MockEventSource {
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public onerror: ((event: Event) => void) | null = null;
  public readyState = 1; // CONNECTING
  public url: string;

  constructor(url: string) {
    this.url = url;
    // 연결 시뮬레이션
    setTimeout(() => {
      this.readyState = 1; // OPEN
    }, 0);
  }

  close() {
    this.readyState = 3; // CLOSED
  }
}

(global as any).EventSource = MockEventSource;

// XMLHttpRequest Mock
class MockXMLHttpRequest {
  public readyState = 0;
  public status = 0;
  public statusText = '';
  public responseText = '';
  public response = '';
  public onreadystatechange: (() => void) | null = null;
  public onload: (() => void) | null = null;
  public onerror: (() => void) | null = null;

  open(method: string, url: string, async: boolean = true) {
    this.readyState = 1;
  }

  send(data?: any) {
    this.readyState = 4;
    this.status = 200;
    this.statusText = 'OK';
    this.responseText = '{}';
    this.response = '{}';

    // 비동기적으로 이벤트 발생
    setTimeout(() => {
      if (this.onreadystatechange) {
        this.onreadystatechange();
      }
      if (this.onload) {
        this.onload();
      }
    }, 0);
  }

  setRequestHeader(name: string, value: string) {
    // Mock implementation
  }
}

(global as any).XMLHttpRequest = MockXMLHttpRequest;

jest.mock('@/shared/lib/logoLoader', () => {
  const getLogo = jest.fn((code: string) => `/mock/${code}.png`);
  return { getLogo };
});
