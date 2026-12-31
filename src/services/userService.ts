// userService 라는 이름의 "user"는
// 데이터베이스에서 user 테이블과 상호작용 하는 일꾼이라서 userService임

import prisma from "../config/prisma.ts";
import { UserCreateInput, UserUpdateInput } from "../generated/prisma/models/User.ts";

const createUser = async (data: UserCreateInput) => {
    return await prisma.user.create({
        data,
    });
};

const getUserByUsername = async (username: string) => {
    // 사용하는 측에서 제공한 username을 가지고 User 정보를 검색해서 돌려줘야 함 => SELECT
    // findUnique : 유일한 칼럼값을 가지고 1개 데이터에 대해 검색을 해올 때 사용할 수 있는 메서드
    return await prisma.user.findUnique({
        where: { username: username },
    });
};

const getUserList = async (page: number, size: number) => {
    const users = await prisma.user.findMany({
        orderBy: {
            id:"desc"
        },
        skip: (page - 1) * size,   // 지나쳐야 되는 항목 갯수
        take: size,                // 가져와야 되는 항목 갯수
    });

    const total = await prisma.user.count();   // 총 회원의 수

    const deletedTotal = await prisma.user.count({
        where: {
            deletedAt: {
                not: null,
            },
        },
    });

    return {
        page, // page와 size도 같이 넣어주는 이유는,
        size, // 기본값이 적용될 경우, 프론트엔드는 몇 페이지의 몇 개인지 모름. 그러니까 같이 넣어줌
        list: users,
        total,
        deletedTotal,
    };
};

const getUserById = async (id:number) => {
    return await prisma.user.findUnique({
        where: { id: id },
    });
}

const updateUser = async (id: number, input: UserUpdateInput) => {
    return await prisma.user.update({
        data: input,
        where: { id: id },
    });
};



export default {
    createUser,
    getUserByUsername,
    getUserList,
    getUserById,
    updateUser,
};