import Router from "express";
import adminNoticeController from "../../controllers/admin/adminNoticeController.ts";
import { validate } from "../../middlewares/validate.ts";
import { noticeSchema } from "../../schemas/notice/notice.ts";

const router = Router();

router.post("/", validate(noticeSchema),adminNoticeController.createNotice);
router.patch("/:id",validate(noticeSchema),adminNoticeController.updateNotice)
router.delete("/:id", adminNoticeController.deleteNotice);

export default router;