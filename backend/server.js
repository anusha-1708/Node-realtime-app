import app from './src/app.js';
import dotenv from 'dotenv';

dotenv.config();
const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(PORT, () => {
   console.log(`Server is running at http://localhost:${PORT}`);
  console.log(`API Docs available at http://localhost:${PORT}/docs`);
});