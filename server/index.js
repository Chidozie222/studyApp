const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Topic = require('./models/Topic');
const Question = require('./models/Question');
const { generateExplanation, generateQuestions } = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Main route
app.get('/', (req, res) => {
  res.send('AI Study App API is running');
});

// 1. Generate Topic
app.post('/api/topic', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ error: 'Topic is required' });

    // Check if topic exists
    let existingTopic = await Topic.findOne({ title: { $regex: new RegExp(`^${topic}$`, 'i') } });
    if (existingTopic) {
      return res.json(existingTopic);
    }

    // Generate explanation
    const explanation = await generateExplanation(topic);
    
    const newTopic = new Topic({
      title: topic,
      explanation
    });

    await newTopic.save();
    res.status(201).json(newTopic);
  } catch (error) {
    console.error('Error generating topic:', error);
    res.status(500).json({ error: 'Failed to generate topic' });
  }
});

// 2. Get Topic
app.get('/api/topic/:id', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });
    res.json(topic);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 3. Generate Questions (On-Demand)
app.post('/api/questions/generate', async (req, res) => {
  try {
    const { topicId, count = 10 } = req.body;
    const topic = await Topic.findById(topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    const aiQuestions = await generateQuestions(topic.title, count);
    
    const questionsToSave = aiQuestions.map(q => ({
      ...q,
      topicId
    }));

    const savedQuestions = await Question.insertMany(questionsToSave);
    res.status(201).json(savedQuestions);
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

// 4. Get Questions
app.get('/api/questions/:topicId', async (req, res) => {
  try {
    const questions = await Question.find({ topicId: req.params.topicId });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('Could not connect to MongoDB', err));
