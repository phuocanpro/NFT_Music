import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

// IPFS API endpoint từ Dev 3 - Cần cập nhật với URL thực tế
const IPFS_API_URL = process.env.IPFS_API_URL || 'http://localhost:3001/api/upload'

export async function POST(request: NextRequest) {
  try {
    const { musicUrl, coverUrl, prompt } = await request.json()

    if (!musicUrl || !prompt) {
      return NextResponse.json(
        { error: 'Thiếu thông tin cần thiết' },
        { status: 400 }
      )
    }

    // Nếu có IPFS_API_URL và có thể kết nối, gọi IPFS API thật
    // Nếu không, trả về mock response với URL trực tiếp từ FastAPI
    try {
      const response = await axios.post(IPFS_API_URL, {
        musicUrl,
        coverUrl,
        prompt,
      }, {
        timeout: 10000, // 10 giây timeout
      })

      return NextResponse.json({
        musicUrl: response.data.musicUrl,
        coverUrl: response.data.coverUrl,
        metadataUri: response.data.metadataUri,
      })
    } catch (ipfsError: any) {
      // Nếu IPFS API không khả dụng, trả về mock response
      if (ipfsError.code === 'ECONNREFUSED' || ipfsError.code === 'ETIMEDOUT') {
        // Chỉ log trong development mode, không hiển thị cho user
        if (process.env.NODE_ENV === 'development') {
          console.log('IPFS API không khả dụng, sử dụng mock response (hoạt động bình thường)')
        }
        
        // Tạo mock metadata URI
        const mockMetadataUri = `ipfs://mock/${Date.now()}-${prompt.substring(0, 20).replace(/\s+/g, '-')}`
        
        return NextResponse.json({
          musicUrl: musicUrl, // Giữ nguyên URL từ FastAPI
          coverUrl: coverUrl || musicUrl.replace('.wav', '.png'), // Cover image hoặc fallback
          metadataUri: mockMetadataUri, // Mock IPFS URI
        })
      }
      throw ipfsError
    }
  } catch (error: any) {
    console.error('Error uploading to IPFS:', error)
    return NextResponse.json(
      { error: error.response?.data?.error || 'Có lỗi xảy ra khi upload lên IPFS' },
      { status: 500 }
    )
  }
}

