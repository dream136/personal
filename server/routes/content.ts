import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyToken } from './auth.js';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();
const DATA_DIR = path.join(__dirname, '../../data');

// Valid content types
const VALID_TYPES = ['awards', 'stats', 'projects', 'gallery', 'skills'];

// Get all items of a type
router.get('/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: 'Invalid content type' });
    }

    const filePath = path.join(DATA_DIR, `${type}.json`);
    const data = await fs.readFile(filePath, 'utf-8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Read error:', error);
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// Update entire list
router.put('/:type', verifyToken, async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: 'Invalid content type' });
    }

    const filePath = path.join(DATA_DIR, `${type}.json`);
    await fs.writeFile(filePath, JSON.stringify(req.body, null, 2));
    res.json({ success: true, data: req.body });
  } catch (error) {
    console.error('Write error:', error);
    res.status(500).json({ error: 'Failed to write data' });
  }
});

// Add single item
router.post('/:type', verifyToken, async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: 'Invalid content type' });
    }

    const filePath = path.join(DATA_DIR, `${type}.json`);
    const data = JSON.parse(await fs.readFile(filePath, 'utf-8'));

    const newItem = {
      id: `${type.slice(0, -1)}-${uuidv4().slice(0, 8)}`,
      ...req.body
    };

    data.items.push(newItem);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    res.json({ success: true, data: newItem });
  } catch (error) {
    console.error('Add error:', error);
    res.status(500).json({ error: 'Failed to add item' });
  }
});

// Update single item
router.put('/:type/:id', verifyToken, async (req: Request, res: Response) => {
  try {
    const { type, id } = req.params;

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: 'Invalid content type' });
    }

    const filePath = path.join(DATA_DIR, `${type}.json`);
    const data = JSON.parse(await fs.readFile(filePath, 'utf-8'));

    const index = data.items.findIndex((item: any) => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Item not found' });
    }

    data.items[index] = { ...data.items[index], ...req.body };
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    res.json({ success: true, data: data.items[index] });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// Delete single item
router.delete('/:type/:id', verifyToken, async (req: Request, res: Response) => {
  try {
    const { type, id } = req.params;

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: 'Invalid content type' });
    }

    const filePath = path.join(DATA_DIR, `${type}.json`);
    const data = JSON.parse(await fs.readFile(filePath, 'utf-8'));

    const index = data.items.findIndex((item: any) => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Item not found' });
    }

    data.items.splice(index, 1);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

export default router;