import Router from "express";
import categoryController from "../controllers/categoryController.ts";

const router = Router();

router.get("/", categoryController.getCategoryList);

export default router;