import { Request, Response } from "express";
import { CreatePostInputType } from "../schemas/post/createPost.ts";
import { AuthRequest } from "../middlewares/auth.ts";
import { PostCreateInput, PostUpdateInput } from "../generated/prisma/models/Post.ts";
import postService from "../services/postService.ts";
import { UpdatePostInputType } from "../schemas/post/updatePost.ts";
import {votePostInputType} from "../schemas/post/votePostSchema.ts";
import {
    VoteCreateInput,
    VoteWhereInput,
    VoteWhereUniqueInput,
} from "../generated/prisma/models/Vote.ts";
import voteService from "../services/voteService.ts";
import {PrismaClientKnownRequestError} from "../generated/prisma/internal/prismaNamespace.ts";

// 게시글 목록 조회
const getPostList = async (req: Request, res: Response) => {
    try {
        const rawCategoryId = req.query.categoryId;
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;

        let categoryId: number | undefined = undefined;

        if (rawCategoryId !== undefined) {
            const parseCategoryId = Number(rawCategoryId);
            if (isNaN(parseCategoryId)) {
                res.status(400).json({ message: "유효하지 않은 카테고리 ID입니다." });
                return;
            }
            categoryId = parseCategoryId;
        }
        const result = await postService.getPostList(categoryId, page, size);
        res.status(200).json({
            message: "게시글 목록을 성공적으로 불러왔습니다.",
            data: result,
        });


    } catch (error) {
        console.log(error);
        res.status(500).json({
            message:"서버에러가 발생하였습니다."
        })
    }
};

// 게시글 상세 조회 req.params.id 기준으로
const getPostById = async (req: AuthRequest, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "유효하지 않은 게시글 ID 입니다.",
            });
            return;
        }

        // 현재 게시글의 views를 알아야, 거기에 +1 한 값을 업데이트 해줄 수 있음
        const post = await postService.getPostById(id);
        if (!post) {
            res.status(404).json({
                message: "조회하려는 게시글이 존재하지 않습니다.",
            });
            return;
        }

        // 이 게시글에 요청한 사용자가 투표를 했는지 안했는지 여부 판별
        const userId = Number(req.user?.id);
        const where: VoteWhereInput = {
            userId: userId,
            postId: id,
        };
        const hasVoted = await voteService.getVote(where);

        // 이 게시글에 1번 항목 투표수와 2번 항목 투표수, 총 투표수를 가져옴
        const count = await voteService.getCount(id);

        const input: PostUpdateInput = {
            views: post.views + 1,
        };
        const result = await postService.updatePost(id, input);

        res.status(200).json({
            message: "게시글을 성공적으로 불러왔습니다.",
            data: {
                post: result,
                vote: {
                    hasVoted,
                    ...count
                }
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "게시글 조회 시 서버 오류가 발생되었습니다.",
        });
    }
};

// 게시글 작성/생성
const createPost = async (req: AuthRequest, res: Response) => {
    try {
        // req.body 에서 내용을 꺼내서
        const { categoryId, title, content, option1Text, option2Text }: CreatePostInputType =
            req.body;
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "로그인이 필요한 서비스입니다." });
            return;
        }

        // 서비스에게 전달할 DB에 적을 내용을 재조립함

        // 외부에서 전달받은 option1Text, option2Text는 undefined일 수 있음
        // 재조립 하고 있는 postData는 DB에 쓸 내용  + undefined는 Javascript 전용 타입임
        const postData: PostCreateInput = {
            title,
            content,
            option1Text: option1Text ?? null,
            option2Text: option2Text ?? null,
            // 어떤 사용자가 이 글을 작성하려고 하는건지, 어떤 카테고리에 이 글을 작성하려고 하는건지
            user: { connect: { id: user.id } },
            category: { connect: { id: categoryId } },
        };

        // 서비스에게 요청
        const result = await postService.createPost(postData);
        res.status(201).json({
            message: "게시글이 성공적으로 작성되었습니다.",
            data: result,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "게시글 작성 중 서버 오류가 발생되었습니다." });
    }
};

// 게시글 수정
const updatePost = async (req: AuthRequest, res: Response) => {
    try {
        // 글 번호 꺼내고
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "게시글 번호가 잘못 입력되었습니다.",
            });
            return;
        }

        // 사용자 정보 꺼내고
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }

        // 글 정보를 가져오고
        const post = await postService.getPostById(id);
        if (!post) {
            res.status(404).json({
                message: "수정하려는 게시글이 존재하지 않습니다.",
            });
            return;
        }

        // 이 사람 것이 맞는지 체크
        if (post.userId !== user.id) {
            res.status(403).json({
                message: "게시글 수정에 대한 권한이 존재하지 않습니다.",
            });
            return;
        }

        // req.body 에서 입력값 꺼내고
        // 서비스에게 보낼 update 재조립
        const { title, content }: UpdatePostInputType = req.body;

        const input: PostUpdateInput = {
            title,
            content,
        };

        // 서비스에게 보내고
        const result = await postService.updatePost(id, input);
        res.status(200).json({
            message: "게시글 수정이 성공되었습니다.",
            data: result,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "게시글 수정 중 서버 에러가 발생되었습니다.",
        });
    }
};

// 게시글 삭제
const deletePost = async (req: AuthRequest, res: Response) => {
    try {
        // 글 번호 꺼내고
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "게시글 번호가 잘못 입력되었습니다.",
            });
            return;
        }

        // 사용자 정보 꺼내고
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }

        // 글 정보를 가져오고
        const post = await postService.getPostById(id);
        if (!post) {
            res.status(404).json({
                message: "삭제하려는 게시글이 존재하지 않습니다.",
            });
            return;
        }

        // 이 사람 것이 맞는지 체크
        if (post.userId !== user.id) {
            res.status(403).json({
                message: "게시글 삭제에 대한 권한이 존재하지 않습니다.",
            });
            return;
        }

        const input: PostUpdateInput = {
            deletedAt: new Date(),
        };

        // 서비스에게 보내고
        const result = await postService.updatePost(id, input);
        res.status(200).json({
            message: "게시글 삭제가 성공되었습니다.",
            data: result,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "게시글 삭제 중 서버 에러가 발생되었습니다.",
        });
    }
};

const votePost = async (req: AuthRequest<{id: string}>, res: Response) => {
    try {
        // 사용자의 userId
        if (!req.user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = req.user.id;

        // 동적라우팅에서 postId
        const postId = Number(req.params.id);
        if (isNaN(userId)) {
            res.status(400).json({message: "유효하지 않은 게시물 ID 입니다."})
        }

        // body에서 option
        const { option }: votePostInputType = req.body;

        const date: VoteCreateInput = {
            option: option,
            user: {connect: { id: userId },},
            post: {connect: { id: postId },},
        }

        const result = await voteService.createVote(date);
        res.status(200).json({
            message: "투표가 성공적으로 저장되었습니다.",
            data: result,
        });


    } catch (error) {
        if (error instanceof PrismaClientKnownRequestError) {
            if (error.code === "P2002") {
                // 중복값이 있을 때의 에러 코드
                res.status(409).json({
                    message:"투표 이력이 이미 존재합니다."
                })
            }
            if (error.code === "P2025") {
                // 연결하려고 하는 대상이 존재하지 않을 때의 에러 코드
                res.status(400).json({
                    message: "투표하려는 대상이 존재하지 않습니다"
                });
                return;
            }
        }
        res.status(500).json({
            message: "투표 진행 중 서버 에러가 발생되었습니다."
        })
    }
}

const cancelVotePost = async (req: AuthRequest<{id:string}>, res: Response) => {
    try {
        // 사용자의 userId
        if (!req.user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = req.user.id;

        // 동적라우팅에서 postId
        const postId = Number(req.params.id);
        if (isNaN(userId)) {
            res.status(400).json({ message: "유효하지 않은 게시물 ID 입니다." });
        }

        const where:VoteWhereUniqueInput = {
            userId_postId: {userId,postId},
        }

        const result = await voteService.deleteVote(where)
        res.status(200).json({
            message:"투표 삭제가 완료되었습니다.",
            data:result,
        })

    } catch (error) {
        // DELETE 작업은 조건에 해당하는 것이 없어도 '성공' 처리되기 떄문에
        // 내가 그에 대해서 '없기 때문에 실패 처리' 하고 싶으면 에러를 만들어서 처리할 필요는 있음
        res.status(500).json({
            message:"삭제 작업이 서버 에러로 실패되었습니다."
        })
    }
};

const myPageGetPostList = async (req: AuthRequest, res: Response) => {
    try {
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;
        if (!req.user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        const userId = req.user.id;

        const result = await postService.myPageGetPostList(userId, page, size);
        res.status(200).json({
            message: "게시글 목록을 성공적으로 불러왔습니다.",
            data: result,
        });

    } catch (error) {
        res.status(500).json({
            message: "게시글 목록을 불러오는 중 서버 에러로 실패되었습니다.",
        });
    }
}


export default {
    getPostList,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    votePost,
    cancelVotePost,
    myPageGetPostList,
};
