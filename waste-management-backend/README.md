# Waste Management App Backend

This is the backend part of the Waste Management App, built using Node.js and Express. The backend provides a RESTful API for managing user authentication and waste collection data.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [License](#license)

## Features

- User authentication with JWT
- Secure password storage with bcrypt
- API endpoints for managing collections

## Technology Stack

- Node.js: JavaScript runtime
- Express: Web framework for Node.js
- MySQL: Relational database
- JWT: For authentication
- bcryptjs: For hashing passwords

## Installation

### Prerequisites

- Node.js (v14 or later)
- npm 
- MySQL with xampp

### Steps

1. Clone the repository:
   git clone https://gitlab.labranet.jamk.fi/AE9981/frontend-backend-assignment.git
   cd waste-management-backend

2. Install dependencies
   npm install

3. Setup Database
   Create a MySQL database named waste_app
   Import waste_app sql file for database structure 
   Configure the database connection in the .env file

4.Running the Application
  npm start
  The API will be available at http://localhost:8080

5. Dependencies
    bcrypt
    bcryptjs
    body-parser
    cookie-session
    cors
    dotenv
    express
    jsonwebtoken
    mysql
    mysql2
    nodemon
    react-npm-encrypt-decrypt
    sequelize

## Environment Variables
   Create a .env file in the root directory and add the following:
   
   DATABASE=waste_app
   DATABASE_host=localhost
   DATABASE_user=root
   DATABASE_password=
   JWT_SECRET_KEY=your_jwt_secret

## API Endpoints

   Authentication
   post '/Login'

   Users
   post '/adduser'
   delete '/deleteuser/:id'
   put '/changepass/:email/password'
   get '/userlist'

   Waste Collection
   post '/addWasteItem'
   delete '/deleteWasteItem/:id'
   get '/searchWasteItem/:requestId/:userid'
   get '/wastelist'
   patch '/modifyWasteItem'

   Waste collection pickup schedule 
   post '/addwastepickup'
   get '/notification/:userid'

   User feedback for waste collection pickup
   post '/Feedback'
   get '/Feedbacklist'
   delete '/deletefeedback/:id'

   Register pickup service providers
   post '/addservicepro'
   
## Project Structure

waste-management-backend/
├── node_modules/
├── routes/
│   |
│   ├── userRoutes.js   
│   
│   
├── .env
|── index.js
├── package-lock.json
├── package.json
├── README.md

## License

This project is licensed under the MIT License.
   
   
   
   

