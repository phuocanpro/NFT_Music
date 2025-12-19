import { ethers } from 'ethers'

// Contract ABI - Cần cập nhật với ABI thực tế từ Dev 1
const CONTRACT_ABI = [
  "function mint(address to, string memory tokenURI) public returns (uint256)",
  "function balanceOf(address owner) public view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) public view returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
]

// Contract address - Cần cập nhật với địa chỉ contract thực tế
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000'

export async function mintNFT(account: string, metadataUri: string): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask không được cài đặt')
  }

  const provider = new ethers.BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

  try {
    const tx = await contract.mint(account, metadataUri)
    await tx.wait()
    return tx.hash
  } catch (error: any) {
    console.error('Error minting NFT:', error)
    throw new Error(error.message || 'Có lỗi xảy ra khi mint NFT')
  }
}

export async function fetchUserNFTs(account: string): Promise<string[]> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask không được cài đặt')
  }

  const provider = new ethers.BrowserProvider(window.ethereum)
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

  try {
    const balance = await contract.balanceOf(account)
    const tokenIds: string[] = []

    for (let i = 0; i < balance; i++) {
      const tokenId = await contract.tokenOfOwnerByIndex(account, i)
      tokenIds.push(tokenId.toString())
    }

    return tokenIds
  } catch (error: any) {
    console.error('Error fetching user NFTs:', error)
    throw new Error(error.message || 'Có lỗi xảy ra khi tải NFTs')
  }
}

export async function fetchTokenURI(tokenId: string): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask không được cài đặt')
  }

  const provider = new ethers.BrowserProvider(window.ethereum)
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

  try {
    const uri = await contract.tokenURI(tokenId)
    return uri
  } catch (error: any) {
    console.error('Error fetching token URI:', error)
    throw new Error(error.message || 'Có lỗi xảy ra khi tải token URI')
  }
}

declare global {
  interface Window {
    ethereum?: any
  }
}

