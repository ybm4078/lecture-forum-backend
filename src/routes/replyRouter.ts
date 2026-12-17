import Router from "express";
import replyController from "../controllers/replyController.ts";
import { authenticate } from "../middlewares/auth.ts";
import { validate } from "../middlewares/validate.ts";
import { createReplySchema } from "../schemas/reply/createReply.ts";

const router = Router();

router.get("/",replyController.getReplyList);
router.post("/:postId", authenticate, validate(createReplySchema), replyController.createReply);
router.patch("/", replyController.updateReply);
router.delete("/", replyController.deleteReply);

export default router;