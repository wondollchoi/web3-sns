// lib/ipfsMock.ts
// 실제 구현 전까지, 파일을 업로드했다고 가정하고 "가짜 CID"를 돌려줍니다.
export async function mockUploadToIPFS(file: File): Promise<string> {
    // 네트워크 지연 흉내
    await new Promise((r) => setTimeout(r, 800));
    // 파일 이름 기반으로 대충 "그럴듯한" CID 생성 흉내
    const fake = "bafy" + Math.random().toString(36).slice(2, 10);
    return fake; // 예: 'bafya1b2c3d'
  }
  
  // CID를 게이트웨이 URL로 변환(나중에 실제 CID로 교체)
  export function toGatewayUrl(cid: string): string {
    return `https://ipfs.io/ipfs/${cid}`;
  }
  