// 该服务模拟区块链交互：NFT铸造、数据上链与审核
// 实际集成时可替换为 web3.js/ethers.js 与后端签名网关

export async function mintAnimalNFT({ name, species, metadataURI }) {
  // 模拟交易等待
  await wait(800);
  // 返回假想的NFT合约地址与tokenId
  return {
    contract: '0xFAKE_NFT_CONTRACT',
    tokenId: Math.floor(Math.random() * 1_000_000).toString(),
    txHash: '0x' + Math.random().toString(16).slice(2).padEnd(64, '0')
  };
}

export async function recordAdoptionApplication({ animalId, applicant }) {
  await wait(600);
  return {
    txHash: '0x' + Math.random().toString(16).slice(2).padEnd(64, '0'),
    matchedOrgId: 'org-' + (1000 + Math.floor(Math.random() * 9000))
  };
}

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }



