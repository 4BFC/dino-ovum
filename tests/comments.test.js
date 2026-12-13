import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createDinoConfig} from '../packages/preset/src/config.js';
import dinoPreset from '../packages/preset/src/index.js';
import {resolveOptions} from '../packages/preset/src/options.js';
import dinoTheme from '../packages/theme/src/index.js';
import {
  anchorBelow,
  findBoxOwner,
  intersectRect,
  toLineBoxes,
} from '../packages/theme/src/app/logic/comment-boxes.js';
import {commentQuote, inDocumentOrder} from '../packages/theme/src/app/logic/comment-list.js';
import {anchorAt, findAnchor} from '../packages/theme/src/app/logic/comment-anchor.js';

const rect = (left, top, right, bottom) => ({left, top, right, bottom});

test('comments are off by default and accept only a boolean', () => {
  assert.equal(resolveOptions().comments, false);
  assert.equal(resolveOptions({comments: true}).comments, true);
  for (const invalid of ['yes', 1, null, {}]) {
    assert.throws(() => resolveOptions({comments: invalid}), /comments must be a boolean/);
  }
});

test('the preset passes the comments switch to the theme, which shares it with the client', async () => {
  const siteConfig = createDinoConfig(
    {title: 'Notes', url: 'https://example.org'},
    {comments: true},
  );
  const context = {siteDir: '/tmp/site', siteConfig};
  const theme = dinoPreset(context, {comments: true}).themes.at(-1);
  assert.deepEqual(theme[1], {customCss: [], comments: true});

  for (const [options, expected] of [
    [{comments: true}, true],
    [{}, false],
  ]) {
    let globalData;
    await dinoTheme({i18n: {currentLocale: 'en'}}, options).contentLoaded({
      actions: {setGlobalData: (data) => (globalData = data)},
    });
    assert.deepEqual(globalData, {comments: expected});
  }
});

test('the comment button takes the old home item place in the top bar', () => {
  const rightItems = (options) =>
    createDinoConfig({title: 'Notes', url: 'https://example.org'}, options)
      .themeConfig.navbar.items.filter((item) => item.position === 'right')
      .map((item) => item.type ?? item.label);

  assert.deepEqual(rightItems({comments: true, updates: true}), [
    'custom-comments',
    'custom-recentUpdates',
    'custom-languageDropdown',
    'custom-moreMenu',
  ]);
  // The More menu is always there; narrow screens show it in place of the controls.
  assert.deepEqual(rightItems(), ['custom-languageDropdown', 'custom-moreMenu']);
});

test('the drawer lists comments in reading order with one-line quotes', () => {
  assert.equal(commentQuote('  First paragraph\n\nsecond\tcell  '), 'First paragraph second cell');

  // compareBoundaryPoints(START_TO_START) compares where each range starts.
  const range = (start) => ({
    start,
    compareBoundaryPoints: (how, other) => Math.sign(start - other.start),
  });
  const comments = [
    {id: 1, range: range(30)},
    {id: 2, range: range(10)},
    {id: 3, range: range(30)},
  ];
  assert.deepEqual(
    inDocumentOrder(comments).map((comment) => comment.id),
    [2, 1, 3],
  );
  assert.deepEqual(
    comments.map((comment) => comment.id),
    [1, 2, 3],
  );

  const detached = {
    compareBoundaryPoints: () => {
      throw new Error('WrongDocumentError');
    },
  };
  assert.deepEqual(
    inDocumentOrder([
      {id: 2, range: detached},
      {id: 1, range: detached},
    ]).map((comment) => comment.id),
    [1, 2],
  );
});

test('text fragments on one line become one box relative to the layer', () => {
  const origin = {left: 100, top: 50};
  const boxes = toLineBoxes(
    [
      rect(110, 60, 150, 80),
      rect(150, 61, 200, 79), // next fragment on the same line, e.g. after <strong>
      rect(110, 84, 180, 104), // second line
      rect(120, 90, 120, 100), // empty rect from a line break
    ],
    origin,
  );
  assert.deepEqual(boxes, [rect(10, 10, 100, 30), rect(10, 34, 80, 54)]);
});

test('separate cells on one line stay separate boxes', () => {
  const boxes = toLineBoxes([rect(0, 0, 40, 20), rect(80, 0, 120, 20)], {left: 0, top: 0});
  assert.equal(boxes.length, 2);
});

test('scrolling blocks clip highlights, and hidden text has no box', () => {
  assert.deepEqual(
    intersectRect(rect(0, 0, 100, 20), rect(50, -10, 300, 300)),
    rect(50, 0, 100, 20),
  );
  assert.equal(intersectRect(rect(0, 0, 40, 20), rect(60, 0, 100, 20)), null);
});

test('controls open below the end of the highlight', () => {
  assert.deepEqual(anchorBelow([rect(10, 10, 100, 30), rect(10, 34, 80, 54)]), {x: 80, y: 54});
  assert.equal(anchorBelow([]), null);
  assert.equal(anchorBelow(undefined), null);
});

test('a click opens the newest comment under the pointer', () => {
  const boxesByKey = {1: [rect(0, 0, 100, 20)], 2: [rect(50, 0, 150, 20)]};
  assert.equal(findBoxOwner(boxesByKey, ['2', '1'], {x: 60, y: 10}), '2');
  assert.equal(findBoxOwner(boxesByKey, ['2', '1'], {x: 20, y: 10}), '1');
  assert.equal(findBoxOwner(boxesByKey, ['2', '1'], {x: 20, y: 40}), null);
});

test('a saved comment keeps its text with a little of the text around it', () => {
  const text = 'a'.repeat(40) + 'target' + 'b'.repeat(40);
  assert.deepEqual(anchorAt(text, 40, 46), {
    exact: 'target',
    prefix: 'a'.repeat(32),
    suffix: 'b'.repeat(32),
  });
  assert.deepEqual(anchorAt('only', 0, 4), {exact: 'only', prefix: '', suffix: ''});
});

test('the surrounding text finds the saved comment among repeats', () => {
  const text = 'red apple, green apple, red apple';
  assert.equal(findAnchor(text, {exact: 'apple', prefix: 'green ', suffix: ', red'}), 17);
  // Two places fit the context: the comment is not placed.
  assert.equal(findAnchor(text, {exact: 'apple', prefix: 'red ', suffix: ''}), -1);
  // The text around it changed, but it appears once.
  assert.equal(findAnchor(text, {exact: 'green', prefix: 'blue ', suffix: '!'}), 11);
  assert.equal(findAnchor(text, {exact: 'pear', prefix: '', suffix: ''}), -1);
  assert.equal(findAnchor(text, {exact: '', prefix: '', suffix: ''}), -1);
  assert.equal(findAnchor(text, null), -1);
});

test('saved comments with text ids keep reading order', () => {
  const at = (start) => ({
    compareBoundaryPoints: (how, other) => Math.sign(start - other.start),
    start,
  });
  assert.deepEqual(
    inDocumentOrder([
      {id: 'local-2', range: at(5)},
      {id: 'b7', range: at(5)},
      {id: 'a1', range: at(1)},
    ]).map((comment) => comment.id),
    ['a1', 'b7', 'local-2'],
  );
});
