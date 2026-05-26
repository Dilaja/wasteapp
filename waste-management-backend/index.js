const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const mysql = require('mysql2');
const dotenv = require('dotenv');
const cors= require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
dotenv.config({path: './.env'});
const SECRET_KEY = process.env.JWT_SECRET_KEY;
const db=mysql.createConnection({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE
});

db.connect((err) => {
  if (err) {
  console.log('err');
}else{
  console.log('MYSql Connected');
}
});

/**************************************User Registration***********************************/
app.post('/Register', (req, res) => {
  // Extract user input
  const { username, address, phoneno, password, email,status } = req.body;

  // Hash the password
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      return res.status(500).json({ error: "Error hashing password" });
    }
    // Insert user data into the database
    const sql = "INSERT INTO userlogin (username, address, phoneno, password, email,status) VALUES (?, ?, ?, ?, ?,?)";
    const values = [username, address, phoneno, hashedPassword, email,status];
    console.log('Values:', values);
    
    db.query(sql, values, (err, data) => {
      if (err) {
        console.log('Data:', data);
        return res.status(500).json({ error: "Error inserting user data" });
      }
      console.log('Data:', data);
      return res.status(200).json({ success: "User registered successfully" });
    });
  });
});

/***************************************End user registration********************************/

/************************************Add User***************************************/
app.post('/adduser', (req, res) => {
  // Extract user input
  const { username, address, phoneno, password, email,status } = req.body;

  // Hash the password
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      return res.status(500).json({ error: "Error hashing password" });
    }
  // Insert user data into the database  
    const sql = "INSERT INTO userlogin (username, address, phoneno, password, email,status) VALUES (?, ?, ?, ?, ?,?)";
    const values = [username, address, phoneno, hashedPassword, email,status];
    console.log('Values:', values);
    
    db.query(sql, values, (err, data) => {
      if (err) {
        console.log('Data:', data);
        return res.status(500).json({ error: "Error inserting user data" });
      }
      console.log('Data:', data);
      return res.status(200).json({ success: "User registered successfully" });
    });
  });
});
/*************************************End Add User*********************************/

/*****************************************User Login******************************/

app.post('/Login', (req, res) => {
  const { email, password } = req.body;
  //select userlogin details from userlogin
  const sql = "SELECT * FROM userlogin WHERE email = ?";
  db.query(sql, [email], (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error" });
    }
    if (data.length > 0) {
      const user = data[0];
      //compair bycript current password with entered password
      bcrypt.compare(password, user.password, (bcryptErr, result) => {
        if (bcryptErr) {
          return res.status(500).json({ error: "Error comparing passwords" });
        }
        if (result) {
          console.log('Login successful:', user);
          const { password, ...userWithoutPassword } = user;
          //Assign JWT
          const token = jwt.sign({ id: user.userid, email: user.email }, SECRET_KEY, { expiresIn: '1h' });

          return res.status(200).json({ success: "Login successfulhgj", user: userWithoutPassword, token });
          
        } else {
          console.log('Incorrect password');
          return res.status(401).json({ error: "Incorrect password" });
        }
      });
    } else {
      console.log('User not found');
      return res.status(404).json({ error: "User not found" });n
    }
  });
});

/******************************************End User Login*******************************/

/****************************************************User List********************************/

app.get('/userlist', (req, res) => {
  //select data from userlogn
  const query = 'SELECT * FROM userlogin';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error searching waste item:', err);
      return res.status(500).json({ message: 'Error user data' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'user not found' });
    }
    res.json(results);
  });
});

/************************************End user list******************************************/

/************************************* Delete user*************************************/ 

app.delete('/deleteuser/:id', (req, res) => {
  const userid = req.params.id;
  // Delete user from table
  const query = 'DELETE FROM userlogin  WHERE userid = ?';
  db.query(query, [userid], (err, result) => {
    if (err) {
      console.error('Error deleting user:', err);
      return res.status(500).json({ message: 'Error deleting user' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ message: 'User deleted successfully' });
  });
});

/***************************Add collect waste item**************************/
app.post('/addWasteItem', (req, res) => {
  const { requestId,userId, item, weight, paddress} = req.body;

  if ( !item || !weight) {
      return res.status(400).json({ message: 'item name, and weight are required' });
  }

  const date = new Date(); // Get the current date
// Insert user data into the database
  const query = `INSERT INTO  wastecollection (requestId, userId, wastetype, weight,reqdate,pickupaddress) VALUES (?, ?, ?, ?, ?,?)`;
  db.query(query, [requestId, userId, item, weight,date,paddress], (err, results) =>{
      if (err) {
          return res.status(500).json({ message: 'Error adding waste item', error: err.message });
      }
      console.log('Data:', results);
      res.status(201).json({ message: 'Waste item added successfully', id: results.insertId });
  });
});

/***************************************End Add waste items***********************************/

/************************************* Delete waste item*************************************/ 
app.delete('/deleteWasteItem/:id', (req, res) => {
  const itemId = req.params.id;
  // Delete waste item from table
  const query = 'DELETE FROM wastecollection  WHERE Wid = ?';
  db.query(query, [itemId], (err, result) => {
    if (err) {
      console.error('Error deleting waste item:', err);
      return res.status(500).json({ message: 'Error deleting waste item' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Waste item not found' });
    }
    res.json({ message: 'Waste item deleted successfully' });
  });
});
/************************************* End Delete waste item*************************************/

/************************************Search waste items According requestid**********************/
app.get('/searchWasteItem/:requestId/:userid', (req, res) => {
  const {requestId,userid} = req.params;
  
  //select a list of waste items particular requestid and userid
  const query = 'SELECT * FROM wastecollection WHERE requestid = ? and userid = ?';
  db.query(query, [requestId,userid], (err, results) => {
    if (err) {
      console.error('Error searching waste item:', err);
      return res.status(500).json({ message: 'Error searching waste item' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Waste item not found' });
    }
    res.json(results);
  });
});

/******************************************End search waste item*********************************/

// the PATCH endpoint for modifying the waste item quantity
app.patch('/modifyWasteItem', (req, res) => {
  const { requestId, WId, newQuantity } = req.body;

  if (!requestId || !WId || newQuantity == null) {
    return res.status(400).json({ message: 'Invalid input data' });
  }
  // Update the waste item quantity in the database
  const query = 'UPDATE wastecollection SET weight = ? WHERE requestid = ? AND Wid = ?';
  
  db.query(query, [newQuantity, requestId, WId], (err, result) => {
    if (err) {
      console.error('Error updating waste item quantity:', err);
      return res.status(500).json({ message: 'Error updating waste item quantity' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Waste item not found' });
    }

    res.json({ message: 'Waste item quantity updated successfully' });
  });
});

/*****************************Waste request item list**************************/

app.get('/wastelist', (req, res) => {
  //select list data from wastecollection
  const query = 'SELECT * FROM wastecollection ';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error searching waste item:', err);
      return res.status(500).json({ message: 'Error waste collection data' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Waste collection not found' });
    }
    res.json(results);
  });
});

/*********************************End waste item list**************************/

/************************************Notifications**********************/

app.get('/notification/:userid', (req, res) => {
  const {userid} = req.params;
 //select waste pickup schedule for user
  const query = 'SELECT * FROM wastecollectionassign  WHERE userid = ?';
  db.query(query, [userid], (err, results) => {
    if (err) {
      console.error('Error searching waste item:', err);
      return res.status(500).json({ message: 'Error waste pickup data' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Waste schedule not found' });
    }
    res.json(results);
  });
});

/************************************End Notifications**********************/

/************************************Service provider details**********************/

app.get('/pickupdetails', (req, res) => {
  //select pickup provider(s) list 
  const query = 'SELECT * FROM serviceprovider';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error searching waste item:', err);
      return res.status(500).json({ message: 'Error pickup provider data' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Pickup provider not found' });
    }
    res.json(results);
  });
});

/************************************End Notifications**********************/

/************************************Add user feedback**********************************************/
app.post('/Feedback', (req, res) => {
  // Extract user input
  const { userid, feedbackdate, message, rating } = req.body;
  // Insert user data into the database
  const sql = "INSERT INTO userfeedback   ( userid, feedbackdate, message, rating) VALUES (?, ?, ?, ?)";
  const values = [ userid, feedbackdate, message, rating];
    console.log('Values:', values);
    
    db.query(sql, values, (err, data) => {
      if (err) {
        console.log('Data:', data);
        return res.status(500).json({ error: "Error inserting your feedback" });
      }
      console.log('Data:', data);
      return res.status(200).json({ success: "Thank you for your feedback!" });
    });
});

/******************************************End Add user feedback************************************/

/*******************Feedback List*******************/

app.get('/Feedbacklist', (req, res) => {
  //select list data from userfeedback
  const query = 'SELECT * FROM userfeedback';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error searching feedback:', err);
      return res.status(500).json({ message: 'Error user feedback' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Pickup persons not found' });
    }
    res.json(results);
  });
});

/*******************End Feedback List*******************/

app.delete('/deletefeedback/:id', (req, res) => {
  const Fdid = req.params.id;
  //delete userfeedback
  const query = 'DELETE FROM userfeedback  WHERE userfeedbackid = ?';
  db.query(query, [Fdid], (err, result) => {
    if (err) {
      console.error('Error deleting Feedback:', err);
      return res.status(500).json({ message: 'Error deleting Feedback' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Feed back not Found' });
    }
    res.json({ message: 'Feed back item deleted successfully' });
  });
});



/******************************************User Change Password*************************/
app.put('/changepass/:email/password', (req, res) => {
const email = req.params.email; 
const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current and new password are required' });
    }

    try {
        // Retrieve current password hash from the database
        db.query('SELECT * FROM userlogin WHERE email = ?', [email],  (error, results) => {
            if (error) {
                console.error('Invalid user:', error);
                return res.status(500).json({ message: 'Invalid user' });
            }
            if (results.length === 0) {
                return res.status(404).json({ message: 'User not found' });
            }
            const user = results[0];
            console.log(user);

            // Compare current password 
            bcrypt.compare(currentPassword, user.password, (bcryptErr, isMatch) => {
              if (bcryptErr) {
                  console.error('Error comparing passwords:', bcryptErr);
                  return res.status(500).json({ message: 'Error comparing passwords' });
              }
              if (!isMatch) {
                  return res.status(400).json({ message: 'Incorrect current password' });
              }

            // Hash the new password
            bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
              if (err) {
                return res.status(500).json({ error: "Error hashing password" });
              }
           
            // Update the password in the database
            db.query('UPDATE userlogin SET password = ? WHERE email = ?', [hashedPassword, email], (error, results) => {
                if (error) {
                    console.error('Error updating password:', error);
                    console.log('Hashed Password:', hashedPassword);
                    return res.status(501).json({ message: 'Error updating password' });
                }
                res.json({ message: 'Password updated successfully' });
              });
          });
        });
      });
} 
catch (error)
 {
  console.error('Unexpected error:', error);
  res.status(500).json({ message: 'Unexpected error occurred' });
}
});

/******************************************End User Change Password*************************/


/******************************************Delete User using email**************************************/

app.delete('/users/:email', (req, res) => {
  const email = req.params.email;
  db.query('DELETE FROM userlogin WHERE email = ?', email, (error, results) => {
      if (error) {
          console.error('Error deleting user:', error);
          res.status(500).json({ message: 'Error deleting user' });
      } else {
          res.json({ message: 'User deleted successfully' });
      }
  });
});
/**************************************End Delete user by email**************************************/

/*********************************Register Service providers***************************/
app.post('/addservicepro', (req, res) => {
  const {sname ,cno,sarea,vno} = req.body;
  // Check if service provider name already exists
  db.query('select providername from serviceprovider where providername=?',[sname],async (error,results)=>{
    if (error) {
      return res.status(500).json(error);
      }
    
    if(results.length > 0)
    {
        return res.status(400).json({
        message: 'Service Provider Name already exists'
        })
    }
   //insert service provider details into daabase 
  const query = `INSERT INTO  serviceprovider (providername, contactno, servicearea, vehicleno) VALUES (?, ?, ?, ?)`;
  db.query(query, [sname ,cno,sarea,vno], (err, results) =>{
      if (err) {
          return res.status(500).json({ message: 'Error adding Service Provider', error: err.message });
      }
      console.log('Data:', results);
      res.status(201).json({ message: 'Service provider added successfully', id: results.insertId });
  });
});
});
/******************************End Service provider registration**********************************/

/*********************************Add pickup schedule***************************************/
app.post('/addwastepickup', (req, res) => {
  const {collector,reqid,serviceprovider,adate,cdate,status} = req.body;
  //select existing pickup schedule data in particular requiestid
  db.query('select requiestid from wastecollectionassign where requiestid=?',[reqid],async (error,results)=>{
    if (error) {
      return res.status(500).json(error);
      }
    
    if(results.length > 0)
    {
        return res.status(400).json({
        message: 'Already assign pickup schedule'
        })
    }
    //insert pickup schedule details into daabase
  const query = `INSERT INTO  wastecollectionassign (userid,requiestid,servicepoviderid,assigndate,collectiondate,collectionstatus) VALUES (?, ?, ?, ?,?,?)`;
  db.query(query, [collector,reqid,serviceprovider,adate,cdate,status], (err, results) =>{
      if (err) {
          return res.status(500).json({ message: 'Error adding pickup schedule', error: err.message });
      }
      console.log('Data:', results);
      res.status(201).json({ message: 'Pickup schedule added successfully', id: results.insertId });
  });
});
});
/******************************End pickup schedule data********************************************/

app.listen(8080, () => {
  console.log('app listening on port 8080!');
});