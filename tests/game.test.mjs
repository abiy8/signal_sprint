import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questions, act, view } from '../lib/game.ts';

function gameState() {
  return {
    host: 'p1', phase: 'lobby', round: 0,
    players: [{id:'p1',name:'Host',score:0}, {id:'p2',name:'Guest',score:0}],
    answers: {},
  };
}

test('only the host may start a room with at least two players', () => {
  const s = gameState();
  assert.throws(() => act(s, 'p2', 'start'));
  const single = gameState();
  single.players.pop();
  assert.throws(() => act(single, 'p1', 'start'));
  act(s, 'p1', 'start');
  assert.equal(s.phase, 'play');
});

test('answers and solutions remain hidden until both players lock in', () => {
  const s = gameState();
  act(s, 'p1', 'start');
  assert.equal(view(s, 'p1').question.correct, undefined);
  assert.equal(view(s, 'p2').answers, undefined);
  act(s, 'p1', 'answer', questions[0].correct);
  assert.equal(view(s, 'p2').myAnswer, undefined);
  assert.equal(s.phase, 'play');
  assert.throws(() => act(s, 'p1', 'answer', questions[0].correct));
  assert.throws(() => act(s, 'p2', 'answer', 4));
  act(s, 'p2', 'answer', (questions[0].correct + 1) % 4);
  assert.equal(s.phase, 'reveal');
  assert.equal(view(s, 'p2').question.correct, questions[0].correct);
  assert.throws(() => act(s, 'p2', 'next'));
});

test('six rounds enforce host advancement and server-side scoring', () => {
  const s = gameState();
  act(s, 'p1', 'start');
  assert.equal(questions.length, 6);
  for (let round=0; round<questions.length; round++) {
    assert.equal(s.round, round);
    assert.equal(view(s, 'p2').question.correct, undefined);
    assert.throws(() => act(s, 'p2', 'next'));
    act(s, 'p1', 'answer', questions[round].correct);
    assert.throws(() => act(s, 'p1', 'answer', questions[round].correct));
    assert.equal(s.phase, 'play');
    act(s, 'p2', 'answer', (questions[round].correct+1)%4);
    assert.equal(s.phase, 'reveal');
    assert.equal(s.players[0].score, (round+1)*100);
    assert.equal(s.players[1].score, 0);
    assert.equal(view(s, 'p2').question.correct, questions[round].correct);
    assert.throws(() => act(s, 'p2', 'next'));
    act(s, 'p1', 'next');
  }
  assert.equal(s.phase, 'done');
  assert.deepEqual(s.players.map(p => p.score), [600, 0]);
});
