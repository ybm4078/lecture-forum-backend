// 모든 글에 대해서
// 임의의 사용자가 투표를 1번이나 2번에 랜덤으로 등록하게 하는 시딩 작업

// 일단 post 정보 불러오기

// 랜덤 투표

import postService from "../src/services/postService.ts";
import { VoteCreateInput } from "../src/generated/prisma/models/Vote.ts";
import voteService from "../src/services/voteService.ts";
import userService from "../src/services/userService.ts";
import prisma from "../src/config/prisma.ts";
import { User } from "../src/generated/prisma/client.ts";

async function seedVotes() {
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
            // 하나의 글에 몇 번의 투표가 이루어질지도 랜덤화 함
            // 문제는 이 투표 수가 사용자 수를 넘으면 안됨
            const targetVoteCount = Math.min(Math.floor(Math.random() * 30) + 5, users.length);
            // Math.floor내림((0~1)*30) => Math.min(0~29)+5,users.length) => Math.min(5~34,유저수) = 더 작은 값이 최소값이 됨

            // 투표하는 사용자 목록을 먼저 준비할 것임
            // 장점1 : 데이터베이스에 절대 겹치지 않음 => 오류가 나지 않음
            // 장점2 : 위에서 정한 targetVoteCount 수 만큼 딱 맞게 투표가 등록됨
            const selectedUsers: User[] = [];
            while (selectedUsers.length < targetVoteCount) {
                const randomUser = users[Math.floor(Math.random() * users.length)];

                if (randomUser && !selectedUsers.includes(randomUser)) {
                    selectedUsers.push(randomUser);
                }
            }

            for (const selectedUser of selectedUsers) {
                try {
                    const dummyData: VoteCreateInput = {
                        option: Math.random() > 0.5 ? 2 : 1,
                        post: { connect: { id: post.id } },
                        user: { connect: { id: selectedUser.id } },
                    };

                    await voteService.createVote(dummyData);
                    console.log(
                        `투표 생성 완료 : 사용자 ID (${selectedUser.id}, 게시물 ID (${post.id}`,
                    );
                } catch (error) {
                    console.log(`투표 생성 실패 : 게시물 ID (${post.id})`);
                }
            }
        }
        //     const topic = Number(Math.random().toString(2).slice(-1)) + 1;
        //     if (!topic) {
        //         break;
        //     }
        //
        //     const user = users[Math.floor(Math.random() * users.length)];
        //     if (!user) {
        //         break;
        //     }
        //
        //     const dummyDate: VoteCreateInput = {
        //         option: topic,
        //         user: { connect: { id: user.id } },
        //         post: { connect: { id: post.id } },
        //     };
        //
        //     try {
        //         await voteService.createVote(dummyDate);
        //         console.log(`투표 생성 완료 : 사용자 ID (${user.id}, 게시물 ID (${post.id})`);
        //     } catch (error) {
        //         console.log(`투표 생성 실패 : 게시물 ID (${post.id})`);
        //     }
        // }
    } catch (error) {
        console.log("시딩 작업 중 오류가 발생되었습니다.");
    } finally {
        await prisma.$disconnect();
    }
}

seedVotes().then(() => {});
