import {
    PostCreateInput,
    PostUpdateInput,
    PostWhereInput,
} from "../generated/prisma/models/Post.ts";
import prisma from "../config/prisma.ts";

const getPostById = async (id: number) => {
    return await prisma.post.findUnique({
        where: { id,deletedAt: null },
        include: {
            user: {
                select: {
                    id: true,
                    nickname: true,
                }
            },
            category: {
                select: {
                    id: true,
                    name: true,
                }
            }
        }
    });
};

const getPostList = async (page: number, size: number, categoryId: number | undefined) => {
    const where = {
        // 매개변수로 들어온 categoryId가 undefined이면, 항목 자체를 출력해주지 않기 위한 방법
        // categoryId가 있으면, 소괄호 안의 값이 { categoryId } 이고, 그 앞에 스프레드가 붙어서 ...{ categoryId } => categoryId 가 들어가게 되고
        // categoryId가 없으면, 소괄호 안의 값이 {} 이고, 그 앞에 스프레드가 붙어서 ...{} => 아무것도 풀어지지 않음

        ...(categoryId !== undefined ? { categoryId } : {}),
        deletedAt: null,
    };

    const list = await prisma.post.findMany({
        where,
        orderBy: {
            id: "desc",
        },
        skip: (page - 1) * size,
        take: size,
        include: {
            user: {
                select: {
                    id: true,
                    nickname: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                },
            },
            _count: {
                select: {
                    replies: true,
                    votes: true,
                },
            },
        },
    });

    const total = await prisma.post.count({
        where,
    });

    const deletedTotal = await prisma.post.count({
        where: {
            deletedAt: {
                not: null,
            },
        },
    });

    return {
        page,
        size,
        list,
        total,
        deletedTotal,
    };
};

const createPost = async (data: PostCreateInput) => {
    return await prisma.post.create({
        data,
    });
};

const updatePost = async (id: number, data: PostUpdateInput) => {
    return await prisma.post.update({
        data,
        where: {
            id,
        },
        include: {
            user: {
                select: {
                    id: true,
                    nickname: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                },
            },

        },
    });
};

const myPageGetPostList = async (userId: number,page: number, size: number) => {

    const where: PostWhereInput = {
        userId,
        deletedAt: null,
    };

    const list = await prisma.post.findMany({
        where,
        orderBy: { id: "desc" },
        take: size,
        skip: (page - 1) * size,
        include: {
            _count: {
                select: {
                    replies: true,
                    votes: true,
                },
            },
        },
    });

    const count = await prisma.post.count({
        where,
    });

    return {
        page,
        size,
        total: count,
        list,
    };
};

export default {
    getPostById,
    getPostList,
    createPost,
    updatePost,
    myPageGetPostList,
};
