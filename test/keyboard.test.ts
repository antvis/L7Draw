import Mousetrap from 'mousetrap';
import { BaseMode } from '../src/mode/base-mode';

jest.mock('../src/constant', () => ({ DrawEvent: { Change: 'change' } }));
jest.mock('../src/interactive', () => ({}));
jest.mock('../src/render', () => ({}));
jest.mock('../src/source', () => ({}));
jest.mock('../src/utils', () => ({}));

// Exercise the same global shortcuts as the two maps in the initialData demo.
function createDrawer() {
  const drawer = Object.assign(Object.create(BaseMode.prototype), {
    enabled: true,
    options: {
      keyboard: { revert: ['ctrl+z'], redo: ['ctrl+shift+z'] },
      history: { maxSize: 100 },
    },
    emit: jest.fn(),
    getData: () => [],
    saveHistory: jest.fn(),
    revertHistory: jest.fn(),
    redoHistory: jest.fn(),
  });
  drawer.bindKeyboardEvent();
  return drawer;
}

afterEach(() => Mousetrap.reset());

test('undo and redo follow the last drawer edited on the page', () => {
  const first = createDrawer();
  const second = createDrawer();
  first.emitChangeEvent();
  Mousetrap.trigger('ctrl+z');
  Mousetrap.trigger('ctrl+shift+z');
  expect(first.revertHistory).toHaveBeenCalledTimes(1);
  expect(first.redoHistory).toHaveBeenCalledTimes(1);
  expect(second.revertHistory).not.toHaveBeenCalled();

  second.emitChangeEvent();
  Mousetrap.trigger('ctrl+z');
  expect(second.revertHistory).toHaveBeenCalledTimes(1);
  second.unbindKeyboardEvent();
});

test('unbinding an inactive drawer keeps the active shortcuts', () => {
  const first = createDrawer();
  const second = createDrawer();
  first.unbindKeyboardEvent();
  Mousetrap.trigger('ctrl+z');
  expect(second.revertHistory).toHaveBeenCalledTimes(1);
  second.unbindKeyboardEvent();
});
