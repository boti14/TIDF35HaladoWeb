import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import mongoose from 'mongoose';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json());

// 1. MongoDB kapcsolat
const mongoUri = process.env['MONGODB_URI'] || 'mongodb://127.0.0.1:27017/angular_products';

mongoose
  .connect(mongoUri)
  .then(() => console.log('MongoDB csatlakozva'))
  .catch((err) => console.error('MongoDB kapcsolódási hiba:', err));

// 2. Mongoose séma és modell
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    serialNumber: { type: Number, required: true },
    date: { type: Date, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret['id'] = String(ret['_id']);
        delete ret['_id'];
        return ret;
      },
    },
  },
);

const ProductModel = mongoose.models['Product'] || mongoose.model('Product', productSchema);

// 3. REST API végpontok (az SSR handler ELŐTT!)
app.get('/api/products', async (_req, res) => {
  try {
    const products = await ProductModel.find().sort({ createdAt: -1 });
    res.json(products.map((p) => p.toJSON()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Hiba a termékek lekérésekor' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, type, brand, serialNumber, date } = req.body;
    const created = await ProductModel.create({
      name,
      type,
      brand,
      serialNumber: Number(serialNumber),
      date: new Date(date),
    });
    res.status(201).json(created.toJSON());
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Hiba a termék létrehozásakor' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, brand, serialNumber, date } = req.body;

    const updated = await ProductModel.findByIdAndUpdate(
      id,
      {
        name,
        type,
        brand,
        serialNumber: Number(serialNumber),
        date: new Date(date),
      },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({ message: 'A termék nem található' });
    }

    return res.json(updated.toJSON());
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: 'Hiba a termék frissítésekor' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ProductModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'A termék nem található' });
    }

    return res.json({ deleted: true, id });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: 'Hiba a termék törlésekor' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);