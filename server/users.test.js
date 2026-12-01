const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const {
  addUser,
  removeUser,
  getUser,
  getUsersInRoom,
  getRooms,
  getKnownUsers,
  clearUsers,
} = require('./users');

describe('users state management', () => {
  beforeEach(() => {
    clearUsers();
  });

  it('registers a new user and normalizes name and room', () => {
    const { error, user } = addUser({ id: 's1', name: '  Alice  ', room: '  General ', mode: 'new' });
    assert.equal(error, undefined);
    assert.equal(user.id, 's1');
    assert.equal(user.name, 'alice');
    assert.equal(user.displayName, 'Alice');
    assert.equal(user.room, 'general');
    assert.ok(user.color.startsWith('#'));
  });

  it('rejects missing or non-string inputs without throwing', () => {
    assert.ok(addUser({}).error);
    assert.ok(addUser({ id: 's1', name: null, room: 'general' }).error);
    assert.ok(addUser({ id: 's1', name: '   ', room: 'general' }).error);
    assert.ok(addUser({ id: 's1', name: 'Alice', room: '' }).error);
  });

  it('rejects duplicate usernames in "new" mode', () => {
    addUser({ id: 's1', name: 'Alice', room: 'general', mode: 'new' });
    const dup = addUser({ id: 's2', name: 'alice', room: 'tech', mode: 'new' });
    assert.ok(dup.error);
    assert.match(dup.error, /Existing User/i);
  });

  it('rejects unknown usernames in "existing" mode', () => {
    const res = addUser({ id: 's1', name: 'Ghost', room: 'general', mode: 'existing' });
    assert.ok(res.error);
    assert.match(res.error, /New User/i);
  });

  it('allows an existing user to reconnect and take over an active session', () => {
    const first = addUser({ id: 's1', name: 'Alice', room: 'general', mode: 'new' });
    const rejoin = addUser({ id: 's2', name: 'alice', room: 'tech', mode: 'existing' });

    assert.equal(rejoin.error, undefined);
    assert.equal(rejoin.replacedSocketId, 's1');
    assert.equal(rejoin.user.displayName, first.user.displayName);
    assert.equal(rejoin.user.color, first.user.color);
    assert.equal(rejoin.user.room, 'tech');
    assert.equal(getUser('s1'), null);
    assert.equal(getUser('s2').name, 'alice');
  });

  it('allows a disconnected user to sign back in via "existing" mode', () => {
    addUser({ id: 's1', name: 'Alice', room: 'general', mode: 'new' });
    removeUser('s1');

    const back = addUser({ id: 's2', name: 'alice', room: 'general', mode: 'existing' });
    assert.equal(back.error, undefined);
    assert.equal(back.replacedSocketId, null);
    assert.equal(back.user.displayName, 'Alice');
  });

  it('rejects reserved username "admin"', () => {
    const res = addUser({ id: 's1', name: 'Admin', room: 'general', mode: 'new' });
    assert.ok(res.error);
  });

  it('allows an existing socket to switch rooms cleanly', () => {
    addUser({ id: 's1', name: 'Alice', room: 'general', mode: 'new' });
    const moved = addUser({ id: 's1', name: 'Alice', room: 'design', mode: 'existing' });
    assert.equal(moved.error, undefined);
    assert.equal(getUsersInRoom('general').length, 0);
    assert.equal(getUsersInRoom('design').length, 1);
  });

  it('lists active rooms and known users accurately', () => {
    addUser({ id: 's1', name: 'Alice', room: 'tech', mode: 'new' });
    addUser({ id: 's2', name: 'Bob', room: 'general', mode: 'new' });
    addUser({ id: 's3', name: 'Cara', room: 'general', mode: 'new' });
    removeUser('s1');

    assert.deepEqual(getRooms(), [{ room: 'general', count: 2 }]);

    const known = getKnownUsers();
    assert.equal(known.length, 3);
    const alice = known.find((u) => u.name === 'alice');
    assert.equal(alice.online, false);
    assert.equal(alice.lastRoom, 'tech');
  });
});
