import prisma from "../config/prisma.ts";
import { PostCreateInput } from "../generated/prisma/models/Post.ts";

const createPost = async (data: PostCreateInput) => {
    return await prisma.post.create({
        data,
    });
};

export default {
    createPost,
};
