import { Request,Response } from "express";
import inquiryService from "../../services/inquiryService.ts";
import { InquiryAnswerInputType } from "../../schemas/inquiry/inquiryAnswer.ts";
import {
    InquiryUpdateInput,
    InquiryWhereUniqueInput,
} from "../../generated/prisma/models/Inquiry.ts";
import { PrismaClientKnownRequestError } from "../../generated/prisma/internal/prismaNamespace.ts";

const getInquiryList = async (req: Request, res: Response)=> {
    try {
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;
        const result = await inquiryService.getInquiryList(page, size);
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
}

const getInquiry = async (req: Request<{ inquiryId:string }>, res: Response) => {
    try {
        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(inquiryId)) {
            res.status(400).json({
                message: "유효하지 않은 문의 ID 입니다.",
            });
            return;
        }
        const result = await inquiryService.getInquiry(inquiryId);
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

const InquiryAnswer = async (req: Request<{ inquiryId: string }>, res: Response) => {
    try {
        const { answer }: InquiryAnswerInputType = req.body;
        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(inquiryId)) {
            res.status(400).json({
                message: "유효하지 않은 문의 ID 입니다.",
            });
            return;
        }
        const input: InquiryUpdateInput = {
            answer,
            answeredAt: new Date(),
        };

        const where: InquiryWhereUniqueInput = {
            id: inquiryId,
        };

        const result = await inquiryService.updateInquiry(input, where);
        res.status(200).json({
            message: "1:1 문의 답변 등록이 완료되었습니다.",
            data: result,
        });

    } catch (error) {
        if (error instanceof PrismaClientKnownRequestError) {
            if (error.code === "P2025") {
                // 연결하려고 하는 대상이 존재하지 않을 때의 에러 코드
                res.status(400).json({
                    message: "답변을 등록할 1:1문의 게시글이 존재하지 않습니다",
                });
                return;
            }
        }
        console.log(error);
        res.status(500).json({ message: "1:1문의 중 서버 오류가 발생되었습니다." });
    }
};

const deleteInquiryAnswer = async (req: Request, res: Response) => {
    try {
        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(inquiryId)) {
            res.status(400).json({
                message: "유효하지 않은 문의 ID 입니다.",
            });
            return;
        }

        const input: InquiryUpdateInput = {
            answer: null,
            answeredAt: null,
        };

        const where: InquiryWhereUniqueInput = {
            id: inquiryId,
        };

        const result = await inquiryService.updateInquiry(input, where);
        res.status(200).json({
            message: "1:1 문의 답변 삭제가 완료되었습니다.",
            data: result,
        });
    } catch (error) {
        if (error instanceof PrismaClientKnownRequestError) {
            if (error.code === "P2025") {
                // 연결하려고 하는 대상이 존재하지 않을 때의 에러 코드
                res.status(400).json({
                    message: "답변을 등록할 1:1문의 게시글이 존재하지 않습니다",
                });
                return;
            }
        }
        console.log(error);
        res.status(500).json({ message: "1:1문의 중 서버 오류가 발생되었습니다." });
    }
};

export default {
    getInquiryList,
    getInquiry,
    InquiryAnswer,
    deleteInquiryAnswer,
};