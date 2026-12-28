import { Response } from "express";
import { AuthRequest } from "../../middlewares/auth.ts";
import noticeService from "../../services/noticeService.ts";
import { NoticeCreateInput, NoticeUpdateInput } from "../../generated/prisma/models/Notice.ts";
import { NoticeInputType } from "../../schemas/notice/notice.ts";
import { PrismaClientKnownRequestError } from "../../generated/prisma/internal/prismaNamespace.ts";

const createNotice = async (req: AuthRequest, res: Response) => {
    try {
        const input: NoticeInputType = req.body; // req.body 안에 존재하는 내용을 input 변수에 담았고
        const data: NoticeCreateInput = input; // 그 input을 가지고, prisma.create를 할 때 넣을 데이터 타입으로 변경

        const result = await noticeService.createNotice(data);
        res.status(200).json({
            message: "공지사항 등록이 완료되었습니다.",
            data: result,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "공지사항 목록 생성 중 서버 에러가 발생되었습니다.",
        });
    }
};

const updateNotice = async (req: AuthRequest<{id:string}>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "게시글 ID가 잘못되었습니다.",
            });
            return;
        }
        const input: NoticeInputType = req.body;
        const data: NoticeUpdateInput = input;

        const result = await noticeService.updateNotice(id,data);
        res.status(200).json({
            message: "공지사항 수정이 완료되었습니다.",
            data: result,
        });
    } catch (error) {
        if (error instanceof PrismaClientKnownRequestError) {
            if (error.code === "P2025") {
                return res.status(404).json({
                    message: "존재하지 않는 공지사항입니다.",
                });
            }
        }
        res.status(500).json({ message: "공지사항 수정 중 서버 오류가 발생되었습니다." });

    }
};

const deleteNotice = async (req: AuthRequest<{id:string}>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "조회할 공지사항 ID가 잘못되었습니다.",
            });
            return;
        }
        const result = await noticeService.deleteNotice(id);
        res.status(200).json({
            message: "공지사항 삭제가 완료되었습니다.",
            data: result,
        });
    } catch (error) {
        if (error instanceof PrismaClientKnownRequestError) {
            if (error.code === "P2025") {
                return res.status(404).json({
                    message: "존재하지 않는 공지사항입니다.",
                });
            }
        }
        res.status(500).json({ message: "공지사항 삭제 중 서버 오류가 발생되었습니다." });
    }
};

export default {
    createNotice,
    updateNotice,
    deleteNotice,
};