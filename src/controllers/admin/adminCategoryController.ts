import { Request, Response } from "express";
import { CreateCategoryInputType } from "../../schemas/category/createCategory.ts";
import {
    CategoryCreateInput,
    CategoryUpdateInput,
} from "../../generated/prisma/models/Category.ts";
import categoryService from "../../services/categoryService.ts";
import { Prisma } from "../../generated/prisma/client.ts";
import { AdminUpdateCategoryInputType } from "../../schemas/category/updateCategory.ts";
import prisma from "../../config/prisma.ts";

const getCategoryList = async (req: Request, res: Response) => {
    try {
        const result = await categoryService.getCategoryList();
        res.status(200).json({
            message: "카테고리 목록을 성공적으로 불러 왔습니다.",
            data: result,
        });
    }catch (error) {
        res.status(500).json({
            message: "카테고리 목록 조회 중 서버 에러가 발생되었습니다."
        })
    }
};

const getCategoryById= async (req: Request<{ id:string}>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ message: "유효하지 않는 카테고리 ID 입니다."})
            return;
        }

        const result = await categoryService.getCategoryById(id)
        if (!result) {
            throw new Error("카테고리 조회가 없음");
        }
        res.status(200).json({
            message:"카테고리를 성공적으로 불러왔습니다.",
            data: result,
        })
    }catch (error) {
        if (error instanceof Error && error.message === "카테고리 조회가 없음") {
            res.status(404).json({ message:"존재하지 않는 카테고리 입니다." });
            return;
        }
        res.status(500).json({ message: "서버 에러가 발생했습니다." });
    }
}

const createCategory = async (req: Request, res: Response) => {
    try {
        // 사용자 확인 했고, 들어와야 되는 입력값에 대한 검증도 끝났음
        // 입력값을 데이터베이스에 쓰고, 완료 됐다는 결과만 프론트엔드에게 알려주면 끝
        const { name, status }: CreateCategoryInputType = req.body;

        // 위에 쓴 CreateCategoryInputType은
        // 프론트엔드에서 지켜야하는 입력값 모양 타입

        // 아래에 쓴 CategoryCreateInput은
        // 데이터베이스에 쓰기 위해서 지켜야하는 모양 타입

        const input: CategoryCreateInput = { name, status };
        const result = await categoryService.createCategory(input);

        res.status(201).json({
            message: "카테고리가 성공적으로 생성되었습니다.",
            data: result,
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2002") {
                res.status(409).json({
                    message: "이미 존재하는 카테고리 이름입니다.",
                });
                return;
            }
        }
        res.status(500).json({
            message: "카테고리 생성 중 서버 에러가 발생되었습니다.",
        });
    }
};

// 동적라우팅 값을 이용하기 위해서 req 매개변수의 타입을 변경해야 함
// 단, 이 동적라우팅은 "주소"에서 값을 가져오는 것이기 때문에 무조건 string임
const updateCategory = async (req: Request<{ id: string}>, res: Response) => {
    try {
        // 동적라우팅을 통해 전달되는 값 id를 꺼내야 함
        // req.params.id 도작하는건 /admin/category/sdfsdf 처럼 숫자가 아닐 수 있음
        const id = Number(req.params.id)
        if (isNaN(id)){
            res.status(400).json({
                message: "유효하지 않는 카테고리 ID입니다."
            });
            return;
        }
        const { name }: AdminUpdateCategoryInputType = req.body; // schema(입력값) 의 타입
        const input: CategoryUpdateInput = { name }; // 데이터베이스에게 업데이트 요청을 하기 위한 객체 타입 <- prisma
        const result = await categoryService.updateCategory(id, input);

        res.status(200).json({
            message:"카테고리가 성공적으로 수정되었습니다.",
            data: result,
        })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2002") {
                res.status(409).json({
                    message:"이미 존재하는 카테고리 명입니다"
                });
                return;
            }

            if (error.code === "P2025") {
                res.status(404).json({
                    message: "카테고리를 찾을수 없습니다"
                })
                return;
            }
        }
        res.status(500).json({
            message:"서버 에러가 발생했습니다."
        });
        return;
    }
};

// id값만 동적라우팅으로 입력 받아서, 현제 상태를 읽고 반대되는 값으로 저장하는 일
const toggleCategoryStatus = async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)){
            res.status(400).json({
                message: "유효하지 않는 카테고리 ID입니다."
            });
            return;
        }
        const result =await categoryService.toggleCategoryStatus(id);
        res.status(200).json({
            message: "카테고리의 상태가 변경 되었습니다.",
            data: result,
        })
    }catch (error) {
        if (error instanceof Error) {
            if (error.message === "CATEGORY_NOT_FOUND") {
                res.status(404).json({
                    message: "카테고리를 찾을 수 없습니다.",
                });
                return;
            }
        }
        res.status(500).json({
            message: "카테고리 변경 중 서버 에러가 발생되었습니다."
        })
    }
};

export default {
    getCategoryList,
    createCategory,
    updateCategory,
    toggleCategoryStatus,
    getCategoryById,
};
