import { Request, Response } from "express";
import inquiryService from "../../services/inquiryService.ts";
import userService from "../../services/userService.ts";
import postService from "../../services/postService.ts";

const getDashboard = async (req: Request, res: Response) => {
    try {
        const userResult = await userService.getUserList(1, 3);
        const postResult = await postService.getPostList(1, 3, undefined);
        const inquiryResult = await inquiryService.getInquiryList(1, 3);

        const { page: userPage, size: userSize, ...userData } = userResult;
        const { page: postPage, size: postSize, ...postData } = postResult;
        const { page: inquiryPage, size: inquirySize, ...inquiryData } = inquiryResult;


        res.status(200).json({
            message: "대시보드 데이터를 성공적으로 불러왔습니다.",
            data: {
                users: userData,
                posts: postData,
                inquiry: inquiryData,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: "대시보드 데이터를 불러오는데 서버 에러가 발생했습니다.",
        });
    }

}
export default {
    getDashboard,
};