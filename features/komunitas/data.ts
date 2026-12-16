export type FilterPill =
  | "Semua"
  | "Cabai"
  | "Tomat"
  | "Bawang merah"
  | "Belum terjawab"
  | "Jawaban terpilih";

export interface DiscussionReply {
  id: string;
  author: string;
  initials?: string;
  district?: string;
  roleBadge?: string;
  isVerified?: boolean;
  isAi?: boolean;
  isSelectedAnswer?: boolean;
  helpfulCount?: number;
  timeAgo: string;
  content: string;
}

export interface DiscussionItem {
  id: string;
  initials: string;
  author: string;
  district: string;
  timeAgo: string;
  title: string;
  excerpt: string;
  commodity?: "Cabai" | "Tomat" | "Bawang merah";
  tags: string[];
  photos?: string[];
  answerCount: number;
  status: "selected_answer" | "ai_answered" | "unanswered";
  statusLabel: string;
  replies: DiscussionReply[];
}

export const initialDiscussions: DiscussionItem[] = [
  {
    id: "DISC-01",
    initials: "MS",
    author: "Mangatur Sinaga",
    district: "Kec. Merdeka",
    timeAgo: "1 jam lalu",
    title: "Daun cabai keriting dan menguning di pucuk, apa penyebabnya?",
    excerpt:
      "Mulai terlihat 5 hari lalu di sekitar 20 batang. Sudah disemprot insektisida sekali tapi belum membaik.",
    commodity: "Cabai",
    tags: ["Cabai", "Hama"],
    photos: [
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
    ],
    answerCount: 4,
    status: "selected_answer",
    statusLabel: "Jawaban terpilih",
    replies: [
      {
        id: "REP-2",
        author: "Analisis Awal AI",
        isAi: true,
        timeAgo: "58 menit lalu",
        content:
          "Keriting dan kuning di pucuk sering terkait serangan thrips atau virus kuning yang dibawa kutu kebul. Periksa bagian bawah daun dengan kaca pembesar dan pasang perangkap kuning.",
      },
      {
        id: "REP-1",
        author: "Sari Ginting",
        initials: "SG",
        roleBadge: "PPL Kec. Berastagi",
        isVerified: true,
        isSelectedAnswer: true,
        helpfulCount: 18,
        timeAgo: "40 menit lalu",
        content:
          "Dari foto, gejalanya cocok dengan virus kuning. Cabut dan musnahkan tanaman yang parah, kendalikan kutu kebul dengan perangkap kuning, dan jangan tanam cabai lagi di bedengan yang sama musim ini.",
      },
      {
        id: "REP-4",
        author: "Benny Purba",
        initials: "BP",
        district: "Kec. Merdeka",
        helpfulCount: 5,
        timeAgo: "25 menit lalu",
        content:
          "Kalau serangan masih di bawah 10% populasi, biasanya saya semprot rotasi bahan aktif abamektin dan imidakloprid di sore hari sambil periksa gulma sekitar bedengan.",
      },
    ],
  },
  {
    id: "DISC-02",
    initials: "LS",
    author: "Lina Sembiring",
    district: "Kec. Tigapanah",
    timeAgo: "12 menit lalu",
    title: "Pangkal bawang merah busuk setelah hujan deras dua hari",
    excerpt: "Daun layu mulai dari ujung, pangkal umbi lembek dan berbau.",
    commodity: "Bawang merah",
    tags: ["Bawang merah", "Penyakit"],
    photos: [
      "https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?auto=format&fit=crop&w=600&q=80",
    ],
    answerCount: 1,
    status: "ai_answered",
    statusLabel: "Dijawab AI",
    replies: [
      {
        id: "REP-3",
        author: "Analisis Awal AI",
        isAi: true,
        timeAgo: "10 menit lalu",
        content:
          "Ciri umbi lembek dan berbau setelah curah hujan tinggi mengindikasikan busuk lunak bakteri (Erwinia) atau moler (Fusarium). Segera cabut rumpun terinfeksi agar tidak menular lewat aliran air parit dan perbaiki drainase bedengan.",
      },
    ],
  },
  {
    id: "DISC-03",
    initials: "JT",
    author: "Jonas Tarigan",
    district: "Kec. Berastagi",
    timeAgo: "3 jam lalu",
    title: "Lebih baik menyemprot pagi atau sore saat musim hujan?",
    excerpt:
      "Hujan biasanya turun sore. Takut obat tercuci kalau disemprot siang.",
    tags: ["Budidaya"],
    answerCount: 0,
    status: "unanswered",
    statusLabel: "Belum terjawab",
    replies: [],
  },
  {
    id: "DISC-04",
    initials: "RT",
    author: "Rina Tarigan",
    district: "Kec. Berastagi",
    timeAgo: "2 hari lalu",
    title: "Pucuk cabai mengeriting setelah musim kemarau",
    excerpt:
      "Setelah panas panjang lalu mulai hujan, beberapa pucuk cabai keriting dan kerdil.",
    commodity: "Cabai",
    tags: ["Cabai", "Hama"],
    answerCount: 2,
    status: "selected_answer",
    statusLabel: "Jawaban terpilih",
    replies: [
      {
        id: "REP-5",
        author: "Febri Silaen",
        initials: "FS",
        roleBadge: "PPL Kec. Merdeka",
        isVerified: true,
        isSelectedAnswer: true,
        helpfulCount: 9,
        timeAgo: "1 hari lalu",
        content:
          "Peralihan kemarau ke hujan memicu ledakan tungau dan thrips. Lakukan pemupukan seimbang dan hindari nitrogen berlebih agar pucuk tidak terlalu lunak.",
      },
    ],
  },
  {
    id: "DISC-05",
    initials: "DS",
    author: "Dedi Sitepu",
    district: "Kec. Simpang Empat",
    timeAgo: "4 hari lalu",
    title: "Cara memasang perangkap kuning yang efektif",
    excerpt:
      "Berapa tinggi ideal pemasangan likat kuning di lahan cabai agar kutu kebul cepat tertangkap?",
    commodity: "Cabai",
    tags: ["Cabai", "Budidaya"],
    answerCount: 3,
    status: "selected_answer",
    statusLabel: "Jawaban terpilih",
    replies: [
      {
        id: "REP-6",
        author: "Sari Ginting",
        initials: "SG",
        roleBadge: "PPL Kec. Berastagi",
        isVerified: true,
        isSelectedAnswer: true,
        helpfulCount: 14,
        timeAgo: "3 hari lalu",
        content:
          "Pasang perangkap kuning setinggi 10-15 cm di atas tajuk tanaman cabai dengan jarak sekitar 4-5 meter antar perangkap, terutama di sisi pinggir bedengan yang berbatasan dengan semak.",
      },
    ],
  },
];

export const COMMUNITY_STORAGE_KEY = "dongan_komunitas_discussions";
