// 게시글 시딩 프로그램을 구성할 때에는

import categoryService from "../src/services/categoryService.ts";
import userService from "../src/services/userService.ts";
import { PostCreateInput } from "../src/generated/prisma/models/Post.ts";
import postService from "../src/services/postService.ts";
import prisma from "../src/config/prisma.ts";

const mockPostList = [
    {
        title: "탕수육 먹을 때 소스는?",
        option1Text: "무조건 부먹",
        option2Text: "바삭하게 찍먹",
    },
    {
        title: "아이스 아메리카노 vs 따뜻한 아메리카노",
        option1Text: "아이스 아메리카노",
        option2Text: "따뜻한 아메리카노",
    },
    {
        title: "치킨 먹을 때",
        option1Text: "닭다리부터",
        option2Text: "닭가슴살부터",
    },
    {
        title: "민트초코에 대한 당신의 견해는",
        option1Text: "신의 음식 (극호)",
        option2Text: "치약 맛 (극혐)",
    },
    {
        title: "평생 한 가지만 먹어야 된다면?",
        option1Text: "평생 짜장면만 먹기",
        option2Text: "평생 짬뽕만 먹기",
    },
    {
        title: "출근 시간 정시 도착의 기준은?",
        option1Text: "9시 정각 문 통과",
        option2Text: "8시 50분 착석 완료",
    },
];


async function seedPosts(count: number) {

    try {
        // 1. 카테고리 정보를 불러와야 함
        const categories = await categoryService.getCategoryList();
        if (categories.length === 0) {
            console.log("활성화된 카테고리가 없습니다. 시딩을 종료합니다.");
            return;
        }

        // 2. 사용자 정보를 불러와야 함
        const { list: users } = await userService.getUserList(1, 30000);
        if (users.length === 0) {
            console.log("작성자로 지정할 사용자가 없습니다. 시딩을 종료합니다.");
            return;
        }
        // 3. 게시글을 등록

        // 카테고리 안에 있는 요소를 순회해가면서, 게시글 등록 요청을 해야함
        // categories.map(() => {})  => 가공하여 새로운 배열을 만드는 일 (x)

        // forof는 배열이 존재할 때 그 배열 안의 요소 갯수만큼 순회시키고,
        // 코드 블록 안에서 해당 요소의 값을 사용해야 할 때 유용함
        // for (const 지금 순회하고 있는 요소에 붙일 이름 of 순회하는 배열)
        for (const category of categories) {
            for (let i = 0; i < count; i++) {
                const topic = mockPostList[Math.floor(Math.random() * mockPostList.length)];
                if (!topic) {
                    return;
                }

                const user = users[Math.floor(Math.random() * users.length)];
                if (!user) {
                    return;
                }

                const dummyDate: PostCreateInput = {
                    title: topic.title,
                    content:
                        "이 게시글은 토론대난투 시스템을 검증하기 위해 생성된 자동화 테스트 글입니다\n\n" +
                        "과연 여러분의 선택은 어느 쪽인가요?",
                    option1Text: topic.option1Text,
                    option2Text: topic.option2Text,
                    category: { connect: { id: category.id } },
                    user: { connect: { id: user.id } },
                };

                try {
                    await postService.createPost(dummyDate);
                    console.log(`[${i + 1}/${count}] 카테고리ID(${category.id}) 생성 성공`);
                } catch (error) {
                    console.log(`[${i + 1}/${count}] 카테고리ID(${category.id}) 생성 실패`);
                }
            }
        }

        // 4. 합쳐서 실행하는 함수
    } catch (error) {
        console.log("시딩 작업 중 오류가 발생되었습니다.");
    } finally {
        // express로 만든 백엔드 프로그램은 켜져있는 동안 데이터베이스 연결이 끊어지지 않음
        // 하지만 이 프로그램 자체는 일회성 프로그램이기 때문에 일이 끝나면 데이터베이스 연결을 끊어냄
        await prisma.$disconnect();
    }

}

seedPosts(50).then(() => {})

