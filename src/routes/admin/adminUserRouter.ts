import { Router } from "express";
import adminUserController from "../../controllers/admin/adminUserController.ts";
import { validate } from "../../middlewares/validate.ts";
import { adminCreateUserSchema } from "../../schemas/user/adminCreateUser.ts";

const router = Router();

router.get("/:id",adminUserController.getUserById)
router.post("/create",validate(adminCreateUserSchema), adminUserController.createUser);
router.patch("/:id",adminUserController.updateUser);
router.delete("/:id",adminUserController.deleteUser);

export default router;