import express, { Response as ExResponse, Request as ExRequest, NextFunction } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './generated/swagger.json' assert { type: 'json' };
import { ValidateError } from 'tsoa';
const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use((err: unknown, req: ExRequest, res: ExResponse, next: NextFunction): void => {
  if (err instanceof ValidateError) {
    console.warn(`Caught Validation Error for ${req.path}:`, err.fields);
    res.status(422).json({
      message: 'Validation Failed',
      details: err?.fields,
    });
    return;
  }
  
  if (err instanceof Error) {
    res.status(500).json({
      message: 'Internal Server Error',
    });
    return;
  }

  next();
});

export default app;