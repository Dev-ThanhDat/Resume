import {
  AudioWaveform,
  ChartColumnIncreasing,
  CreditCard,
  Layers2,
  LayoutDashboard,
  MessagesSquare,
  MousePointerBan,
  UsersRound,
} from 'lucide-react';

export const navData = {
  user: {
    name: 'Thanh Dat',
    email: 'thanhdat@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1640951613773-54706e06851d?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  navMain: [
    {
      title: 'Tổng quan',
      url: '/quan-tri',
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: 'Người dùng',
      icon: UsersRound,
      items: [
        {
          title: 'Danh sách người dùng',
          url: '/quan-tri/nguoi-dung',
        },
        {
          title: 'Người dùng bị xóa',
          url: '/quan-tri/nguoi-dung/da-xoa',
        },
      ],
    },

    {
      title: 'Danh mục',
      url: '/quan-tri/danh-muc',
      icon: Layers2,
    },
    {
      title: 'Cấp độ',
      url: '/quan-tri/cap-do',
      icon: ChartColumnIncreasing,
    },
    {
      title: 'điểm',
      url: '/quan-tri/giao-dich-diem',
      icon: MousePointerBan,
    },
    {
      title: 'Mẫu resume',
      icon: AudioWaveform,
      items: [
        {
          title: 'Danh sách mẫu',
          url: '/quan-tri/mau-resume',
        },
        {
          title: 'Tạo mẫu',
          url: '/quan-tri/mau-resume/tao-mau',
        },
        {
          title: 'Mẫu đã xóa',
          url: '/quan-tri/mau-resume/da-xoa',
        },
      ],
    },
    {
      title: 'Đánh giá',
      icon: MessagesSquare,
      items: [],
    },
    {
      title: 'Thanh toán',
      icon: CreditCard,
      items: [],
    },
  ],
};
