import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.ts";
import inquiryService from "../services/inquiryService.ts";
import {
    InquiryCreateInput,
    InquiryUpdateInput,
    InquiryWhereUniqueInput,
} from "../generated/prisma/models/Inquiry.ts";

const getInquiryList = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = user.id

        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;

        const result = await inquiryService.getInquiryList(userId, page, size);
        res.status(200).json({
            message: "1:1문의 목록 조회가 완료되었습니다.",
            data: result,
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "1:1문의 목록 조회 중 서버 오류가 발생되었습니다.",
        });
    }
};

const getInquiry = async (req: AuthRequest<{ inquiryId:string }>, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = user.id;

        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(inquiryId)) {
            res.status(400).json({
                message: "유효하지 않은 문의 ID 입니다.",
            });
            return;
        }

        const result = await inquiryService.getInquiry(userId, inquiryId);
        res.status(200).json({
            message: "1:1 문의 조회가 완료되었습니다.",
            data: result,
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "1:1 문의 조회가 서버 오류로 실패 되었습니다.",
        });
    }
};

const createInquiry = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = user.id;

        const input: InquiryCreateInput = {
            user: { connect: { id: userId } },
            ...req.body,
        };

        const result = await inquiryService.createInquiry(input);
        res.status(200).json({
            message: "1:1 문의 생성이 완료되었습니다.",
            data: result,
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "1:1문의 중 서버 오류가 발생되었습니다." });
    }
}

const updateInquiry = async (req: AuthRequest<{ inquiryId:string }>, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = user.id;

        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(inquiryId)) {
            res.status(400).json({
                message: "유효하지 않은 문의 ID 입니다.",
            });
            return;
        }

        // 기존 정보를 조회해서 조건에 맞으면 통과, 아니면 실패
        const inquiry = await inquiryService.getInquiry(userId, inquiryId);
        if (!inquiry || inquiry.deletedAt || inquiry.userId !== userId || inquiry.answer) {
            return res.status(403).json({
                message: "1:1 문의를 수정할 권한이 없습니다.",
            });
        }

        const input: InquiryUpdateInput = {
            ...req.body,
        };

        const where: InquiryWhereUniqueInput = {
            id: inquiryId,
            userId: userId,
        };

        const result = await inquiryService.updateInquiry(input, where);
        res.status(200).json({
            message: "1:1 문의 수정이 완료되었습니다.",
            data: result,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "1:1문의 중 서버 오류가 발생되었습니다." });
    }
}

const deleteInquiry = async (req: AuthRequest<{ inquiryId:string }>, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = user.id;

        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(inquiryId)) {
            res.status(400).json({
                message: "유효하지 않은 문의 ID 입니다.",
            });
            return;
        }

        // 기존 정보를 조회해서 조건에 맞으면 통과, 아니면 실패
        const inquiry = await inquiryService.getInquiry(userId, inquiryId);
        if (!inquiry || inquiry.deletedAt || inquiry.userId !== userId || inquiry.answer) {
            return res.status(403).json({
                message: "1:1 문의를 삭제할 권한이 없습니다.",
            });
        }

        const input: InquiryUpdateInput = {
            deletedAt: new Date(),
        };

        const where: InquiryWhereUniqueInput = {
            id: inquiryId,
            userId: userId,
        };

        const result = await inquiryService.updateInquiry(input, where);
        res.status(200).json({
            message: "1:1 문의 삭제가 완료되었습니다.",
            data: result,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "1:1문의 중 서버 오류가 발생되었습니다." });
    }
};

export default {
    getInquiryList,
    getInquiry,
    createInquiry,
    updateInquiry,
    deleteInquiry,
};

