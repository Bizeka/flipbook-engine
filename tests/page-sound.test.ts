import test from 'node:test';
import assert from 'node:assert/strict';

import './dom-mock.ts';

import { PageFlipAdapter } from '../src/adapters/PageFlipAdapter.ts';

function bind() {
  const handlers: Record<string, (e: { data: unknown }) => void> = {};
  const store = { currentPage: { value: 0 }, flipState: { value: 'read' }, orientation: { value: 'landscape' } };
  const adapter = new PageFlipAdapter(document.createElement('div'), {} as never, store as never) as any;
  let plays = 0;
  adapter.playSound = () => { plays++; };
  adapter.pageFlip = { on: (name: string, handler: (e: { data: unknown }) => void) => { handlers[name] = handler; } };
  adapter.bindEvents();
  return {
    state: (data: string) => handlers.changeState({ data }),
    land: (data: number) => handlers.flip({ data }),
    plays: () => plays
  };
}

test('page sound starts with the turn animation and is not repeated when the page lands', () => {
  const book = bind();
  book.state('flipping');
  assert.equal(book.plays(), 1);
  book.land(2);
  book.state('read');
  assert.equal(book.plays(), 1);
});

test('a dragged page sounds once when it lands', () => {
  const book = bind();
  book.state('user_fold');
  assert.equal(book.plays(), 0);
  book.land(2);
  book.state('read');
  assert.equal(book.plays(), 1);
});

test('the next jump after an animated turn still sounds', () => {
  const book = bind();
  book.state('flipping');
  book.land(2);
  book.state('read');
  book.land(6);
  assert.equal(book.plays(), 2);
});
