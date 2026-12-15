import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/angular_products';

app.use(cors());
app.use(express.json());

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
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  },
);

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

app.get('/api/products', async (_req, res) => {
  try {
    const items = await Product.find().sort({ createdAt: -1 });
    res.json(items.map((item) => item.toJSON()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Hiba a termékek lekérésekor' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, type, brand, serialNumber, date } = req.body;
    const created = await Product.create({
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

    const updated = await Product.findByIdAndUpdate(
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
    const deleted = await Product.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'A termék nem található' });
    }

    return res.json({ deleted: true, id });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: 'Hiba a termék törlésekor' });
  }
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB csatlakozva');
    app.listen(PORT, () => {
      console.log(`API szerver fut: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB kapcsolódási hiba:', err);
  });