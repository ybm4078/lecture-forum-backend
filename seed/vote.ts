// 모든 글에 대해서
// 임의의 사용자가 투표를 1번이나 2번에 랜덤으로 등록하게 하는 시딩 작업

// 일단 post 정보 불러오기

// 랜덤 투표

import postService from "../src/services/postService.ts";
import { VoteCreateInput } from "../src/generated/prisma/models/Vote.ts";
import voteService from "../src/services/voteService.ts";
import userService from "../src/services/userService.ts";
import prisma from "../src/config/prisma.ts";

async function seedVotes(count: number) {
    try {
        const { list: posting } = await postService.getPostList(undefined, 1, 30000);
        if (posting.length === 0) {
            console.log("활성화된 게시글이 없습니다. 시딩을 종료합니다.");
            return;
        }

        const { list: users } = await userService.getUserList(1, 30000);
        if (users.length === 0) {
            console.log("작성자로 지정할 사용자가 없습니다. 시딩을 종료합니다.");
            return;
        }

        for (const post of posting) {
            const topic = Number(Math.random().toString(2).slice(-1)) + 1;
            if (!topic) {
                break;
            }

            const user = users[Math.floor(Math.random() * users.length)];
            if (!user) {
                break;
            }

            const dummyDate: VoteCreateInput = {
                option: topic,
                user: { connect: { id: user.id } },
                post: { connect: { id: post.id } },
            };

            try {
                await voteService.createVote(dummyDate);
                console.log(`투표 생성 완료 : 사용자 ID (${user.id}, 게시물 ID (${post.id})`);
            } catch (error) {
                console.log(`투표 생성 실패 : 게시물 ID (${post.id})`);
            }
        }
    } catch (error) {
        console.log("시딩 작업 중 오류가 발생되었습니다.");
    } finally {
        await prisma.$disconnect();
    }
}

seedVotes(1).then(() => {});
