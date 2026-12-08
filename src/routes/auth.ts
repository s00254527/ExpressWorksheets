import {Router} from 'express';
import { validate } from '../middleware/validate.middleware';
import { loginZSchema, registerZSchema } from '../models/users';
import { AuthController } from '../controllers/auth';
import { authenticateJWT } from '../middleware/auth.middleware';


//router and the auth controller are created here. 
const router = Router();
const authController = new AuthController();


router.post('/register',validate(registerZSchema),authController.register);
router.post('/login',validate(loginZSchema),authController.login);
router.get('/me',authenticateJWT,authController.me);
//adding the logout route
router.post('/logout',authenticateJWT,authController.logout);
//adding the refresh route 
router.post('/refresh',authController.refresh);


export default router;