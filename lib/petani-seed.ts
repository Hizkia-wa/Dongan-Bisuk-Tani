import "server-only";
import { sql } from "drizzle-orm";
import {
  db,
  feedComments,
  feedPosts,
  kasus,
  komunitasDiscussions,
  komunitasReplies,
} from "@/db";
import { initialDiscussions } from "@/features/komunitas/data";

export function ensureKasusSeeded() {
  const count = db.select({ n: sql<number>`count(*)` }).from(kasus).get()?.n ?? 0;
  if (count > 0) return;

  const baseTime = Date.now();
  const seeds = [
    {
      id: "KS-2611-001",
      title: "Antraknosa cabai",
      block: "Blok A",
      crop: "Cabai merah",
      district: "Kec. Berastagi",
      aiPrediction: "Antraknosa · 78%",
      aiSummary: "Dugaan awal: Antraknosa cabai (78%).",
      growthStage: "Berbuah",
      symptoms: "Bercak cekung di buah, Buah busuk",
      category: "aktif" as const,
      statusType: "waiting" as const,
      statusLabel: "Menunggu tinjauan",
      updatedAtLabel: "Hari ini",
      image:
        "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: false,
      reviewerName: "Sari Ginting",
      reviewerRole: "PPL Kec. Berastagi · Terverifikasi",
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 2),
    },
    {
      id: "KS-2611-009",
      title: "Bercak daun tomat",
      block: "Blok B",
      crop: "Tomat",
      district: "Kec. Berastagi",
      aiPrediction: "Alternaria · 71%",
      aiSummary: "Dugaan awal: bercak daun Alternaria (71%).",
      growthStage: "Berbuah",
      symptoms: "Bercak cokelat di daun",
      category: "aktif" as const,
      statusType: "verified" as const,
      statusLabel: "Ditinjau penyuluh",
      updatedAtLabel: "Kemarin",
      image:
        "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: false,
      reviewerName: "Sari Ginting",
      reviewerRole: "PPL Kec. Berastagi · Terverifikasi",
      reviewedAt: "Selasa, 26 Nov · 09.40",
      reviewerNote:
        "Dugaan AI sesuai. Buang daun bawah yang bergejala, perlebar jarak tanam, dan gunakan fungisida terdaftar sesuai dosis pada label.",
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24),
    },
    {
      id: "KS-2611-003",
      title: "Cabai layu sebagian",
      block: "Blok A",
      crop: "Cabai merah",
      district: "Kec. Berastagi",
      aiPrediction: "Layu fusarium · 62%",
      aiSummary: "Dugaan awal: Layu fusarium (62%).",
      growthStage: "Berbuah",
      symptoms: "Daun layu siang hari, pangkal batang cokelat",
      category: "aktif" as const,
      statusType: "action_needed" as const,
      statusLabel: "Catat hasil penanganan",
      updatedAtLabel: "6 hari lalu",
      image:
        "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: false,
      reviewerName: "Sari Ginting",
      reviewerRole: "PPL Kec. Berastagi · Terverifikasi",
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 6),
    },
    {
      id: "KS-2610-024",
      title: "Thrips pada pucuk cabai",
      block: "Blok A",
      crop: "Cabai merah",
      district: "Kec. Berastagi",
      aiPrediction: "Serangan thrips · 84%",
      aiSummary: "Dugaan awal: Serangan thrips (84%).",
      growthStage: "Vegetatif",
      symptoms: "Pucuk daun mengeriting ke atas",
      category: "selesai" as const,
      statusType: "completed" as const,
      statusLabel: "Selesai · Dibagikan",
      updatedAtLabel: "2 minggu lalu",
      image:
        "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: true,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 14),
    },
    {
      id: "KS-2610-019",
      title: "Busuk ujung buah tomat",
      block: "Blok B",
      crop: "Tomat",
      district: "Kec. Berastagi",
      aiPrediction: "Defisiensi kalsium · 76%",
      aiSummary: "Dugaan awal: Defisiensi kalsium (76%).",
      growthStage: "Berbuah",
      symptoms: "Ujung buah menghitam dan cekung",
      category: "selesai" as const,
      statusType: "completed" as const,
      statusLabel: "Selesai · Dibagikan",
      updatedAtLabel: "3 minggu lalu",
      image:
        "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: true,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 21),
    },
    {
      id: "KS-2610-014",
      title: "Kutu daun pada cabai",
      block: "Blok A",
      crop: "Cabai merah",
      district: "Kec. Berastagi",
      aiPrediction: "Aphids · 88%",
      aiSummary: "Dugaan awal: Aphids (88%).",
      growthStage: "Vegetatif",
      symptoms: "Koloni kutu hijau di balik daun muda",
      category: "selesai" as const,
      statusType: "completed" as const,
      statusLabel: "Selesai",
      updatedAtLabel: "1 bulan lalu",
      image:
        "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: false,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 30),
    },
    {
      id: "KS-2609-031",
      title: "Busuk daun awal tomat",
      block: "Blok B",
      crop: "Tomat",
      district: "Kec. Berastagi",
      aiPrediction: "Phytophthora · 73%",
      aiSummary: "Dugaan awal: Phytophthora (73%).",
      growthStage: "Berbunga",
      symptoms: "Bercak basah kehitaman di tepi daun",
      category: "selesai" as const,
      statusType: "completed" as const,
      statusLabel: "Selesai",
      updatedAtLabel: "1 bulan lalu",
      image:
        "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: false,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 35),
    },
    {
      id: "KS-2609-018",
      title: "Bercak ungu bawang merah",
      block: "Blok A",
      crop: "Bawang merah",
      district: "Kec. Berastagi",
      aiPrediction: "Alternaria porri · 81%",
      aiSummary: "Dugaan awal: Alternaria porri (81%).",
      growthStage: "Umbi",
      symptoms: "Bercak keunguan memanjang pada daun",
      category: "selesai" as const,
      statusType: "completed" as const,
      statusLabel: "Selesai · Dibagikan",
      updatedAtLabel: "2 bulan lalu",
      image:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: true,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 60),
    },
  ];

  db.insert(kasus).values(seeds).run();
}

export function ensureKomunitasSeeded() {
  const count =
    db.select({ n: sql<number>`count(*)` }).from(komunitasDiscussions).get()?.n ??
    0;
  if (count > 0) return;

  const baseTime = Date.now();
  initialDiscussions.forEach((disc, idx) => {
    db.insert(komunitasDiscussions)
      .values({
        id: disc.id,
        initials: disc.initials,
        author: disc.author,
        district: disc.district,
        timeAgo: disc.timeAgo,
        title: disc.title,
        excerpt: disc.excerpt,
        commodity: disc.commodity ?? null,
        tagsJson: JSON.stringify(disc.tags),
        photosJson: disc.photos ? JSON.stringify(disc.photos) : null,
        answerCount: disc.answerCount,
        status: disc.status,
        statusLabel: disc.statusLabel,
        createdAt: new Date(baseTime - idx * 1000 * 60 * 30),
      })
      .run();

    disc.replies.forEach((rep, rIdx) => {
      db.insert(komunitasReplies)
        .values({
          id: rep.id,
          discussionId: disc.id,
          author: rep.author,
          initials: rep.initials ?? null,
          district: rep.district ?? null,
          roleBadge: rep.roleBadge ?? null,
          isVerified: Boolean(rep.isVerified),
          isAi: Boolean(rep.isAi),
          isSelectedAnswer: Boolean(rep.isSelectedAnswer),
          helpfulCount: rep.helpfulCount ?? 0,
          timeAgo: rep.timeAgo,
          content: rep.content,
          createdAt: new Date(baseTime - idx * 1000 * 60 * 30 + rIdx * 1000 * 60),
        })
        .run();
    });
  });
}

export function ensureFeedSeeded() {
  const count =
    db.select({ n: sql<number>`count(*)` }).from(feedPosts).get()?.n ?? 0;
  if (count > 0) return;

  const baseTime = Date.now();
  const initialFeed = [
    {
      id: "POST-01",
      initials: "KM",
      avatarBg: "bg-[#EEF4E4]",
      avatarText: "text-[#35530E]",
      author: "Kelompok Tani Maju",
      isVerified: false,
      subtitle: "Kec. Simpang Empat · 2 jam lalu",
      content:
        "Musim ini panen cabai kami membaik setelah bedengan ditinggikan dan saluran air dibersihkan tiap minggu. Bercak buah jauh berkurang.",
      image:
        "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1000&q=80",
      imageAlt: "Hasil panen cabai merah dan tomat dalam keranjang anyaman",
      likes: 42,
      isLiked: false,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 2),
      comments: [
        {
          id: "COM-1",
          author: "Mangatur Sinaga",
          role: "Petani · Merdeka",
          timeAgo: "1 jam lalu",
          text: "Mantap Pak, tinggi bedengan dibuat berapa cm untuk musim hujan ini?",
        },
        {
          id: "COM-2",
          author: "Kelompok Tani Maju",
          role: "Kec. Simpang Empat",
          timeAgo: "45 menit lalu",
          text: "Kami naikkan sekitar 40 cm Pak, parit pembuangan juga diperdalam supaya air cepat turun.",
        },
      ],
    },
    {
      id: "POST-02",
      initials: "SG",
      avatarBg: "bg-[#5E7D16]",
      avatarText: "text-white",
      author: "Sari Ginting",
      isVerified: true,
      subtitle: "PPL Kec. Berastagi · kemarin",
      content:
        "Masuk puncak musim hujan, periksa bedengan yang tergenang. Air yang diam lebih dari sehari memicu busuk pangkal pada bawang merah.",
      image:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80",
      imageAlt: "Lahan hortikultura dataran tinggi berkabut pagi hari",
      likes: 64,
      isLiked: false,
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24),
      comments: [
        {
          id: "COM-3",
          author: "Lina Sembiring",
          role: "Petani · Tigapanah",
          timeAgo: "20 jam lalu",
          text: "Terima kasih pengingatnya Bu Sari, kemarin sore langsung kami bersihkan saluran air di blok bawah.",
        },
      ],
    },
  ];

  initialFeed.forEach((post) => {
    db.insert(feedPosts)
      .values({
        id: post.id,
        initials: post.initials,
        avatarBg: post.avatarBg,
        avatarText: post.avatarText,
        author: post.author,
        isVerified: post.isVerified,
        subtitle: post.subtitle,
        content: post.content,
        image: post.image,
        imageAlt: post.imageAlt,
        likes: post.likes,
        isLiked: post.isLiked,
        createdAt: post.createdAt,
      })
      .run();

    post.comments.forEach((c, idx) => {
      db.insert(feedComments)
        .values({
          id: c.id,
          postId: post.id,
          author: c.author,
          role: c.role,
          timeAgo: c.timeAgo,
          text: c.text,
          createdAt: new Date(post.createdAt.getTime() + (idx + 1) * 1000 * 60),
        })
        .run();
    });
  });
}
