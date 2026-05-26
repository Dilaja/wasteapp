const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/userlist', userController.getAllUsers);
router.post('/adduser', userController.addUser);
router.put('/user/:id', userController.updateUser);
router.delete('/deleteuser/:id', userController.deleteUser);

module.exports = router;
