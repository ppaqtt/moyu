import { useEffect } from 'react';

// 手柄按键 -> 键盘按键，沿用游戏内部 useKeyboard 的约定
const BUTTON_KEYS: Record<number, string> = {
  0: ' ', // A
  1: 'Escape', // B
  2: 'a', // X
  3: 'b', // Y
  8: 'Escape', // Back
  9: ' ', // Start
  12: 'ArrowUp',
  13: 'ArrowDown',
  14: 'ArrowLeft',
  15: 'ArrowRight',
};

const AXIS_THRESHOLD = 0.55;

function dispatchKey(key: string, type: 'keydown' | 'keyup') {
  window.dispatchEvent(
    new KeyboardEvent(type, {
      key,
      bubbles: true,
      cancelable: true,
    })
  );
}

/**
 * 轮询 Gamepad API，把方向键 / A / B 映射为键盘事件。
 * 仅在检测到手柄时发送事件，不影响键鼠玩家。
 */
export function useGamepad(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !navigator.getGamepads) return;

    const pressed = new Set<string>();
    let frame = 0;

    const poll = () => {
      const gamepad = Array.from(navigator.getGamepads()).find(Boolean);
      const keys = new Set<string>();

      if (gamepad) {
        gamepad.buttons.forEach((button, index) => {
          const key = BUTTON_KEYS[index];
          if (button.pressed && key) keys.add(key);
        });

        const [axisX = 0, axisY = 0] = gamepad.axes;
        if (axisX < -AXIS_THRESHOLD) keys.add('ArrowLeft');
        if (axisX > AXIS_THRESHOLD) keys.add('ArrowRight');
        if (axisY < -AXIS_THRESHOLD) keys.add('ArrowUp');
        if (axisY > AXIS_THRESHOLD) keys.add('ArrowDown');
      }

      pressed.forEach(key => {
        if (!keys.has(key)) {
          pressed.delete(key);
          dispatchKey(key, 'keyup');
        }
      });
      keys.forEach(key => {
        if (!pressed.has(key)) {
          pressed.add(key);
          dispatchKey(key, 'keydown');
        }
      });

      frame = window.requestAnimationFrame(poll);
    };

    frame = window.requestAnimationFrame(poll);
    return () => {
      window.cancelAnimationFrame(frame);
      pressed.forEach(key => dispatchKey(key, 'keyup'));
    };
  }, [enabled]);
}
