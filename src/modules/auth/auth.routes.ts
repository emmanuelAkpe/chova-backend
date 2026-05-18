import { Router } from "express";
import { validate } from "../../middleware/validate";
import { registerSchema, loginSchema } from "./auth.schemas";
import * as authController from "./auth.controller";

const router = Router();

router.post("/register", validate(registerSchema), authController.registerOperator);
router.post("/login", validate(loginSchema), authController.loginOperator);

export default router;
