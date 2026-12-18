import postService from "../src/services/postService.ts";
import userService from "../src/services/userService.ts";
import { ReplyCreateInput } from "../src/generated/prisma/models/Reply.ts";
import replyService from "../src/services/replyService.ts";
import prisma from "../src/config/prisma.ts";

const mockReplyList = [
    "이건 솔직히 논란의 여지가 없다 ㅋㅋㅋ 무조건 1번이지!",
    "2번 고른 사람들은 진짜 맛알못인가... 진지하게 이해가 안 가네",
    "진지하게 과학적 근거를 대자면 1번이 맞음. 반박 시 내 말이 다 맞음",
    "아니 2번이 진리인데 왜 표가 이거밖에 안 나옴? 집단 지성 다 죽었냐?",
    "중립 기어 박으려다가 1번 진영 논리보고 감탄해서 바로 1번 찍고 갑니다",
    "와 실시간으로 투표 결과 박빙인거 봐라 ㅋㅋㅋ 전장 웅장해진다",
    "오늘도 평화로운 대난투 전장... 난 외롭게 2번에 한 표 던진다",
    "1번 고른 형들 나중에 나랑 키보드로 한판 더 뜨자",
    "이건 가치관의 차이라 정답이 없지만, 어쨌든 내 선택은 2번임.",
    "와... 댓글 창 보러 들어왔는데 예상대로 혼돈의 카오스네 ㅋㅋㅋ",
    "다들 진정해... 어차피 내일 출근해야 되잖아...",
    "이 토론 올린 사람 칭찬해. 간만에 도파민 터지는 주제네.",
];

async function seedReply() {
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
            const targetReplyCount = Math.floor(Math.random() * 30) + 1;

            // vote에서 했던건, 사용자가 겹치면 안되니까 먼저 사용자 목록을 만들고
            // 그 이후에 forof를 돌렸으나
            // reply는 사용자가 겹쳐도 문제가 되지 않음 -> fori를 바로 사용할 것
            for (let i = 0; i < targetReplyCount; i++) {
                const user = users[Math.floor(Math.random() * users.length)];
                if (!user) {
                    break;
                }
                const topic = mockReplyList[Math.floor(Math.random() * mockReplyList.length)];
                if (!topic) {
                    break;
                }

                const dummyData: ReplyCreateInput = {
                    content: topic,
                    post: { connect: { id: post.id } },
                    user: { connect: { id: user.id } },
                };
                try {
                    await replyService.createReply(dummyData);
                    console.log(`댓글 생성 완료 : 사용자 ID (${user.id}), 게시물 ID (${post.id})`);
                } catch (error) {
                    console.log(`댓글 생성 실패 : 사용자 ID (${user.id}), 게시물 ID (${post.id})`);
                    console.error(error); // 에러 원인 확인용
                }
            }
        }

    } catch (error) {
        console.log("시딩 작업 중 오류가 발생되었습니다.");
    } finally {
        await prisma.$disconnect();
    }
}

seedReply().then(() => {});