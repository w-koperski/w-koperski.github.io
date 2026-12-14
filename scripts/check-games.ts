import assert from 'node:assert/strict';
import { create as snake } from '../src/arcade/snake';
import { create as packet } from '../src/arcade/packet';
import { create as stack } from '../src/arcade/stack';

const random = Math.random;
try {
  // Place two bytes straight ahead. Reversing must not hit the neck.
  Math.random = () => 0.499;
  const cable = snake();
  cable.input('left');
  cable.tick();
  assert.equal(cable.score, 10);
  cable.tick();
  assert.equal(cable.score, 20);
  for (const turn of ['up', 'left', 'down'] as const) {
    cable.input(turn);
    cable.tick();
  }
  assert.equal(cable.result, 'lost', 'The growing cable hit its own body');
  const wall = snake();
  for (let i=0; i<10; i++) wall.tick();
  assert.equal(wall.result, 'lost');
  const finalScore = wall.score;
  wall.input('down');
  wall.tick();
  assert.equal(wall.score, finalScore);

  // Fixed bug choices make this route deterministic, including the exit bonus.
  Math.random = () => 0;
  const maze = packet();
  const directions = {d:'down', u:'up', l:'left', r:'right'} as const;
  for (const step of 'ddddrrrrddddrrrrddlllllrrrrruulluurruulluurrrruu') {
    maze.input(directions[step as keyof typeof directions]);
    maze.tick();
  }
  assert.equal(maze.result, 'won');
  assert.equal(maze.score, 200);

  // Shuffle the three-cell and five-cell bars into the first two slots.
  const shuffle = [0.99,0.45];
  Math.random = () => shuffle.shift() ?? 0;
  const drive = stack();
  drive.input('left');
  drive.input('left');
  for (let i=0; i<14; i++) drive.tick();
  assert.equal(drive.score, 6);
  drive.input('right');
  drive.input('right');
  for (let i=0; i<14; i++) drive.tick();
  assert.equal(drive.score, 116, 'Eight cells locked and one row cleared');
  drive.input('down');
  assert.equal(drive.score, 117);
  for (let i=0; i<400 && drive.result==='playing'; i++) drive.tick();
  assert.equal(drive.result, 'lost');
  assert.equal(stack().score, 0);
} finally {
  Math.random = random;
}
console.log('Arcade logic checks passed');
