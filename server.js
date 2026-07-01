const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://243115104113_db_user:OpKxWxO7Qm71eyDm@cluster0.jdqph4m.mongodb.net/?appName=Cluster0';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

let client;
let db;

async function connectToMongo() {
  if (db) {
    return db;
  }

  try {
    client = await MongoClient.connect(mongoUri);
    db = client.db('campusconnect');
    console.log('Connected to MongoDB');
    return db;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return null;
  }
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

app.post('/register', async (req, res) => {
  const { name, dept, email, phone, event } = req.body || {};

  if (!name || !dept || !email || !phone || !event) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  const database = await connectToMongo();
  if (!database) {
    return res.status(503).json({
      success: false,
      message: 'Registration service is currently unavailable. Please configure MongoDB.'
    });
  }

  const registration = {
    name,
    dept,
    email,
    phone,
    event,
    createdAt: new Date()
  };

  const result = await database.collection('registrations').insertOne(registration);

  res.status(201).json({
    success: true,
    message: 'Registration saved successfully.',
    registration: { ...registration, _id: result.insertedId }
  });
});

app.post('/club-request', async (req, res) => {
  const { name, department, year, email, message, clubName } = req.body || {};

  if (!name || !department || !year || !email || !clubName) {
    return res.status(400).json({ success: false, message: 'All club request fields are required.' });
  }

  const database = await connectToMongo();
  if (!database) {
    return res.status(503).json({ success: false, message: 'Club request service is currently unavailable.' });
  }

  const clubRequestDoc = {
    name,
    department,
    year,
    email,
    message: message || '',
    clubName,
    createdAt: new Date()
  };

  const result = await database.collection('clubRequests').insertOne(clubRequestDoc);

  res.status(201).json({
    success: true,
    message: 'Request Sent Successfully',
    request: { ...clubRequestDoc, _id: result.insertedId }
  });
});

app.post('/join-request', async (req, res) => {
  const { name, department, skills, email, message, projectTitle } = req.body || {};

  if (!name || !department || !skills || !email || !message || !projectTitle) {
    return res.status(400).json({ success: false, message: 'All join request fields are required.' });
  }

  const database = await connectToMongo();
  if (!database) {
    return res.status(503).json({ success: false, message: 'Join request service is currently unavailable.' });
  }

  const requestDoc = {
    name,
    department,
    skills,
    email,
    message,
    projectTitle,
    createdAt: new Date()
  };

  const result = await database.collection('requests').insertOne(requestDoc);

  res.status(201).json({
    success: true,
    message: 'Request Sent Successfully',
    request: { ...requestDoc, _id: result.insertedId }
  });
});

app.get('/registrations', async (req, res) => {
  const database = await connectToMongo();
  if (!database) {
    return res.status(503).json({ success: false, message: 'Registration service is currently unavailable.' });
  }

  const registrations = await database.collection('registrations').find({}).sort({ createdAt: -1 }).toArray();
  res.json(registrations);
});

app.get('/club-requests', async (req, res) => {
  const database = await connectToMongo();
  if (!database) {
    return res.status(503).json({ success: false, message: 'Club request service is currently unavailable.' });
  }

  const requests = await database.collection('clubRequests').find({}).sort({ createdAt: -1 }).toArray();
  res.json(requests);
});

app.get('/requests', async (req, res) => {
  const database = await connectToMongo();
  if (!database) {
    return res.status(503).json({ success: false, message: 'Request service is currently unavailable.' });
  }

  const requests = await database.collection('requests').find({}).sort({ createdAt: -1 }).toArray();
  res.json(requests);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Campus Connect server is running.' });
});

app.listen(port, () => {
  console.log(`Campus Connect running at http://localhost:${port}`);
});
