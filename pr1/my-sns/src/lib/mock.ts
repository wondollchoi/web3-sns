// lib/mock.ts
export type User = {
    id: string;
    handle: string;   // @ws 같은 사용 핸들
    name: string;
    avatarUrl?: string;
  };
  
  export type Post = {
    id: string;
    author: User;
    text?: string;
    imageUrl?: string; // (지금은 비워둬도 됨)
    createdAt: string; // ISO string
    owner: string;     // 소유자 지갑/핸들 (표기용)
    price: number;     // 현재가
    currency: "USDC";
    likes: number;
  };
  
  const u1: User = { id: "u1", handle: "ws", name: "Woonsok" };
  const u2: User = { id: "u2", handle: "jj", name: "J" };
  
  export const MOCK_POSTS: Post[] = [
    {
      id: "p1",
      author: u1,
      text: "첫 글! 내 데이터는 내가 소유한다 ✨",
      createdAt: new Date().toISOString(),
      owner: "0xABCD...1234",
      price: 12.5,
      currency: "USDC",
      likes: 42,
    },
    {
      id: "p2",
      author: u2,
      text: "WS Social 테스트 중. 정품 배지 붙일 예정",
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      owner: "0xFA99...88EE",
      price: 3.7,
      currency: "USDC",
      likes: 7,
    },
  ];
  
  export function getFeed(): Post[] {
    return [...MOCK_POSTS].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }
  
  export function getPostsByHandle(handle: string): Post[] {
    return MOCK_POSTS.filter(p => p.author.handle === handle);
  }
  
  export function getUserByHandle(handle: string): User | undefined {
    return [u1, u2].find(u => u.handle === handle);
  }
  