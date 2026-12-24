import Router from "express";
import replyController from "../controllers/replyController.ts";
import { authenticate } from "../middlewares/auth.ts";
import { validate } from "../middlewares/validate.ts";
import { replySchema } from "../schemas/reply/replySchemas.ts";

const router = Router();

router.get("/mypage",authenticate,replyController.myPageGetReplyList)
router.get("/:postId",authenticate, replyController.getReplyList);
router.post("/:postId", authenticate, validate(replySchema), replyController.createReply);
router.patch("/:replyId", authenticate, validate(replySchema), replyController.updateReply);
router.delete("/:replyId", authenticate, replyController.deleteReply);

export default router;