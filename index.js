//require('dotenv').config({ path: '../gateway/.env' });
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectToMongo } = require('./config/db');
const loginRoutes = require('./routes/login');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', loginRoutes);

const PORT = process.env.PORT_AUTH || 3008;

connectToMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`Microservicio de auth corriendo en el puerto ${PORT}`);
  });
});

