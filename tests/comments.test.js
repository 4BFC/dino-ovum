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
