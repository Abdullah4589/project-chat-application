const express = require('express');
const { getRooms, getKnownUsers } = require('./users');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is up and running.' });
});

router.get('/rooms', (req, res) => {
  res.status(200).json({ rooms: getRooms() });
});

router.get('/users', (req, res) => {
  res.status(200).json({ users: getKnownUsers() });
});

module.exports = router;
