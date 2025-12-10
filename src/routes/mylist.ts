import { Router } from 'express';
import { addToMyList, removeFromMyList, listMyItems } from '../controllers/mylistController';

const router = Router();

router.post('/', addToMyList);
router.delete('/:contentId', removeFromMyList);
router.get('/', listMyItems);

export default router;
